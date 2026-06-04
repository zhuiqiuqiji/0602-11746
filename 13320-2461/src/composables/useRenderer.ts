import type { CellValue, PacmanState, GhostState, ScorePopup, PowerUp, Fruit, PowerUpType } from '@/types'
import { COLS, ROWS, FRIGHTENED_WARNING_TIME, FRUIT_CONFIGS } from '@/composables/useMaze'

const WALL_COLOR = '#1a3a6b'
const WALL_BORDER = '#00bfff'
const DOT_COLOR = '#ffffff'
const POWER_DOT_COLOR = '#ffd700'
const PACMAN_COLOR = '#ffff00'
const GHOST_EYE_COLOR = '#ffffff'
const GHOST_PUPIL_COLOR = '#0000ff'
const FRIGHTENED_COLOR = '#0000ff'
const FRIGHTENED_WHITE = '#ffffff'

const POWER_UP_COLORS: Record<PowerUpType, string> = {
  speed: '#00ff00',
  invisible: '#9933ff',
  freeze: '#00ccff',
  double: '#ffff00',
  none: '#ffffff',
}

const POWER_UP_SYMBOLS: Record<PowerUpType, string> = {
  speed: '⚡',
  invisible: '👻',
  freeze: '❄',
  double: '×2',
  none: '',
}

export function useRenderer() {
  function draw(
    ctx: CanvasRenderingContext2D,
    maze: CellValue[][],
    pacman: PacmanState | null,
    ghosts: GhostState[],
    popups: ScorePopup[],
    powerUps: PowerUp[],
    fruit: Fruit | null,
    cellSize: number,
    frightenedTimer: number,
    dyingTimer: number,
    levelUpTimer: number,
    status: string,
  ) {
    if (maze.length === 0) return

    ctx.fillStyle = '#0a0a1a'
    ctx.fillRect(0, 0, COLS * cellSize, ROWS * cellSize)

    drawMaze(ctx, maze, cellSize)
    drawDots(ctx, maze, cellSize)
    drawPowerUps(ctx, powerUps, cellSize)
    drawFruit(ctx, fruit, cellSize)

    if (status === 'playing' || status === 'paused' || status === 'idle') {
      for (const ghost of ghosts) {
        drawGhost(ctx, ghost, cellSize, frightenedTimer)
      }
    }

    if (status === 'playing' || status === 'paused' || status === 'idle') {
      if (pacman && !pacman.invisible) {
        drawPacman(ctx, pacman, cellSize)
      }
      if (pacman && pacman.invisible) {
        drawInvisiblePacman(ctx, pacman, cellSize)
      }
    }

    if (status === 'dying') {
      if (pacman) drawDyingPacman(ctx, pacman, cellSize, dyingTimer)
    }

    if (status === 'levelup') {
      drawLevelUpEffect(ctx, cellSize, levelUpTimer)
    }

    drawPopups(ctx, popups)
  }

  function drawMaze(ctx: CanvasRenderingContext2D, maze: CellValue[][], cellSize: number) {
    ctx.strokeStyle = WALL_BORDER
    ctx.lineWidth = 2
    ctx.shadowBlur = 8
    ctx.shadowColor = WALL_BORDER

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = maze[r][c]
        if (cell === 1) {
          const x = c * cellSize
          const y = r * cellSize
          ctx.fillStyle = WALL_COLOR
          ctx.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2)
          ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2)
        } else if (cell === 5) {
          const x = c * cellSize
          const y = r * cellSize
          ctx.fillStyle = '#ff69b4'
          ctx.fillRect(x, y + cellSize * 0.35, cellSize, cellSize * 0.3)
        }
      }
    }
    ctx.shadowBlur = 0
  }

  function drawDots(ctx: CanvasRenderingContext2D, maze: CellValue[][], cellSize: number) {
    const dotRadius = cellSize * 0.1
    const powerRadius = cellSize * 0.35

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = maze[r][c]
        const cx = c * cellSize + cellSize / 2
        const cy = r * cellSize + cellSize / 2

        if (cell === 2) {
          ctx.fillStyle = DOT_COLOR
          ctx.beginPath()
          ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2)
          ctx.fill()
        } else if (cell === 3) {
          const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 150)
          ctx.fillStyle = POWER_DOT_COLOR
          ctx.shadowBlur = 15 * pulse
          ctx.shadowColor = POWER_DOT_COLOR
          ctx.beginPath()
          ctx.arc(cx, cy, powerRadius * pulse, 0, Math.PI * 2)
          ctx.fill()
          ctx.shadowBlur = 0
        }
      }
    }
  }

  function drawPowerUps(ctx: CanvasRenderingContext2D, powerUps: PowerUp[], cellSize: number) {
    for (const pu of powerUps) {
      if (pu.collected) continue
      const pulse = 0.85 + 0.15 * Math.sin(Date.now() / 200 + pu.gridPos.row)
      const radius = cellSize * 0.4 * pulse

      ctx.fillStyle = POWER_UP_COLORS[pu.type]
      ctx.shadowBlur = 12
      ctx.shadowColor = POWER_UP_COLORS[pu.type]
      ctx.beginPath()
      ctx.arc(pu.pixelPos.x, pu.pixelPos.y, radius, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0

      ctx.fillStyle = '#000000'
      ctx.font = `bold ${cellSize * 0.4}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(POWER_UP_SYMBOLS[pu.type], pu.pixelPos.x, pu.pixelPos.y)
    }
  }

  function drawFruit(ctx: CanvasRenderingContext2D, fruit: Fruit | null, cellSize: number) {
    if (!fruit || !fruit.visible) return
    const config = FRUIT_CONFIGS[fruit.type]
    const pulse = 0.9 + 0.1 * Math.sin(Date.now() / 150)
    const size = cellSize * 0.7 * pulse

    ctx.shadowBlur = 15
    ctx.shadowColor = config.color
    ctx.font = `${size}px Arial`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(config.emoji, fruit.pixelPos.x, fruit.pixelPos.y)
    ctx.shadowBlur = 0
  }

  function drawPacman(ctx: CanvasRenderingContext2D, pacman: PacmanState, cellSize: number) {
    const radius = cellSize * 0.42
    const dir = pacman.direction
    let startAngle = 0
    let endAngle = Math.PI * 2
    let midAngle = 0

    switch (dir) {
      case 'right': startAngle = pacman.mouthAngle; endAngle = Math.PI * 2 - pacman.mouthAngle; midAngle = 0; break
      case 'left': startAngle = Math.PI + pacman.mouthAngle; endAngle = Math.PI - pacman.mouthAngle; midAngle = Math.PI; break
      case 'up': startAngle = Math.PI * 1.5 + pacman.mouthAngle; endAngle = Math.PI * 1.5 - pacman.mouthAngle; midAngle = Math.PI * 1.5; break
      case 'down': startAngle = Math.PI * 0.5 + pacman.mouthAngle; endAngle = Math.PI * 0.5 - pacman.mouthAngle; midAngle = Math.PI * 0.5; break
      default: startAngle = pacman.mouthAngle; endAngle = Math.PI * 2 - pacman.mouthAngle; midAngle = 0; break
    }

    let fillColor = PACMAN_COLOR
    if (pacman.speedBoost) fillColor = '#90ee90'
    if (pacman.doubleScore) fillColor = '#ffd700'

    ctx.fillStyle = fillColor
    ctx.shadowBlur = 10
    ctx.shadowColor = fillColor
    ctx.beginPath()
    ctx.moveTo(pacman.pixelPos.x, pacman.pixelPos.y)
    ctx.arc(pacman.pixelPos.x, pacman.pixelPos.y, radius, startAngle, endAngle, true)
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0

    let effectText = ''
    if (pacman.speedBoost) effectText += '⚡'
    if (pacman.invisible) effectText += '👻'
    if (pacman.doubleScore) effectText += '×2'
    if (effectText) {
      ctx.fillStyle = '#ffffff'
      ctx.font = `bold ${cellSize * 0.25}px Arial`
      ctx.textAlign = 'center'
      ctx.fillText(effectText, pacman.pixelPos.x, pacman.pixelPos.y - radius - 8)
    }
  }

  function drawInvisiblePacman(ctx: CanvasRenderingContext2D, pacman: PacmanState, cellSize: number) {
    const radius = cellSize * 0.42
    const alpha = 0.2 + 0.1 * Math.sin(Date.now() / 100)

    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`
    ctx.lineWidth = 2
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.arc(pacman.pixelPos.x, pacman.pixelPos.y, radius, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
  }

  function drawDyingPacman(ctx: CanvasRenderingContext2D, pacman: PacmanState, cellSize: number, dyingTimer: number) {
    const maxTime = 1.5
    const progress = 1 - dyingTimer / maxTime
    const radius = cellSize * 0.42 * (1 - progress)
    const angle = Math.PI * 2 * progress

    ctx.fillStyle = PACMAN_COLOR
    ctx.globalAlpha = 1 - progress
    ctx.beginPath()
    ctx.arc(pacman.pixelPos.x, pacman.pixelPos.y, radius, angle, angle + Math.PI * 1.9)
    ctx.lineTo(pacman.pixelPos.x, pacman.pixelPos.y)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1

    if (progress < 0.9) {
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8 + progress * 3
        const d = radius * progress * 2
        ctx.fillStyle = PACMAN_COLOR
        ctx.beginPath()
        ctx.arc(
          pacman.pixelPos.x + Math.cos(a) * d,
          pacman.pixelPos.y + Math.sin(a) * d,
          radius * 0.2 * (1 - progress),
          0, Math.PI * 2,
        )
        ctx.fill()
      }
    }
  }

  function drawGhost(
    ctx: CanvasRenderingContext2D,
    ghost: GhostState,
    cellSize: number,
    frightenedTimer: number,
  ) {
    if (ghost.mode === 'house' || ghost.mode === 'exiting') {
      drawNormalGhost(ctx, ghost, cellSize, ghost.color)
      return
    }

    if (ghost.mode === 'frozen') {
      drawFrozenGhost(ctx, ghost, cellSize)
      return
    }

    if (ghost.mode === 'eaten') {
      drawEatenGhost(ctx, ghost, cellSize)
      return
    }

    if (ghost.mode === 'frightened') {
      const warning = frightenedTimer < FRIGHTENED_WARNING_TIME
      drawFrightenedGhost(ctx, ghost, cellSize, warning)
      return
    }

    drawNormalGhost(ctx, ghost, cellSize, ghost.color)
  }

  function drawNormalGhost(ctx: CanvasRenderingContext2D, ghost: GhostState, cellSize: number, color: string) {
    const x = ghost.pixelPos.x
    const y = ghost.pixelPos.y
    const width = cellSize * 0.85
    const height = cellSize * 0.9
    const radius = width / 2
    const dir = ghost.direction

    let bodyColor = color
    let glowColor = color
    if (ghost.aiType === 'coward') {
      bodyColor = color
      glowColor = '#ffcc00'
    }

    ctx.fillStyle = bodyColor
    ctx.shadowBlur = 8
    ctx.shadowColor = glowColor

    ctx.beginPath()
    ctx.arc(x, y - height * 0.1, radius, Math.PI, 0)
    ctx.lineTo(x + radius, y + height * 0.4)
    for (let i = 0; i < 3; i++) {
      const startX = x + radius - i * (width / 3)
      const endX = x + radius - (i + 1) * (width / 3)
      ctx.quadraticCurveTo(startX - width / 6, y + height * 0.65, endX, y + height * 0.4)
    }
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0

    drawGhostEyes(ctx, x, y, width, dir, false)
  }

  function drawFrightenedGhost(ctx: CanvasRenderingContext2D, ghost: GhostState, cellSize: number, warning: boolean) {
    const x = ghost.pixelPos.x
    const y = ghost.pixelPos.y
    const width = cellSize * 0.85
    const height = cellSize * 0.9
    const radius = width / 2

    const flash = warning && Math.floor(Date.now() / 150) % 2 === 0
    const color = flash ? FRIGHTENED_WHITE : FRIGHTENED_COLOR

    ctx.fillStyle = color
    ctx.shadowBlur = 8
    ctx.shadowColor = color

    ctx.beginPath()
    ctx.arc(x, y - height * 0.1, radius, Math.PI, 0)
    ctx.lineTo(x + radius, y + height * 0.4)
    for (let i = 0; i < 3; i++) {
      const startX = x + radius - i * (width / 3)
      const endX = x + radius - (i + 1) * (width / 3)
      ctx.quadraticCurveTo(startX - width / 6, y + height * 0.65, endX, y + height * 0.4)
    }
    ctx.closePath()
    ctx.fill()
    ctx.shadowBlur = 0

    const eyeColor = flash ? '#0000ff' : '#ffffff'
    ctx.fillStyle = eyeColor
    ctx.beginPath()
    ctx.arc(x - width * 0.2, y - height * 0.1, width * 0.1, 0, Math.PI * 2)
    ctx.arc(x + width * 0.2, y - height * 0.1, width * 0.1, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = flash ? '#0000ff' : '#ffffff'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - width * 0.25, y + height * 0.1)
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(
        x - width * 0.25 + i * (width * 0.125),
        y + height * (i % 2 === 0 ? 0.05 : 0.15),
      )
    }
    ctx.stroke()
  }

  function drawEatenGhost(ctx: CanvasRenderingContext2D, ghost: GhostState, cellSize: number) {
    const x = ghost.pixelPos.x
    const y = ghost.pixelPos.y
    const width = cellSize * 0.85
    const height = cellSize * 0.9
    const dir = ghost.direction

    drawGhostEyes(ctx, x, y, width, dir, true)
  }

  function drawFrozenGhost(ctx: CanvasRenderingContext2D, ghost: GhostState, cellSize: number) {
    const x = ghost.pixelPos.x
    const y = ghost.pixelPos.y
    const width = cellSize * 0.85
    const height = cellSize * 0.9
    const radius = width / 2

    ctx.fillStyle = '#87ceeb'
    ctx.globalAlpha = 0.7
    ctx.shadowBlur = 12
    ctx.shadowColor = '#00ffff'

    ctx.beginPath()
    ctx.arc(x, y - height * 0.1, radius, Math.PI, 0)
    ctx.lineTo(x + radius, y + height * 0.4)
    for (let i = 0; i < 3; i++) {
      const startX = x + radius - i * (width / 3)
      const endX = x + radius - (i + 1) * (width / 3)
      ctx.quadraticCurveTo(startX - width / 6, y + height * 0.65, endX, y + height * 0.4)
    }
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.shadowBlur = 0

    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 4) * i + Math.PI / 8
      const innerR = radius * 0.3
      const outerR = radius * 0.7
      ctx.beginPath()
      ctx.moveTo(x + Math.cos(angle) * innerR, y - height * 0.1 + Math.sin(angle) * innerR)
      ctx.lineTo(x + Math.cos(angle) * outerR, y - height * 0.1 + Math.sin(angle) * outerR)
      ctx.stroke()
    }
  }

  function drawGhostEyes(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    dir: 'up' | 'down' | 'left' | 'right' | 'none',
    eaten: boolean,
  ) {
    const eyeOffsetX = width * 0.2
    const eyeY = y - width * 0.12
    const eyeRadius = eaten ? width * 0.15 : width * 0.18
    const pupilOffset = width * 0.05

    let pupilDx = 0
    let pupilDy = 0
    switch (dir) {
      case 'left': pupilDx = -pupilOffset; break
      case 'right': pupilDx = pupilOffset; break
      case 'up': pupilDy = -pupilOffset; break
      case 'down': pupilDy = pupilOffset; break
    }

    if (!eaten) {
      ctx.fillStyle = GHOST_EYE_COLOR
      ctx.beginPath()
      ctx.arc(x - eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2)
      ctx.arc(x + eyeOffsetX, eyeY, eyeRadius, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = GHOST_PUPIL_COLOR
    ctx.beginPath()
    ctx.arc(x - eyeOffsetX + pupilDx, eyeY + pupilDy, eyeRadius * 0.5, 0, Math.PI * 2)
    ctx.arc(x + eyeOffsetX + pupilDx, eyeY + pupilDy, eyeRadius * 0.5, 0, Math.PI * 2)
    ctx.fill()
  }

  function drawPopups(ctx: CanvasRenderingContext2D, popups: ScorePopup[]) {
    for (const popup of popups) {
      const alpha = Math.min(popup.timer, 1)
      ctx.globalAlpha = alpha
      ctx.fillStyle = popup.color
      ctx.font = 'bold 14px "Press Start 2P", monospace'
      ctx.textAlign = 'center'
      ctx.shadowBlur = 5
      ctx.shadowColor = popup.color
      ctx.fillText(popup.text, popup.x, popup.y)
      ctx.shadowBlur = 0
    }
    ctx.globalAlpha = 1
  }

  function drawLevelUpEffect(ctx: CanvasRenderingContext2D, cellSize: number, timer: number) {
    const maxTime = 2.0
    const progress = 1 - timer / maxTime
    const centerX = (COLS * cellSize) / 2
    const centerY = (ROWS * cellSize) / 2

    ctx.fillStyle = `rgba(0, 0, 0, ${0.6 * Math.min(progress * 2, 1)})`
    ctx.fillRect(0, 0, COLS * cellSize, ROWS * cellSize)

    const scale = 0.5 + Math.min(progress * 2, 1) * 0.5
    ctx.save()
    ctx.translate(centerX, centerY)
    ctx.scale(scale, scale)

    ctx.fillStyle = '#ffff00'
    ctx.shadowBlur = 20
    ctx.shadowColor = '#ffff00'
    ctx.font = 'bold 24px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    ctx.fillText('LEVEL UP!', 0, -10)

    ctx.fillStyle = '#00ffff'
    ctx.font = 'bold 16px "Press Start 2P", monospace'
    ctx.fillText('GET READY', 0, 25)
    ctx.shadowBlur = 0
    ctx.restore()

    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20 + progress * 2
      const dist = 50 + progress * 150
      const size = 4 + Math.sin(progress * 5 + i) * 2
      ctx.fillStyle = ['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#ff00ff'][i % 5]
      ctx.beginPath()
      ctx.arc(
        centerX + Math.cos(angle) * dist,
        centerY + Math.sin(angle) * dist,
        size,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
  }

  return { draw }
}
