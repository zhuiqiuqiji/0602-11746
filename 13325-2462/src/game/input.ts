import { Direction, AttackType, INPUT_BUFFER_TIME } from './constants'
import type { CharacterDefinition } from './characters'

export interface DirectionInput {
  direction: Direction
  timestamp: number
}

export interface AttackInput {
  attackType: AttackType
  timestamp: number
}

export type KeyState = Record<string, boolean>

const P1_KEY_MAP: Record<string, string> = {
  KeyW: 'up',
  KeyA: 'left',
  KeyS: 'down',
  KeyD: 'right',
  KeyJ: 'lightPunch',
  KeyK: 'heavyPunch',
  KeyL: 'lightKick',
  KeyU: 'heavyKick',
}

const P2_KEY_MAP: Record<string, string> = {
  ArrowUp: 'up',
  ArrowLeft: 'left',
  ArrowDown: 'down',
  ArrowRight: 'right',
  Numpad1: 'lightPunch',
  Numpad2: 'heavyPunch',
  Numpad3: 'lightKick',
  Numpad4: 'heavyKick',
}

const ATTACK_KEY_MAP: Record<string, AttackType> = {
  lightPunch: AttackType.LIGHT_PUNCH,
  heavyPunch: AttackType.HEAVY_PUNCH,
  lightKick: AttackType.LIGHT_KICK,
  heavyKick: AttackType.HEAVY_KICK,
}

export class InputManager {
  private keys: KeyState = {}
  private p1DirectionBuffer: DirectionInput[] = []
  private p2DirectionBuffer: DirectionInput[] = []
  private p1AttackBuffer: AttackInput[] = []
  private p2AttackBuffer: AttackInput[] = []
  private onAttackP1: ((type: AttackType) => void) | null = null
  private onAttackP2: ((type: AttackType) => void) | null = null
  private p1Character: CharacterDefinition | null = null
  private p2Character: CharacterDefinition | null = null

  constructor() {
    this.handleKeyDown = this.handleKeyDown.bind(this)
    this.handleKeyUp = this.handleKeyUp.bind(this)
  }

  setCharacters(p1Char: CharacterDefinition, p2Char: CharacterDefinition) {
    this.p1Character = p1Char
    this.p2Character = p2Char
  }

  bind() {
    window.addEventListener('keydown', this.handleKeyDown)
    window.addEventListener('keyup', this.handleKeyUp)
  }

  unbind() {
    window.removeEventListener('keydown', this.handleKeyDown)
    window.removeEventListener('keyup', this.handleKeyUp)
  }

  setCallbacks(
    onAttackP1: (type: AttackType) => void,
    onAttackP2: (type: AttackType) => void,
  ) {
    this.onAttackP1 = onAttackP1
    this.onAttackP2 = onAttackP2
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.repeat) return
    e.preventDefault()
    this.keys[e.code] = true

    const now = Date.now()

    const p1Action = P1_KEY_MAP[e.code]
    if (p1Action) {
      if (ATTACK_KEY_MAP[p1Action]) {
        this.p1AttackBuffer.push({
          attackType: ATTACK_KEY_MAP[p1Action],
          timestamp: now,
        })
        this.checkSpecialInputs('p1', now)
      } else {
        this.p1DirectionBuffer.push({
          direction: this.getP1Direction(),
          timestamp: now,
        })
      }
    }

    const p2Action = P2_KEY_MAP[e.code]
    if (p2Action) {
      if (ATTACK_KEY_MAP[p2Action]) {
        this.p2AttackBuffer.push({
          attackType: ATTACK_KEY_MAP[p2Action],
          timestamp: now,
        })
        this.checkSpecialInputs('p2', now)
      } else {
        this.p2DirectionBuffer.push({
          direction: this.getP2Direction(),
          timestamp: now,
        })
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys[e.code] = false
  }

  private getP1Direction(): Direction {
    const up = this.keys['KeyW']
    const down = this.keys['KeyS']
    const left = this.keys['KeyA']
    const right = this.keys['KeyD']

    if (up && !down && !left && !right) return Direction.UP
    if (up && !down && !left && right) return Direction.UP_FORWARD
    if (!up && !down && !left && right) return Direction.FORWARD
    if (!up && down && !left && right) return Direction.DOWN_FORWARD
    if (!up && down && !left && !right) return Direction.DOWN
    if (!up && down && left && !right) return Direction.DOWN_BACK
    if (!up && !down && left && !right) return Direction.BACK
    if (up && !down && left && !right) return Direction.UP_BACK
    return Direction.NEUTRAL
  }

  private getP2Direction(): Direction {
    const up = this.keys['ArrowUp']
    const down = this.keys['ArrowDown']
    const left = this.keys['ArrowLeft']
    const right = this.keys['ArrowRight']

    if (up && !down && !left && !right) return Direction.UP
    if (up && !down && !left && right) return Direction.UP_FORWARD
    if (!up && !down && !left && right) return Direction.FORWARD
    if (!up && down && !left && right) return Direction.DOWN_FORWARD
    if (!up && down && !left && !right) return Direction.DOWN
    if (!up && down && left && !right) return Direction.DOWN_BACK
    if (!up && !down && left && !right) return Direction.BACK
    if (up && !down && left && !right) return Direction.UP_BACK
    return Direction.NEUTRAL
  }

  private checkSpecialInputs(player: 'p1' | 'p2', now: number) {
    const dirBuffer = player === 'p1' ? this.p1DirectionBuffer : this.p2DirectionBuffer
    const atkBuffer = player === 'p1' ? this.p1AttackBuffer : this.p2AttackBuffer
    const character = player === 'p1' ? this.p1Character : this.p2Character
    const callback = player === 'p1' ? this.onAttackP1 : this.onAttackP2

    const recentDirs = dirBuffer.filter(d => now - d.timestamp < INPUT_BUFFER_TIME)
    const recentAtks = atkBuffer.filter(a => now - a.timestamp < INPUT_BUFFER_TIME)

    const dirSequence = recentDirs.map(d => d.direction)

    if (character && recentAtks.length > 0) {
      for (const special of character.specialSequences) {
        if (this.matchesSequence(dirSequence, special.sequence)) {
          if (callback) {
            callback(special.attackType)
          }
          if (player === 'p1') {
            this.p1DirectionBuffer = []
            this.p1AttackBuffer = []
          } else {
            this.p2DirectionBuffer = []
            this.p2AttackBuffer = []
          }
          return
        }
      }
    }

    const lastAttack = recentAtks[recentAtks.length - 1]
    if (lastAttack && callback) {
      callback(lastAttack.attackType)
    }

    if (player === 'p1') {
      this.p1AttackBuffer = []
    } else {
      this.p2AttackBuffer = []
    }
  }

  private matchesSequence(buffer: Direction[], sequence: Direction[]): boolean {
    if (buffer.length < sequence.length) return false

    let seqIdx = 0
    for (let i = 0; i < buffer.length && seqIdx < sequence.length; i++) {
      if (buffer[i] === sequence[seqIdx]) {
        seqIdx++
      }
    }
    return seqIdx === sequence.length
  }

  getP1Keys() {
    return {
      up: !!this.keys['KeyW'],
      down: !!this.keys['KeyS'],
      left: !!this.keys['KeyA'],
      right: !!this.keys['KeyD'],
      lightPunch: !!this.keys['KeyJ'],
      heavyPunch: !!this.keys['KeyK'],
      lightKick: !!this.keys['KeyL'],
      heavyKick: !!this.keys['KeyU'],
    }
  }

  getP2Keys() {
    return {
      up: !!this.keys['ArrowUp'],
      down: !!this.keys['ArrowDown'],
      left: !!this.keys['ArrowLeft'],
      right: !!this.keys['ArrowRight'],
      lightPunch: !!this.keys['Numpad1'],
      heavyPunch: !!this.keys['Numpad2'],
      lightKick: !!this.keys['Numpad3'],
      heavyKick: !!this.keys['Numpad4'],
    }
  }

  clearBuffers() {
    this.p1DirectionBuffer = []
    this.p2DirectionBuffer = []
    this.p1AttackBuffer = []
    this.p2AttackBuffer = []
  }

  isKeyPressed(code: string): boolean {
    return !!this.keys[code]
  }

  reset() {
    this.keys = {}
    this.clearBuffers()
  }
}
