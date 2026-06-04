import { Fighter } from './fighter'
import { AttackType, FighterState, CANVAS_WIDTH, MAX_ENERGY } from './constants'
import type { CharacterDefinition } from './characters'

export type AIDifficulty = 'easy' | 'normal' | 'hard'

interface AIState {
  actionTimer: number
  currentAction: AICommand | null
  reactionDelay: number
  defenseTimer: number
  comboChain: AttackType[]
  adaptiveLevel: number
}

interface AICommand {
  type: 'move' | 'attack' | 'defend' | 'jump' | 'crouch'
  direction?: 'forward' | 'backward'
  attack?: AttackType
  duration: number
}

interface AISettings {
  reactionTime: [number, number]
  attackFrequency: number
  defenseChance: number
  comboChance: number
  perfectBlockChance: number
  maxComboLength: number
}

const DIFFICULTY_SETTINGS: Record<AIDifficulty, AISettings> = {
  easy: {
    reactionTime: [20, 40],
    attackFrequency: 0.25,
    defenseChance: 0.3,
    comboChance: 0.1,
    perfectBlockChance: 0.1,
    maxComboLength: 2,
  },
  normal: {
    reactionTime: [10, 25],
    attackFrequency: 0.45,
    defenseChance: 0.5,
    comboChance: 0.35,
    perfectBlockChance: 0.35,
    maxComboLength: 4,
  },
  hard: {
    reactionTime: [3, 12],
    attackFrequency: 0.65,
    defenseChance: 0.7,
    comboChance: 0.65,
    perfectBlockChance: 0.6,
    maxComboLength: 6,
  },
}

const COMBO_PATTERNS: AttackType[][] = [
  [AttackType.LIGHT_PUNCH, AttackType.LIGHT_PUNCH, AttackType.LIGHT_KICK],
  [AttackType.LIGHT_PUNCH, AttackType.LIGHT_KICK, AttackType.HEAVY_KICK],
  [AttackType.LIGHT_PUNCH, AttackType.HEAVY_PUNCH, AttackType.SPECIAL_1],
  [AttackType.LIGHT_KICK, AttackType.HEAVY_KICK, AttackType.SPECIAL_2],
  [AttackType.LIGHT_PUNCH, AttackType.LIGHT_KICK, AttackType.HEAVY_PUNCH, AttackType.SPECIAL_1],
  [AttackType.LIGHT_KICK, AttackType.LIGHT_PUNCH, AttackType.HEAVY_KICK, AttackType.SPECIAL_3],
  [AttackType.LIGHT_PUNCH, AttackType.LIGHT_KICK, AttackType.HEAVY_PUNCH, AttackType.SPECIAL_1, AttackType.SUPER],
]

export class AIController {
  private fighter: Fighter
  private opponent: Fighter
  private difficulty: AIDifficulty
  private settings: AISettings
  private state: AIState
  private characterDef: CharacterDefinition
  private lastPlayerState: FighterState | null = null
  private playerAttackDetected: boolean = false
  private distanceSinceLastAction: number = 0

  constructor(fighter: Fighter, opponent: Fighter, difficulty: AIDifficulty, characterDef: CharacterDefinition) {
    this.fighter = fighter
    this.opponent = opponent
    this.difficulty = difficulty
    this.settings = { ...DIFFICULTY_SETTINGS[difficulty] }
    this.characterDef = characterDef
    this.state = {
      actionTimer: 0,
      currentAction: null,
      reactionDelay: 0,
      defenseTimer: 0,
      comboChain: [],
      adaptiveLevel: 0,
    }
  }

  updateDifficulty(difficulty: AIDifficulty) {
    this.difficulty = difficulty
    this.settings = { ...DIFFICULTY_SETTINGS[difficulty] }
  }

  updateAdaptiveLevel(playerHealthPercent: number, aiHealthPercent: number) {
    const healthDiff = aiHealthPercent - playerHealthPercent
    if (healthDiff < -20 && this.difficulty !== 'hard') {
      this.state.adaptiveLevel = Math.min(2, this.state.adaptiveLevel + 1)
    } else if (healthDiff > 30 && this.difficulty !== 'easy') {
      this.state.adaptiveLevel = Math.max(0, this.state.adaptiveLevel - 1)
    }
  }

  private getEffectiveSettings(): AISettings {
    const level = this.state.adaptiveLevel
    if (level === 0) return this.settings

    const multiplier = level * 0.15
    return {
      reactionTime: this.settings.reactionTime.map(t => Math.max(1, t - t * multiplier)) as [number, number],
      attackFrequency: Math.min(0.8, this.settings.attackFrequency + this.settings.attackFrequency * multiplier * 0.3),
      defenseChance: Math.min(0.85, this.settings.defenseChance + this.settings.defenseChance * multiplier * 0.3),
      comboChance: Math.min(0.8, this.settings.comboChance + this.settings.comboChance * multiplier * 0.3),
      perfectBlockChance: Math.min(0.75, this.settings.perfectBlockChance + this.settings.perfectBlockChance * multiplier * 0.3),
      maxComboLength: this.settings.maxComboLength + level,
    }
  }

  update(): { forward: boolean; backward: boolean; jump: boolean; crouch: boolean; attack: AttackType | null } {
    const settings = this.getEffectiveSettings()
    const distance = Math.abs(this.fighter.centerX - this.opponent.centerX)
    const playerAttacking = this.opponent.isAttacking()
    const playerInHitstun = this.opponent.state === FighterState.HIT_STUN || this.opponent.state === FighterState.LAUNCH
    const aiActionable = this.fighter.isActionable()
    const aiAttacking = this.fighter.isAttacking()

    if (playerAttacking && !this.playerAttackDetected) {
      this.playerAttackDetected = true
      this.state.reactionDelay = this.randomRange(settings.reactionTime[0], settings.reactionTime[1])
    } else if (!playerAttacking) {
      this.playerAttackDetected = false
    }

    if (this.state.currentAction) {
      this.state.actionTimer--
      if (this.state.actionTimer <= 0) {
        this.state.currentAction = null
      }
    }

    if (playerAttacking && this.state.reactionDelay <= 0 && aiActionable) {
      if (Math.random() < settings.defenseChance) {
        const willBlock = Math.random() < settings.perfectBlockChance ? true : this.isInDangerZone(distance)
        if (willBlock) {
          return {
            forward: false,
            backward: true,
            jump: false,
            crouch: this.opponent.state === FighterState.LIGHT_KICK,
            attack: null,
          }
        }
      }
      if (this.opponent.state === FighterState.LIGHT_PUNCH || this.opponent.state === FighterState.LIGHT_KICK) {
        if (Math.random() < 0.3 * settings.attackFrequency && distance < 150) {
          return {
            forward: false,
            backward: false,
            jump: false,
            crouch: false,
            attack: AttackType.LIGHT_PUNCH,
          }
        }
      }
    }

    if (this.state.reactionDelay > 0) {
      this.state.reactionDelay--
    }

    if (aiAttacking && this.fighter.lastAttackType) {
      if (this.fighter.currentMove && this.fighter.lastAttackType) {
        const moveFrame = this.fighter.moveFrame
        const totalFrames = this.fighter.currentMove.totalFrames
        const progress = moveFrame / totalFrames

        if (playerInHitstun && Math.random() < settings.comboChance * 0.15) {
          const nextAttack = this.findNextComboAttack(this.fighter.lastAttackType, settings.maxComboLength)
          if (nextAttack) {
            const cancelWindow = this.getCancelWindow(this.fighter.lastAttackType)
            if (progress >= cancelWindow[0] && progress <= cancelWindow[1]) {
              return {
                forward: false,
                backward: false,
                jump: false,
                crouch: false,
                attack: nextAttack,
              }
            }
          }
        }
      }
    }

    if (!this.state.currentAction && aiActionable && !playerAttacking) {
      this.state.currentAction = this.decideAction(distance, playerInHitstun, settings)
      this.state.actionTimer = this.state.currentAction.duration
      this.distanceSinceLastAction = distance
    }

    const action = this.state.currentAction
    if (!action) {
      return this.getIdleBehavior(distance, settings)
    }

    switch (action.type) {
      case 'move':
        return {
          forward: action.direction === 'forward',
          backward: action.direction === 'backward',
          jump: false,
          crouch: false,
          attack: null,
        }
      case 'attack':
        return {
          forward: false,
          backward: false,
          jump: false,
          crouch: false,
          attack: action.attack || null,
        }
      case 'defend':
        return {
          forward: false,
          backward: true,
          jump: false,
          crouch: action.direction === 'backward',
          attack: null,
        }
      case 'jump':
        return {
          forward: distance > 100,
          backward: false,
          jump: true,
          crouch: false,
          attack: distance < 100 ? AttackType.LIGHT_KICK : null,
        }
      case 'crouch':
        return {
          forward: false,
          backward: false,
          jump: false,
          crouch: true,
          attack: Math.random() < 0.3 ? AttackType.LIGHT_KICK : null,
        }
      default:
        return this.getIdleBehavior(distance, settings)
    }
  }

  private decideAction(distance: number, playerVulnerable: boolean, settings: AISettings): AICommand {
    if (playerVulnerable && Math.random() < settings.comboChance) {
      const pattern = COMBO_PATTERNS[Math.floor(Math.random() * Math.min(3, COMBO_PATTERNS.length))]
      return {
        type: 'attack',
        attack: pattern[0],
        duration: 15,
      }
    }

    if (distance > 280) {
      return {
        type: 'move',
        direction: 'forward',
        duration: this.randomRange(10, 25),
      }
    }

    if (distance < 80) {
      return Math.random() < 0.4
        ? { type: 'move', direction: 'backward', duration: this.randomRange(5, 15) }
        : { type: 'attack', attack: AttackType.LIGHT_PUNCH, duration: 10 }
    }

    const roll = Math.random()
    if (roll < settings.attackFrequency * 0.6) {
      const attackRoll = Math.random()
      if (attackRoll < 0.35) {
        return { type: 'attack', attack: AttackType.LIGHT_PUNCH, duration: 12 }
      } else if (attackRoll < 0.6) {
        return { type: 'attack', attack: AttackType.LIGHT_KICK, duration: 14 }
      } else if (attackRoll < 0.8) {
        return { type: 'attack', attack: AttackType.HEAVY_PUNCH, duration: 18 }
      } else {
        return { type: 'attack', attack: AttackType.HEAVY_KICK, duration: 20 }
      }
    } else if (roll < settings.attackFrequency * 0.85 && distance < 150) {
      if (this.fighter.energy >= 25 && Math.random() < 0.6) {
        return { type: 'attack', attack: this.chooseSpecial(), duration: 25 }
      }
    } else if (roll < settings.attackFrequency + 0.15) {
      return {
        type: 'jump',
        duration: this.randomRange(20, 35),
      }
    } else if (roll < settings.attackFrequency + 0.25) {
      return {
        type: 'crouch',
        duration: this.randomRange(10, 20),
      }
    } else {
      return {
        type: 'move',
        direction: Math.random() < 0.5 ? 'forward' : 'backward',
        duration: this.randomRange(8, 20),
      }
    }

    return { type: 'move', direction: 'forward', duration: 10 }
  }

  private getIdleBehavior(distance: number, settings: AISettings): { forward: boolean; backward: boolean; jump: boolean; crouch: boolean; attack: AttackType | null } {
    if (distance > 200) {
      return { forward: true, backward: false, jump: false, crouch: false, attack: null }
    }
    if (distance < 90) {
      return { forward: false, backward: true, jump: false, crouch: false, attack: null }
    }
    return { forward: false, backward: false, jump: false, crouch: false, attack: null }
  }

  private findNextComboAttack(lastAttack: AttackType, maxLength: number): AttackType | null {
    for (const pattern of COMBO_PATTERNS) {
      if (pattern.length > maxLength) continue
      const idx = pattern.indexOf(lastAttack)
      if (idx !== -1 && idx < pattern.length - 1) {
        const nextAttack = pattern[idx + 1]
        if (nextAttack === AttackType.SUPER && this.fighter.energy < MAX_ENERGY) {
          continue
        }
        if ((nextAttack === AttackType.SPECIAL_1 || nextAttack === AttackType.SPECIAL_2 || nextAttack === AttackType.SPECIAL_3) && this.fighter.energy < 25) {
          continue
        }
        return nextAttack
      }
    }
    return null
  }

  private getCancelWindow(attackType: AttackType): [number, number] {
    const move = this.characterDef.moves[attackType]
    if (!move) return [0.7, 0.9]
    const chains = this.characterDef.comboChains
    for (const chain of chains) {
      if (chain.from.includes(attackType)) {
        return chain.window
      }
    }
    return [0.7, 0.9]
  }

  private chooseSpecial(): AttackType {
    const specials = [AttackType.SPECIAL_1, AttackType.SPECIAL_2, AttackType.SPECIAL_3]
    const available = specials.filter(s => {
      const move = this.characterDef.moves[s]
      return move && this.fighter.energy >= move.energyCost
    })
    if (available.length === 0) return AttackType.SPECIAL_1
    return available[Math.floor(Math.random() * available.length)]
  }

  private isInDangerZone(distance: number): boolean {
    return distance < 180
  }

  private randomRange(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
  }

  reset() {
    this.state.actionTimer = 0
    this.state.currentAction = null
    this.state.reactionDelay = 0
    this.state.defenseTimer = 0
    this.state.comboChain = []
    this.playerAttackDetected = false
  }
}
