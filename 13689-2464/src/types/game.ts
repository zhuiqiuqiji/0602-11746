export interface Arrow {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  active: boolean
  trail: { x: number; y: number }[]
}

export interface ShotRecord {
  round: number
  arrowNumber: number
  score: number
  distance: number
  hitX: number
  hitY: number
}

export interface GameState {
  phase: 'start' | 'playing' | 'roundEnd' | 'gameEnd'
  currentRound: number
  currentArrow: number
  totalScore: number
  shots: ShotRecord[]
  isDrawing: boolean
  drawStrength: number
  aimAngle: number
  drawStartX: number
  drawStartY: number
  drawCurrentX: number
  drawCurrentY: number
}

export interface Wind {
  direction: number
  strength: number
}

export interface TargetHit {
  x: number
  y: number
  score: number
  distance: number
  displayTime: number
}

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

export interface GameConfig {
  TOTAL_ROUNDS: number
  ARROWS_PER_ROUND: number
  TARGET_RADIUS: number
  RING_WIDTH: number
  TARGET_DISTANCE: number
  GRAVITY: number
  WIND_BASE_STRENGTH: number
  MAX_DRAW_DISTANCE: number
  MIN_ARROW_SPEED: number
  MAX_ARROW_SPEED: number
  BOW_POSITION_X: number
  BOW_POSITION_Y: number
  TARGET_CENTER_X: number
  TARGET_CENTER_Y: number
}
