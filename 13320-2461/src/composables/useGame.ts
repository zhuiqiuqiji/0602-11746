import type { Direction, CellValue, PacmanState, GhostState, GhostMode, ScorePopup, Position, PowerUp, PowerUpType, Fruit, FruitType, GhostAIType } from '@/types'
import {
  COLS, ROWS, createMaze, canWalk, countDots,
  PACMAN_START, GHOST_CONFIGS, GHOST_HOUSE_CENTER, GHOST_HOUSE_DOOR, FRUIT_SPAWN,
  DOT_SCORE, POWER_DOT_SCORE,
  FRIGHTENED_GHOST_SPEED, EATEN_GHOST_SPEED,
  getLevelTime, getFrightenedDuration, getLevelPacmanSpeed, getLevelGhostSpeed,
  FRUIT_CONFIGS, getFruitForLevel, FRUIT_DURATION, FRUIT_SPAWN_INTERVAL,
  POWER_UP_DURATION, SPEED_BOOST_MULTIPLIER,
} from '@/composables/useMaze'
import { useGameStore } from '@/stores/gameStore'
import type { Ref } from 'vue'

const DIR_VECTORS: Record<Direction, { dr: number; dc: number }> = {
  up: { dr: -1, dc: 0 },
  down: { dr: 1, dc: 0 },
  left: { dr: 0, dc: -1 },
  right: { dr: 0, dc: 1 },
  none: { dr: 0, dc: 0 },
}

const OPPOSITE: Record<Direction, Direction> = {
  up: 'down', down: 'up', left: 'right', right: 'left', none: 'none',
}

function gridToPixel(row: number, col: number, cellSize: number): Position {
  return {
    x: col * cellSize + cellSize / 2,
    y: row * cellSize + cellSize / 2,
  }
}

function wrapCol(col: number): number {
  return ((col % COLS) + COLS) % COLS
}

function dist2d(r1: number, c1: number, r2: number, c2: number): number {
  return Math.sqrt((r1 - r2) ** 2 + (c1 - c2) ** 2)
}

export function useGame(canvasRef: Ref<HTMLCanvasElement | null>, cellSize: Ref<number>) {
  const store = useGameStore()

  let maze: CellValue[][] = []
  let pacman: PacmanState | null = null
  let ghosts: GhostState[] = []
  let scorePopups: ScorePopup[] = []
  let powerUps: PowerUp[] = []
  let fruit: Fruit | null = null
  let lastTime = 0
  let animationId = 0
  let frightenedTimer = 0
  let ghostModeTimer = 0
  let currentGhostMode: 'scatter' | 'chase' = 'scatter'
  let dyingTimer = 0
  let levelUpTimer = 0
  let timerAccumulator = 0
  let gameLoopRunning = false
  let fruitSpawnTimer = 0
  let frozenGhostsTimer = 0

  function initLevel() {
    maze = createMaze(store.mazeType)
    const cs = cellSize.value

    pacman = {
      gridPos: { ...PACMAN_START },
      pixelPos: gridToPixel(PACMAN_START.row, PACMAN_START.col, cs),
      direction: 'none',
      nextDirection: 'none',
      mouthAngle: 0.2,
      mouthOpening: true,
      speed: getLevelPacmanSpeed(store.level),
      invisible: false,
      invisibleTimer: 0,
      speedBoost: false,
      speedBoostTimer: 0,
      doubleScore: false,
      doubleScoreTimer: 0,
    }

    ghosts = GHOST_CONFIGS.map((cfg, i) => {
      const gPos = gridToPixel(cfg.startGrid.row, cfg.startGrid.col, cs)
      return {
        name: cfg.name,
        color: cfg.color,
        gridPos: { ...cfg.startGrid },
        pixelPos: gPos,
        direction: 'left' as Direction,
        mode: (i === 0 ? 'scatter' : 'house') as GhostMode,
        speed: getLevelGhostSpeed(store.level),
        frightenedTimer: 0,
        frozenTimer: 0,
        scatterTarget: { ...cfg.scatterTarget },
        releaseDelay: cfg.releaseDelay,
        aiType: cfg.aiType,
      }
    })

    scorePopups = []
    frightenedTimer = 0
    ghostModeTimer = 0
    currentGhostMode = 'scatter'
    dyingTimer = 0
    levelUpTimer = 0
    timerAccumulator = 0
    fruitSpawnTimer = FRUIT_SPAWN_INTERVAL
    frozenGhostsTimer = 0

    initPowerUps()
    fruit = null

    const total = countDots(maze)
    store.setDotsInfo(total, total)
    
    if (store.gameMode !== 'survival') {
      store.setTimeLeft(getLevelTime(store.level))
    } else {
      store.setTimeLeft(999)
    }
    
    store.resetGhostEatCombo()
  }

  function initPowerUps() {
    powerUps = []
    const cs = cellSize.value
    const types: PowerUpType[] = ['speed', 'invisible', 'freeze', 'double']
    const candidates: { row: number; col: number }[] = []

    for (let r = 1; r < ROWS - 1; r++) {
      for (let c = 1; c < COLS - 1; c++) {
        if (maze[r][c] === 2) {
          const dist = Math.sqrt((r - PACMAN_START.row) ** 2 + (c - PACMAN_START.col) ** 2)
          if (dist > 6) {
            candidates.push({ row: r, col: c })
          }
        }
      }
    }

    const shuffled = candidates.sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, Math.min(3, shuffled.length))

    selected.forEach((pos, i) => {
      const type = types[i % types.length]
      powerUps.push({
        type,
        gridPos: { row: pos.row, col: pos.col },
        pixelPos: gridToPixel(pos.row, pos.col, cs),
        timer: 0,
        collected: false,
      })
    })
  }

  function startGame() {
    store.resetAll()
    initLevel()
    store.setStatus('playing')
    lastTime = performance.now()
    if (!gameLoopRunning) {
      gameLoopRunning = true
      gameLoop(lastTime)
    }
  }

  function pauseGame() {
    if (store.status === 'playing') {
      store.setStatus('paused')
    }
  }

  function resumeGame() {
    if (store.status === 'paused') {
      store.setStatus('playing')
      lastTime = performance.now()
    }
  }

  function togglePause() {
    if (store.status === 'playing') pauseGame()
    else if (store.status === 'paused') resumeGame()
  }

  function gameLoop(timestamp: number) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05)
    lastTime = timestamp

    if (store.status === 'playing') {
      if (pacman) updatePacman(dt)
      updateGhosts(dt)
      if (pacman) checkCollisions()
      if (store.status !== 'playing') return
      updatePopups(dt)
      updateTimer(dt)
      updateGhostModeTimer(dt)
      updateFruit(dt)
      updatePowerUps(dt)
    } else if (store.status === 'dying') {
      dyingTimer -= dt
      if (dyingTimer <= 0) {
        if (store.lives > 0) {
          resetPositions()
          if (store.gameMode !== 'survival') {
            store.setTimeLeft(getLevelTime(store.level))
          }
          timerAccumulator = 0
          store.setStatus('playing')
        } else {
          store.setStatus('gameover')
        }
      }
    } else if (store.status === 'levelup') {
      levelUpTimer -= dt
      if (levelUpTimer <= 0) {
        store.nextLevel()
        initLevel()
        store.setStatus('playing')
        lastTime = performance.now()
      }
    }

    animationId = requestAnimationFrame(gameLoop)
  }

  function updatePacman(dt: number) {
    if (!pacman) return
    const cs = cellSize.value
    
    let speedMultiplier = pacman.speedBoost ? pacman.speed * SPEED_BOOST_MULTIPLIER : pacman.speed
    const speed = speedMultiplier * cs

    if (pacman.invisibleTimer > 0) {
      pacman.invisibleTimer -= dt
      if (pacman.invisibleTimer <= 0) pacman.invisible = false
    }
    if (pacman.speedBoostTimer > 0) {
      pacman.speedBoostTimer -= dt
      if (pacman.speedBoostTimer <= 0) pacman.speedBoost = false
    }
    if (pacman.doubleScoreTimer > 0) {
      pacman.doubleScoreTimer -= dt
      if (pacman.doubleScoreTimer <= 0) pacman.doubleScore = false
    }

    if (pacman.direction === 'none') {
      if (pacman.nextDirection !== 'none') {
        trySetDirection(pacman.nextDirection)
      }
      updatePixelPosFromGrid(pacman, cs)
      return
    }

    const vec = DIR_VECTORS[pacman.direction]
    pacman.pixelPos.x += vec.dc * speed * dt
    pacman.pixelPos.y += vec.dr * speed * dt

    if (pacman.pixelPos.x < -cs / 2) pacman.pixelPos.x += COLS * cs
    else if (pacman.pixelPos.x >= COLS * cs - cs / 2) pacman.pixelPos.x -= COLS * cs

    const nextRow = pacman.gridPos.row + vec.dr
    const nextCol = wrapCol(pacman.gridPos.col + vec.dc)
    const nextCenter = gridToPixel(nextRow, nextCol, cs)

    let reachedNext = false
    if (vec.dc > 0 && pacman.pixelPos.x >= nextCenter.x) reachedNext = true
    if (vec.dc < 0 && pacman.pixelPos.x <= nextCenter.x) reachedNext = true
    if (vec.dr > 0 && pacman.pixelPos.y >= nextCenter.y) reachedNext = true
    if (vec.dr < 0 && pacman.pixelPos.y <= nextCenter.y) reachedNext = true

    if (reachedNext) {
      pacman.pixelPos.x = nextCenter.x
      pacman.pixelPos.y = nextCenter.y
      pacman.gridPos = { row: nextRow, col: nextCol }
      collectDot(nextRow, nextCol)

      if (pacman.nextDirection !== 'none') {
        trySetDirection(pacman.nextDirection)
      }

      const cvec = DIR_VECTORS[pacman.direction]
      const cnr = pacman.gridPos.row + cvec.dr
      const cnc = wrapCol(pacman.gridPos.col + cvec.dc)
      if (!canWalk(maze, cnr, cnc, false)) {
        pacman.direction = 'none'
      }
    }

    if (pacman.mouthOpening) {
      pacman.mouthAngle += 5 * dt
      if (pacman.mouthAngle >= 0.4) pacman.mouthOpening = false
    } else {
      pacman.mouthAngle -= 5 * dt
      if (pacman.mouthAngle <= 0.02) pacman.mouthOpening = true
    }
  }

  function trySetDirection(dir: Direction) {
    if (!pacman) return
    const vec = DIR_VECTORS[dir]
    const nr = pacman.gridPos.row + vec.dr
    const nc = wrapCol(pacman.gridPos.col + vec.dc)
    if (canWalk(maze, nr, nc, false)) {
      pacman.direction = dir
      pacman.nextDirection = dir
    }
  }

  function updatePixelPosFromGrid(entity: { gridPos: { row: number; col: number }; pixelPos: Position }, cs: number) {
    const target = gridToPixel(entity.gridPos.row, entity.gridPos.col, cs)
    entity.pixelPos.x = target.x
    entity.pixelPos.y = target.y
  }

  function collectDot(row: number, col: number) {
    if (!pacman) return
    const cell = maze[row][col]
    const multiplier = pacman.doubleScore ? 2 : 1
    
    if (cell === 2) {
      maze[row][col] = 0
      store.addScore(DOT_SCORE, multiplier)
      store.setDotsInfo(store.dotsRemaining - 1, store.totalDots)
      addPopup(row, col, `+${DOT_SCORE * multiplier}`, '#ffffff')
      checkLevelComplete()
    } else if (cell === 3) {
      maze[row][col] = 0
      store.addScore(POWER_DOT_SCORE, multiplier)
      store.setDotsInfo(store.dotsRemaining - 1, store.totalDots)
      addPopup(row, col, `+${POWER_DOT_SCORE * multiplier}`, '#ff8c00')
      activateFrightened()
      checkLevelComplete()
    }
  }

  function checkLevelComplete() {
    if (store.dotsRemaining <= 0) {
      store.setStatus('levelup')
      levelUpTimer = 2.0
    }
  }

  function activateFrightened() {
    frightenedTimer = getFrightenedDuration(store.level)
    store.resetGhostEatCombo()
    for (const ghost of ghosts) {
      if (ghost.mode === 'chase' || ghost.mode === 'scatter') {
        ghost.mode = 'frightened'
        ghost.frightenedTimer = frightenedTimer
        ghost.direction = OPPOSITE[ghost.direction]
      }
    }
  }

  function updateGhosts(dt: number) {
    if (frightenedTimer > 0) {
      frightenedTimer -= dt
      if (frightenedTimer <= 0) {
        for (const ghost of ghosts) {
          if (ghost.mode === 'frightened') {
            ghost.mode = currentGhostMode
          }
        }
      }
    }

    if (frozenGhostsTimer > 0) {
      frozenGhostsTimer -= dt
      if (frozenGhostsTimer <= 0) {
        for (const ghost of ghosts) {
          if (ghost.mode === 'frozen') {
            ghost.mode = currentGhostMode
          }
        }
      }
      return
    }

    for (const ghost of ghosts) {
      if (ghost.mode === 'house') {
        ghost.releaseDelay -= dt
        if (ghost.releaseDelay <= 0) {
          ghost.mode = 'exiting'
        }
        updatePixelPosFromGrid(ghost, cellSize.value)
        continue
      }

      if (ghost.mode === 'exiting') {
        moveGhostExiting(ghost, dt)
        continue
      }

      const cs = cellSize.value
      let speed: number
      if (ghost.mode === 'frightened') {
        speed = FRIGHTENED_GHOST_SPEED * cs
      } else if (ghost.mode === 'eaten') {
        speed = EATEN_GHOST_SPEED * cs
      } else {
        speed = ghost.speed * cs
      }

      const vec = DIR_VECTORS[ghost.direction]
      ghost.pixelPos.x += vec.dc * speed * dt
      ghost.pixelPos.y += vec.dr * speed * dt

      if (ghost.pixelPos.x < -cs / 2) ghost.pixelPos.x += COLS * cs
      else if (ghost.pixelPos.x >= COLS * cs - cs / 2) ghost.pixelPos.x -= COLS * cs

      const nextRow = ghost.gridPos.row + vec.dr
      const nextCol = wrapCol(ghost.gridPos.col + vec.dc)
      const nextCenter = gridToPixel(nextRow, nextCol, cs)

      let reachedNext = false
      if (vec.dc > 0 && ghost.pixelPos.x >= nextCenter.x) reachedNext = true
      if (vec.dc < 0 && ghost.pixelPos.x <= nextCenter.x) reachedNext = true
      if (vec.dr > 0 && ghost.pixelPos.y >= nextCenter.y) reachedNext = true
      if (vec.dr < 0 && ghost.pixelPos.y <= nextCenter.y) reachedNext = true

      if (reachedNext) {
        ghost.pixelPos.x = nextCenter.x
        ghost.pixelPos.y = nextCenter.y
        ghost.gridPos = { row: nextRow, col: nextCol }

        if (ghost.mode === 'eaten' && nextRow === GHOST_HOUSE_DOOR.row && nextCol === GHOST_HOUSE_DOOR.col) {
          ghost.mode = 'exiting'
          ghost.gridPos = { ...GHOST_HOUSE_CENTER }
          ghost.pixelPos = gridToPixel(GHOST_HOUSE_CENTER.row, GHOST_HOUSE_CENTER.col, cs)
          ghost.direction = 'up'
          continue
        }

        const newDir = chooseGhostDirection(ghost)
        ghost.direction = newDir
      }
    }
  }

  function moveGhostExiting(ghost: GhostState, dt: number) {
    const cs = cellSize.value
    const doorPos = gridToPixel(GHOST_HOUSE_DOOR.row, GHOST_HOUSE_DOOR.col, cs)
    const aboveDoorPos = gridToPixel(GHOST_HOUSE_DOOR.row - 1, GHOST_HOUSE_DOOR.col, cs)

    const targetY = ghost.pixelPos.y > doorPos.y + 2 ? doorPos.y : aboveDoorPos.y
    const dy = targetY - ghost.pixelPos.y
    const moveSpeed = 3 * cs * dt

    if (Math.abs(dy) < moveSpeed + 1) {
      ghost.pixelPos.y = targetY
      if (ghost.pixelPos.y <= aboveDoorPos.y + 1) {
        ghost.mode = currentGhostMode
        ghost.gridPos = { row: GHOST_HOUSE_DOOR.row - 1, col: GHOST_HOUSE_DOOR.col }
        ghost.pixelPos = gridToPixel(GHOST_HOUSE_DOOR.row - 1, GHOST_HOUSE_DOOR.col, cs)
        ghost.direction = 'left'
      }
    } else {
      ghost.pixelPos.y += Math.sign(dy) * moveSpeed
    }

    ghost.pixelPos.x = doorPos.x
  }

  function chooseGhostDirection(ghost: GhostState): Direction {
    const grid = ghost.gridPos
    const dirs: Direction[] = ['up', 'down', 'left', 'right']
    const opposite = OPPOSITE[ghost.direction]

    const available = dirs.filter(d => {
      if (d === opposite) return false
      const v = DIR_VECTORS[d]
      const nr = grid.row + v.dr
      const nc = wrapCol(grid.col + v.dc)
      if (ghost.mode === 'eaten' && nr === GHOST_HOUSE_DOOR.row && nc === GHOST_HOUSE_DOOR.col) {
        return true
      }
      return canWalk(maze, nr, nc, true)
    })

    if (available.length === 0) return opposite

    if (ghost.mode === 'frightened') {
      return available[Math.floor(Math.random() * available.length)]
    }

    if (ghost.aiType === 'random' && Math.random() < 0.3) {
      return available[Math.floor(Math.random() * available.length)]
    }

    const target = getGhostTarget(ghost)

    let bestDir = available[0]
    let bestDist = Infinity
    for (const d of available) {
      const v = DIR_VECTORS[d]
      const nr = grid.row + v.dr
      const nc = wrapCol(grid.col + v.dc)
      const dist = dist2d(nr, nc, target.row, target.col)
      if (dist < bestDist) {
        bestDist = dist
        bestDir = d
      }
    }

    return bestDir
  }

  function getGhostTarget(ghost: GhostState): { row: number; col: number } {
    if (ghost.mode === 'eaten') {
      return GHOST_HOUSE_DOOR
    }

    if (ghost.mode === 'scatter') {
      return ghost.scatterTarget
    }

    if (!pacman) return ghost.scatterTarget

    const pGrid = pacman.gridPos
    const pDir = pacman.direction

    switch (ghost.aiType) {
      case 'chaser':
        return pGrid
      case 'ambusher': {
        const vec = DIR_VECTORS[pDir]
        return {
          row: Math.max(0, Math.min(ROWS - 1, pGrid.row + vec.dr * 4)),
          col: wrapCol(pGrid.col + vec.dc * 4),
        }
      }
      case 'random':
        return pGrid
      case 'coward': {
          const d = dist2d(ghost.gridPos.row, ghost.gridPos.col, pGrid.row, pGrid.col)
          return d > 8 ? pGrid : ghost.scatterTarget
        }
      default:
        return pGrid
    }
  }

  function updateGhostModeTimer(dt: number) {
    ghostModeTimer += dt
    const scatterTime = 7
    const chaseTime = 20

    if (currentGhostMode === 'scatter' && ghostModeTimer >= scatterTime) {
      currentGhostMode = 'chase'
      ghostModeTimer = 0
      for (const g of ghosts) {
        if (g.mode === 'scatter') {
          g.mode = 'chase'
          g.direction = OPPOSITE[g.direction]
        }
      }
    } else if (currentGhostMode === 'chase' && ghostModeTimer >= chaseTime) {
      currentGhostMode = 'scatter'
      ghostModeTimer = 0
      for (const g of ghosts) {
        if (g.mode === 'chase') {
          g.mode = 'scatter'
          g.direction = OPPOSITE[g.direction]
        }
      }
    }
  }

  function checkCollisions() {
    if (!pacman) return
    const cs = cellSize.value
    const pPos = pacman.pixelPos

    for (const powerUp of powerUps) {
      if (powerUp.collected) continue
      const puPos = powerUp.pixelPos
      const d = Math.sqrt((pPos.x - puPos.x) ** 2 + (pPos.y - puPos.y) ** 2)
      if (d < cs * 0.6) {
        collectPowerUp(powerUp)
      }
    }

    if (fruit && fruit.visible && !fruit.collected) {
      const fPos = fruit.pixelPos
      const d = Math.sqrt((pPos.x - fPos.x) ** 2 + (pPos.y - fPos.y) ** 2)
      if (d < cs * 0.7) {
        collectFruit()
      }
    }

    if (pacman.invisible) return

    for (const ghost of ghosts) {
      if (ghost.mode === 'house' || ghost.mode === 'exiting') continue

      const gPos = ghost.pixelPos
      let dx = Math.abs(pPos.x - gPos.x)
      let dy = Math.abs(pPos.y - gPos.y)
      if (dx > COLS * cs / 2) dx = COLS * cs - dx
      const d = Math.sqrt(dx ** 2 + dy ** 2)

      if (d < cs * 0.7) {
        if (ghost.mode === 'frightened') {
          const multiplier = pacman.doubleScore ? 2 : 1
          const points = store.eatGhost(multiplier)
          addPopup(ghost.gridPos.row, ghost.gridPos.col, `+${points}`, '#00ffff')
          ghost.mode = 'eaten'
        } else if (ghost.mode !== 'eaten' && ghost.mode !== 'frozen') {
          store.loseLife()
          store.resetForNewLife()
          store.setStatus('dying')
          dyingTimer = 1.5
          return
        }
      }
    }
  }

  function collectPowerUp(powerUp: PowerUp) {
    if (!pacman) return
    const cs = cellSize.value
    powerUp.collected = true

    switch (powerUp.type) {
      case 'speed':
        pacman.speedBoost = true
        pacman.speedBoostTimer = POWER_UP_DURATION
        addPopup(powerUp.gridPos.row, powerUp.gridPos.col, '速度提升!', '#00ff00')
        break
      case 'invisible':
        pacman.invisible = true
        pacman.invisibleTimer = POWER_UP_DURATION
        addPopup(powerUp.gridPos.row, powerUp.gridPos.col, '隐身!', '#9933ff')
        break
      case 'freeze':
        frozenGhostsTimer = 5
        for (const ghost of ghosts) {
          if (ghost.mode === 'chase' || ghost.mode === 'scatter') {
            ghost.mode = 'frozen'
          }
        }
        addPopup(powerUp.gridPos.row, powerUp.gridPos.col, '冰冻!', '#00ccff')
        break
      case 'double':
        pacman.doubleScore = true
        pacman.doubleScoreTimer = 15
        addPopup(powerUp.gridPos.row, powerUp.gridPos.col, '双倍!', '#ffff00')
        break
    }
  }

  function collectFruit() {
    if (!fruit || !pacman) return
    const multiplier = pacman.doubleScore ? 2 : 1
    const points = fruit.points * multiplier
    store.addScore(fruit.points, multiplier)
    fruit.collected = true
    fruit.visible = false
    addPopup(fruit.gridPos.row, fruit.gridPos.col, `+${points}`, fruit.color || '#ff0000')
  }

  function updateFruit(dt: number) {
    fruitSpawnTimer -= dt
    if (fruitSpawnTimer <= 0 && (!fruit || fruit.collected)) {
      spawnFruit()
      fruitSpawnTimer = FRUIT_SPAWN_INTERVAL
    }

    if (fruit && fruit.visible) {
      fruit.timer -= dt
      if (fruit.timer <= 0) {
        fruit.visible = false
        fruit = null
      }
    }
  }

  function spawnFruit() {
    const cs = cellSize.value
    const fruitType = getFruitForLevel(store.level)
    const config = FRUIT_CONFIGS[fruitType]
    fruit = {
      type: fruitType,
      gridPos: { ...FRUIT_SPAWN },
      pixelPos: gridToPixel(FRUIT_SPAWN.row, FRUIT_SPAWN.col, cs),
      points: config.points,
      timer: FRUIT_DURATION,
      collected: false,
      visible: true,
      color: config.color,
    }
  }

  function updatePowerUps(dt: number) {
    for (const powerUp of powerUps) {
      if (!powerUp.collected) {
        powerUp.timer += dt
      }
    }
  }

  function addPopup(row: number, col: number, text: string, color: string) {
    const cs = cellSize.value
    scorePopups.push({
      x: col * cs + cs / 2,
      y: row * cs + cs / 2,
      text,
      timer: 1.0,
      color,
    })
  }

  function updatePopups(dt: number) {
    for (const p of scorePopups) {
      p.timer -= dt
      p.y -= 30 * dt
    }
    scorePopups = scorePopups.filter(p => p.timer > 0)
  }

  function updateTimer(dt: number) {
    timerAccumulator += dt
    if (timerAccumulator >= 1.0) {
      timerAccumulator -= 1.0
      
      if (store.gameMode === 'survival') {
        store.incrementSurvivalTime()
      } else {
        store.decrementTime()
        if (store.timeLeft <= 0) {
          store.loseLife()
          store.resetForNewLife()
          store.setStatus('dying')
          dyingTimer = 1.5
        }
      }
    }
  }

  function resetPositions() {
    if (!pacman) return
    const cs = cellSize.value
    pacman.gridPos = { ...PACMAN_START }
    pacman.pixelPos = gridToPixel(PACMAN_START.row, PACMAN_START.col, cs)
    pacman.direction = 'none'
    pacman.nextDirection = 'none'
    pacman.invisible = false
    pacman.invisibleTimer = 0
    pacman.speedBoost = false
    pacman.speedBoostTimer = 0
    pacman.doubleScore = false
    pacman.doubleScoreTimer = 0

    ghosts.forEach((ghost, i) => {
      const cfg = GHOST_CONFIGS[i]
      ghost.gridPos = { ...cfg.startGrid }
      ghost.pixelPos = gridToPixel(cfg.startGrid.row, cfg.startGrid.col, cs)
      ghost.direction = 'left'
      ghost.mode = i === 0 ? 'scatter' : 'house'
      ghost.releaseDelay = cfg.releaseDelay
    })

    frightenedTimer = 0
    ghostModeTimer = 0
    currentGhostMode = 'scatter'
    frozenGhostsTimer = 0
  }

  function handleKeyDown(e: KeyboardEvent) {
    const keyMap: Record<string, Direction> = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      w: 'up', s: 'down', a: 'left', d: 'right',
      W: 'up', S: 'down', A: 'left', D: 'right',
    }

    const dir = keyMap[e.key]
    if (dir) {
      e.preventDefault()
      if (store.status === 'playing' && pacman) {
        pacman.nextDirection = dir
      }
    }

    if (e.key === ' ' || e.key === 'Escape') {
      e.preventDefault()
      if (store.status === 'idle') {
        startGame()
      } else if (store.status === 'gameover') {
        startGame()
      } else if (store.status === 'modeselect') {
        startGame()
      } else {
        togglePause()
      }
    }
  }

  function setDirection(dir: Direction) {
    if (store.status === 'playing' && pacman) {
      pacman.nextDirection = dir
    }
  }

  function showModeSelect() {
    store.setStatus('modeselect')
  }

  function getMaze() { return maze }
  function getPacman() { return pacman }
  function getGhosts() { return ghosts }
  function getPopups() { return scorePopups }
  function getPowerUps() { return powerUps }
  function getFruit() { return fruit }
  function getFrightenedTimer() { return frightenedTimer }
  function getDyingTimer() { return dyingTimer }
  function getLevelUpTimer() { return levelUpTimer }

  function destroy() {
    gameLoopRunning = false
    cancelAnimationFrame(animationId)
  }

  function recalcPositions() {
    if (!pacman) return
    const cs = cellSize.value
    pacman.pixelPos = gridToPixel(pacman.gridPos.row, pacman.gridPos.col, cs)
    for (const ghost of ghosts) {
      ghost.pixelPos = gridToPixel(ghost.gridPos.row, ghost.gridPos.col, cs)
    }
    for (const powerUp of powerUps) {
      powerUp.pixelPos = gridToPixel(powerUp.gridPos.row, powerUp.gridPos.col, cs)
    }
  }

  return {
    startGame, pauseGame, resumeGame, togglePause, showModeSelect,
    handleKeyDown, setDirection,
    initLevel, getMaze, getPacman, getGhosts, getPopups, getPowerUps, getFruit,
    getFrightenedTimer, getDyingTimer, getLevelUpTimer,
    destroy, recalcPositions,
  }
}
