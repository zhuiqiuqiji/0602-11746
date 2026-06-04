export const CANVAS_WIDTH = 960
export const CANVAS_HEIGHT = 540
export const TICK_RATE = 60
export const FIXED_DT = 1000 / TICK_RATE
export const MAX_TICKS_PER_FRAME = 5
export const GRAVITY = 0.6
export const GROUND_Y = 400
export const MOVE_SPEED = 4
export const JUMP_FORCE = -13
export const ROUND_TIME = 60
export const MAX_HEALTH = 1000
export const MAX_ENERGY = 100
export const ENERGY_PER_HIT = 8
export const ENERGY_PER_HIT_TAKEN = 5
export const LIGHT_PUNCH_DAMAGE = 40
export const HEAVY_PUNCH_DAMAGE = 70
export const LIGHT_KICK_DAMAGE = 50
export const HEAVY_KICK_DAMAGE = 80
export const SPECIAL_DAMAGE = 120
export const SUPER_DAMAGE = 250
export const STAGE_LEFT = 30
export const STAGE_RIGHT = 930
export const HITSTUN_LIGHT = 12
export const HITSTUN_HEAVY = 20
export const HITSTUN_SPECIAL = 25
export const HITSTUN_SUPER = 40
export const KNOCKBACK_LIGHT = 3
export const KNOCKBACK_HEAVY = 8
export const KNOCKBACK_SPECIAL = 12
export const KNOCKBACK_SUPER = 20
export const BLOCK_DAMAGE_RATIO = 0.15
export const BLOCK_HITSTUN = 8
export const COMBO_WINDOW = 15
export const INPUT_BUFFER_TIME = 800
export const FIGHTER_WIDTH = 60
export const FIGHTER_HEIGHT = 120
export const CROUCH_HEIGHT = 80
export const CANCEL_WINDOW_START = 0.7
export const CANCEL_WINDOW_END = 0.9
export const LAUNCH_FORCE = -10
export const AIR_GRAVITY_MULTIPLIER = 0.85
export const AIR_DRAG = 0.95

export enum FighterState {
  IDLE = 'IDLE',
  WALK_FORWARD = 'WALK_FORWARD',
  WALK_BACKWARD = 'WALK_BACKWARD',
  JUMP = 'JUMP',
  CROUCH = 'CROUCH',
  CROUCH_BLOCK = 'CROUCH_BLOCK',
  STAND_BLOCK = 'STAND_BLOCK',
  LIGHT_PUNCH = 'LIGHT_PUNCH',
  HEAVY_PUNCH = 'HEAVY_PUNCH',
  LIGHT_KICK = 'LIGHT_KICK',
  HEAVY_KICK = 'HEAVY_KICK',
  SPECIAL_MOVE = 'SPECIAL_MOVE',
  SUPER_MOVE = 'SUPER_MOVE',
  HIT_STUN = 'HIT_STUN',
  LAUNCH = 'LAUNCH',
  AIR_HIT = 'AIR_HIT',
  KNOCK_DOWN = 'KNOCK_DOWN',
  TECH_ROLL = 'TECH_ROLL',
  ARMOR = 'ARMOR',
  VICTORY = 'VICTORY',
  DEFEAT = 'DEFEAT',
}

export enum Direction {
  DOWN = 'DOWN',
  DOWN_FORWARD = 'DOWN_FORWARD',
  FORWARD = 'FORWARD',
  UP_FORWARD = 'UP_FORWARD',
  UP = 'UP',
  UP_BACK = 'UP_BACK',
  BACK = 'BACK',
  DOWN_BACK = 'DOWN_BACK',
  NEUTRAL = 'NEUTRAL',
}

export enum AttackType {
  LIGHT_PUNCH = 'LIGHT_PUNCH',
  HEAVY_PUNCH = 'HEAVY_PUNCH',
  LIGHT_KICK = 'LIGHT_KICK',
  HEAVY_KICK = 'HEAVY_KICK',
  SPECIAL_1 = 'SPECIAL_1',
  SPECIAL_2 = 'SPECIAL_2',
  SPECIAL_3 = 'SPECIAL_3',
  SUPER = 'SUPER',
}

export type PlayerSide = 'p1' | 'p2'

export interface Hitbox {
  x: number
  y: number
  width: number
  height: number
  damage: number
  hitstun: number
  knockback: number
  knockup: number
  activeStart: number
  activeEnd: number
  attackLevel: 'LIGHT' | 'MEDIUM' | 'HEAVY' | 'SPECIAL' | 'SUPER'
}

export interface Hurtbox {
  x: number
  y: number
  width: number
  height: number
}

export type CharacterId = 'kyo' | 'iori' | 'terry'

export interface CharacterConfig {
  id: CharacterId
  name: string
  bodyColor: string
  accentColor: string
  speed: number
  jumpForce: number
  maxHealth: number
}

export interface ComboChain {
  from: AttackType[]
  to: AttackType
  window: [number, number]
}

export interface MoveDefinition {
  name: string
  attackType: AttackType
  damage: number
  hitstun: number
  knockback: number
  knockup: number
  totalFrames: number
  startupFrames: number
  activeFrames: number
  recoveryFrames: number
  hitboxOffsetX: number
  hitboxOffsetY: number
  hitboxWidth: number
  hitboxHeight: number
  energyCost: number
  inputSequence: Direction[]
  requireMaxEnergy: boolean
  attackLevel: 'LIGHT' | 'MEDIUM' | 'HEAVY' | 'SPECIAL' | 'SUPER'
}
