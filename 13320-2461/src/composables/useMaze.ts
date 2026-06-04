import type { CellValue, GridPos, FruitType, MazeType, GhostAIType } from '@/types'

export const COLS = 21
export const ROWS = 21

export const CLASSIC_MAZE: CellValue[][] = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,2,1],
  [1,3,1,1,2,1,1,1,2,1,1,1,2,1,1,1,2,1,1,3,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,2,1,1,1,1,1,1,1,2,1,2,1,1,2,1],
  [1,2,2,2,2,1,2,2,2,2,1,2,2,2,2,1,2,2,2,2,1],
  [1,1,1,1,2,1,1,1,0,1,1,1,0,1,1,1,2,1,1,1,1],
  [0,0,0,1,2,1,0,0,0,0,0,0,0,0,0,1,2,1,0,0,0],
  [1,1,1,1,2,1,0,1,1,5,5,5,1,1,0,1,2,1,1,1,1],
  [0,0,0,0,2,0,0,1,4,4,4,4,4,1,0,0,2,0,0,0,0],
  [1,1,1,1,2,1,0,1,1,1,1,1,1,1,0,1,2,1,1,1,1],
  [0,0,0,1,2,1,0,0,0,0,0,0,0,0,0,1,2,1,0,0,0],
  [1,1,1,1,2,1,0,1,1,1,1,1,1,1,0,1,2,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,1,1,2,1,1,1,2,1,1,1,2,1,1,2,1],
  [1,3,2,1,2,2,2,2,2,2,0,2,2,2,2,2,2,1,2,3,1],
  [1,1,2,1,2,1,2,1,1,1,1,1,1,1,2,1,2,1,2,1,1],
  [1,2,2,2,2,1,2,2,2,2,1,2,2,2,2,1,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,2,1,1,1,2,1,1,1,1,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
]

export const PACMAN_START: { row: number; col: number } = { row: 15, col: 10 }
export const FRUIT_SPAWN: { row: number; col: number } = { row: 15, col: 10 }

export const GHOST_CONFIGS = [
  {
    name: 'Blinky',
    color: '#ff0000',
    startGrid: { row: 7, col: 10 },
    scatterTarget: { row: 0, col: 20 },
    releaseDelay: 0,
    aiType: 'chaser' as GhostAIType,
  },
  {
    name: 'Pinky',
    color: '#ffb8ff',
    startGrid: { row: 9, col: 10 },
    scatterTarget: { row: 0, col: 0 },
    releaseDelay: 3,
    aiType: 'ambusher' as GhostAIType,
  },
  {
    name: 'Inky',
    color: '#00ffff',
    startGrid: { row: 9, col: 9 },
    scatterTarget: { row: 20, col: 20 },
    releaseDelay: 6,
    aiType: 'random' as GhostAIType,
  },
  {
    name: 'Clyde',
    color: '#ffb851',
    startGrid: { row: 9, col: 11 },
    scatterTarget: { row: 20, col: 0 },
    releaseDelay: 9,
    aiType: 'coward' as GhostAIType,
  },
]

export const GHOST_HOUSE_CENTER: { row: number; col: number } = { row: 9, col: 10 }
export const GHOST_HOUSE_DOOR: { row: number; col: number } = { row: 8, col: 10 }

export const DOT_SCORE = 10
export const POWER_DOT_SCORE = 50
export const GHOST_SCORES = [200, 400, 800, 1600]

export const INITIAL_LIVES = 3
export const LEVEL_TIMES = [120, 110, 100, 90, 80, 70, 60]
export const MIN_LEVEL_TIME = 60
export const FRIGHTENED_DURATION = 8
export const MIN_FRIGHTENED_DURATION = 4
export const FRIGHTENED_WARNING_TIME = 2

export const BASE_PACMAN_SPEED = 5
export const BASE_GHOST_SPEED = 4
export const FRIGHTENED_GHOST_SPEED = 2
export const EATEN_GHOST_SPEED = 8
export const SPEED_BOOST_MULTIPLIER = 1.5

export const POWER_UP_DURATION = 10
export const SPEED_BOOST_SCORE = 100
export const INVISIBLE_SCORE = 100
export const FREEZE_SCORE = 100
export const DOUBLE_SCORE_DURATION = 15

export const FRUIT_CONFIGS: Record<FruitType, { points: number; emoji: string; color: string }> = {
  cherry: { points: 100, emoji: '🍒', color: '#ff0000' },
  strawberry: { points: 300, emoji: '🍓', color: '#ff6b6b' },
  orange: { points: 500, emoji: '🍊', color: '#ffa500' },
  apple: { points: 700, emoji: '🍎', color: '#ff3333' },
  melon: { points: 1000, emoji: '🍈', color: '#90ee90' },
  galaxian: { points: 2000, emoji: '👾', color: '#ff00ff' },
  bell: { points: 3000, emoji: '🔔', color: '#ffd700' },
  key: { points: 5000, emoji: '🔑', color: '#c0c0c0' },
}

export const FRUIT_BY_LEVEL: FruitType[] = [
  'cherry', 'cherry',
  'strawberry', 'strawberry',
  'orange', 'orange',
  'apple', 'apple',
  'melon', 'melon',
  'galaxian', 'galaxian',
  'bell', 'bell',
  'key', 'key',
]

export const FRUIT_SPAWN_INTERVAL = 25
export const FRUIT_DURATION = 10

export function isWall(cell: CellValue): boolean {
  return cell === 1
}

export function isWalkable(cell: CellValue, isGhost: boolean = false): boolean {
  if (cell === 1) return false
  if (cell === 5) return isGhost
  if (cell === 4) return isGhost
  return true
}

export function canWalk(maze: CellValue[][], row: number, col: number, isGhost: boolean = false): boolean {
  if (row < 0 || row >= ROWS) return false
  const wrappedCol = ((col % COLS) + COLS) % COLS
  if (row >= 0 && row < maze.length && wrappedCol >= 0 && wrappedCol < maze[row].length) {
    return isWalkable(maze[row][wrappedCol], isGhost)
  }
  return false
}

export function countDots(maze: CellValue[][]): number {
  let count = 0
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (maze[r][c] === 2 || maze[r][c] === 3) count++
    }
  }
  return count
}

export function createMaze(type: MazeType = 'classic'): CellValue[][] {
  switch (type) {
    case 'random':
      return createRandomMaze()
    case 'spiral':
      return createSpiralMaze()
    default:
      return CLASSIC_MAZE.map(row => [...row]) as CellValue[][]
  }
}

function createRandomMaze(): CellValue[][] {
  const maze: CellValue[][] = Array(ROWS).fill(null).map(() => Array(COLS).fill(1) as CellValue[])

  function carve(row: number, col: number) {
    maze[row][col] = 0
    const dirs = [
      { dr: -2, dc: 0 },
      { dr: 2, dc: 0 },
      { dr: 0, dc: -2 },
      { dr: 0, dc: 2 },
    ].sort(() => Math.random() - 0.5)

    for (const { dr, dc } of dirs) {
      const nr = row + dr
      const nc = col + dc
      if (nr > 0 && nr < ROWS - 1 && nc > 0 && nc < COLS - 1 && maze[nr][nc] === 1) {
        maze[row + dr / 2][col + dc / 2] = 0
        carve(nr, nc)
      }
    }
  }

  carve(1, 1)

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1) {
        maze[r][c] = 1
      }
    }
  }

  maze[PACMAN_START.row][PACMAN_START.col] = 0
  maze[GHOST_HOUSE_CENTER.row][GHOST_HOUSE_CENTER.col] = 4
  maze[GHOST_HOUSE_DOOR.row][GHOST_HOUSE_DOOR.col] = 5

  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      if (maze[r][c] === 0 && !(r === GHOST_HOUSE_CENTER.row && c === GHOST_HOUSE_CENTER.col)) {
        maze[r][c] = 2
      }
    }
  }

  const powerDotPositions = [
    { r: 2, c: 2 }, { r: 2, c: COLS - 3 },
    { r: ROWS - 3, c: 2 }, { r: ROWS - 3, c: COLS - 3 },
  ]
  for (const { r, c } of powerDotPositions) {
    if (maze[r][c] === 2) maze[r][c] = 3
  }

  maze[7][1] = 0
  maze[7][0] = 0
  maze[7][COLS - 2] = 0
  maze[7][COLS - 1] = 0
  maze[13][1] = 0
  maze[13][0] = 0
  maze[13][COLS - 2] = 0
  maze[13][COLS - 1] = 0

  return maze
}

function createSpiralMaze(): CellValue[][] {
  const maze: CellValue[][] = Array(ROWS).fill(null).map(() => Array(COLS).fill(1) as CellValue[])

  let r = 1, c = 1
  let dir: 'right' | 'down' | 'left' | 'up' = 'right'
  let steps = 1
  let stepCount = 0
  let layerCount = 0

  while (r > 0 && r < ROWS - 1 && c > 0 && c < COLS - 1) {
    maze[r][c] = 2

    stepCount++
    if (stepCount >= steps) {
      stepCount = 0
      layerCount++
      if (layerCount % 2 === 0) steps += 2

      if (dir === 'right') dir = 'down'
      else if (dir === 'down') dir = 'left'
      else if (dir === 'left') dir = 'up'
      else if (dir === 'up') dir = 'right'
    }

    if (dir === 'right') c++
    else if (dir === 'down') r++
    else if (dir === 'left') c--
    else if (dir === 'up') r--
  }

  for (let i = 1; i < COLS - 1; i++) {
    if (maze[1][i] === 2) maze[1][i] = 2
    if (maze[ROWS - 2][i] === 2) maze[ROWS - 2][i] = 2
  }
  for (let i = 1; i < ROWS - 1; i++) {
    if (maze[i][1] === 2) maze[i][1] = 2
    if (maze[i][COLS - 2] === 2) maze[i][COLS - 2] = 2
  }

  maze[PACMAN_START.row][PACMAN_START.col] = 0
  maze[GHOST_HOUSE_CENTER.row][GHOST_HOUSE_CENTER.col] = 4
  maze[GHOST_HOUSE_DOOR.row][GHOST_HOUSE_DOOR.col] = 5

  maze[2][2] = 3
  maze[2][COLS - 3] = 3
  maze[ROWS - 3][2] = 3
  maze[ROWS - 3][COLS - 3] = 3

  maze[7][1] = 0
  maze[7][0] = 0
  maze[7][COLS - 2] = 0
  maze[7][COLS - 1] = 0

  return maze
}

export function getLevelTime(level: number): number {
  const idx = Math.min(level - 1, LEVEL_TIMES.length - 1)
  return LEVEL_TIMES[idx]
}

export function getFrightenedDuration(level: number): number {
  const duration = FRIGHTENED_DURATION - (level - 1)
  return Math.max(duration, MIN_FRIGHTENED_DURATION)
}

export function getLevelPacmanSpeed(level: number): number {
  return BASE_PACMAN_SPEED + (level - 1) * 0.3
}

export function getLevelGhostSpeed(level: number): number {
  return BASE_GHOST_SPEED + (level - 1) * 0.3
}

export function getFruitForLevel(level: number): FruitType {
  const idx = Math.min(level - 1, FRUIT_BY_LEVEL.length - 1)
  return FRUIT_BY_LEVEL[idx]
}

export function getPowerUpPositions(maze: CellValue[][]): GridPos[] {
  const positions: GridPos[] = []
  const candidates: GridPos[] = []

  for (let r = 1; r < ROWS - 1; r++) {
    for (let c = 1; c < COLS - 1; c++) {
      if (maze[r][c] === 2) {
        const dist = Math.sqrt((r - PACMAN_START.row) ** 2 + (c - PACMAN_START.col) ** 2)
        if (dist > 5) {
          candidates.push({ row: r, col: c })
        }
      }
    }
  }

  const shuffled = candidates.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

export function getLeaderboardKey(mode: string): string {
  return `pacman_leaderboard_${mode}`
}

export function saveToLeaderboard(mode: string, name: string, score: number): void {
  const key = getLeaderboardKey(mode)
  const existing = JSON.parse(localStorage.getItem(key) || '[]')
  const entry = {
    name,
    score,
    mode,
    date: new Date().toISOString().split('T')[0],
  }
  existing.push(entry)
  existing.sort((a: { score: number }, b: { score: number }) => b.score - a.score)
  localStorage.setItem(key, JSON.stringify(existing.slice(0, 10)))
}

export function getLeaderboard(mode: string): Array<{ name: string; score: number; mode: string; date: string }> {
  const key = getLeaderboardKey(mode)
  return JSON.parse(localStorage.getItem(key) || '[]')
}
