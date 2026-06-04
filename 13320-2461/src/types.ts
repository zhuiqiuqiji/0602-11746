export type Direction = 'up' | 'down' | 'left' | 'right' | 'none'
export type CellValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type GameStatus = 'idle' | 'playing' | 'paused' | 'gameover' | 'levelup' | 'dying' | 'modeselect'
export type GhostMode = 'house' | 'exiting' | 'chase' | 'scatter' | 'frightened' | 'eaten' | 'frozen'
export type GhostAIType = 'chaser' | 'ambusher' | 'random' | 'coward' | 'patrol'
export type GameMode = 'classic' | 'timed' | 'survival'
export type MazeType = 'classic' | 'random' | 'spiral'
export type PowerUpType = 'none' | 'speed' | 'invisible' | 'freeze' | 'double'
export type FruitType = 'cherry' | 'strawberry' | 'orange' | 'apple' | 'melon' | 'galaxian' | 'bell' | 'key'

export interface Position {
  x: number
  y: number
}

export interface GridPos {
  row: number
  col: number
}

export interface PacmanState {
  gridPos: GridPos
  pixelPos: Position
  direction: Direction
  nextDirection: Direction
  mouthAngle: number
  mouthOpening: boolean
  speed: number
  invisible: boolean
  invisibleTimer: number
  speedBoost: boolean
  speedBoostTimer: number
  doubleScore: boolean
  doubleScoreTimer: number
}

export interface GhostState {
  name: string
  color: string
  gridPos: GridPos
  pixelPos: Position
  direction: Direction
  mode: GhostMode
  speed: number
  frightenedTimer: number
  frozenTimer: number
  scatterTarget: GridPos
  releaseDelay: number
  aiType: GhostAIType
  patrolPath?: GridPos[]
  patrolIndex?: number
}

export interface ScorePopup {
  x: number
  y: number
  text: string
  timer: number
  color: string
}

export interface GhostEatCombo {
  count: number
  scores: number[]
}

export interface PowerUp {
  type: PowerUpType
  gridPos: GridPos
  pixelPos: Position
  timer: number
  collected: boolean
}

export interface Fruit {
  type: FruitType
  gridPos: GridPos
  pixelPos: Position
  points: number
  timer: number
  collected: boolean
  visible: boolean
  color?: string
}

export interface LeaderboardEntry {
  name: string
  score: number
  mode: GameMode
  date: string
}

export interface LevelConfig {
  mazeType: MazeType
  ghostSpeedMultiplier: number
  pacmanSpeedMultiplier: number
  frightenedDuration: number
  timeLimit: number
}
