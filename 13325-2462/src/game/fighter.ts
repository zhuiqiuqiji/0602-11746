import {
  FighterState,
  AttackType,
  MAX_ENERGY,
  MOVE_SPEED,
  JUMP_FORCE,
  GRAVITY,
  GROUND_Y,
  STAGE_LEFT,
  STAGE_RIGHT,
  FIGHTER_WIDTH,
  FIGHTER_HEIGHT,
  CROUCH_HEIGHT,
  ENERGY_PER_HIT,
  ENERGY_PER_HIT_TAKEN,
  BLOCK_DAMAGE_RATIO,
  BLOCK_HITSTUN,
  LAUNCH_FORCE,
  AIR_GRAVITY_MULTIPLIER,
  AIR_DRAG,
} from './constants'
import type { PlayerSide, Hitbox, Hurtbox, MoveDefinition } from './constants'
import type { CharacterDefinition } from './characters'

export class Fighter {
  name: string
  side: PlayerSide
  characterId: string
  x: number
  y: number
  velocityX: number = 0
  velocityY: number = 0
  health: number
  maxHealth: number
  energy: number = 0
  facingRight: boolean = true
  state: FighterState = FighterState.IDLE
  stateFrame: number = 0
  currentMove: MoveDefinition | null = null
  moveFrame: number = 0
  hasHit: boolean = false
  isGrounded: boolean = true
  hitstunRemaining: number = 0
  knockdownRemaining: number = 0
  flashTimer: number = 0
  comboCount: number = 0
  comboDamageScale: number = 1.0
  bodyColor: string
  accentColor: string
  characterDef: CharacterDefinition
  armor: number = 0
  armorMax: number = 0
  lastAttackType: AttackType | null = null
  canCancel: boolean = false
  pendingCancel: AttackType | null = null

  constructor(characterId: string, side: PlayerSide, x: number, characterDef: CharacterDefinition) {
    this.name = characterDef.name.split(' ')[0]
    this.side = side
    this.characterId = characterId
    this.x = x
    this.y = GROUND_Y
    this.facingRight = side === 'p1'
    this.bodyColor = characterDef.bodyColor
    this.accentColor = characterDef.accentColor
    this.maxHealth = characterDef.maxHealth
    this.health = characterDef.maxHealth
    this.characterDef = characterDef
  }

  get effectiveHeight(): number {
    if (this.isCrouching()) return CROUCH_HEIGHT
    return FIGHTER_HEIGHT
  }

  get centerX(): number {
    return this.x + FIGHTER_WIDTH / 2
  }

  get centerY(): number {
    return this.y + this.effectiveHeight / 2
  }

  isCrouching(): boolean {
    return this.state === FighterState.CROUCH || this.state === FighterState.CROUCH_BLOCK
  }

  isBlocking(): boolean {
    return (
      this.state === FighterState.STAND_BLOCK ||
      this.state === FighterState.CROUCH_BLOCK
    )
  }

  isAttacking(): boolean {
    return (
      this.state === FighterState.LIGHT_PUNCH ||
      this.state === FighterState.HEAVY_PUNCH ||
      this.state === FighterState.LIGHT_KICK ||
      this.state === FighterState.HEAVY_KICK ||
      this.state === FighterState.SPECIAL_MOVE ||
      this.state === FighterState.SUPER_MOVE
    )
  }

  isActionable(): boolean {
    return (
      this.state === FighterState.IDLE ||
      this.state === FighterState.WALK_FORWARD ||
      this.state === FighterState.WALK_BACKWARD ||
      this.state === FighterState.CROUCH
    )
  }

  isInAir(): boolean {
    return (
      this.state === FighterState.JUMP ||
      this.state === FighterState.LAUNCH ||
      this.state === FighterState.AIR_HIT
    )
  }

  canBlock(): boolean {
    return (
      this.state === FighterState.IDLE ||
      this.state === FighterState.WALK_BACKWARD ||
      this.state === FighterState.CROUCH ||
      this.state === FighterState.JUMP
    )
  }

  canCancelInto(attackType: AttackType): boolean {
    if (!this.isAttacking() || !this.currentMove) return false
    if (this.hasHit) return false

    const progress = this.moveFrame / this.currentMove.totalFrames
    const chains = this.characterDef.comboChains

    for (const chain of chains) {
      if (chain.to === attackType) {
        if (this.lastAttackType && chain.from.includes(this.lastAttackType)) {
          if (progress >= chain.window[0] && progress <= chain.window[1]) {
            return true
          }
        }
      }
    }
    return false
  }

  startAttack(attackType: AttackType): boolean {
    const moveDef = this.characterDef.moves[attackType]
    if (!moveDef) return false

    if (this.isAttacking() && !this.canCancelInto(attackType)) {
      return false
    }

    if (moveDef.requireMaxEnergy && this.energy < MAX_ENERGY) return false
    if (moveDef.energyCost > 0 && this.energy < moveDef.energyCost) return false

    if (moveDef.energyCost > 0) {
      this.energy -= moveDef.energyCost
    }

    this.currentMove = moveDef
    this.moveFrame = 0
    this.hasHit = false
    this.lastAttackType = attackType

    if (moveDef.attackLevel === 'SUPER') {
      this.state = FighterState.SUPER_MOVE
      this.armor = 3
      this.armorMax = 3
    } else if (moveDef.attackLevel === 'SPECIAL') {
      this.state = FighterState.SPECIAL_MOVE
      this.armor = 1
      this.armorMax = 1
    } else {
      switch (attackType) {
        case AttackType.LIGHT_PUNCH:
          this.state = FighterState.LIGHT_PUNCH
          break
        case AttackType.HEAVY_PUNCH:
          this.state = FighterState.HEAVY_PUNCH
          break
        case AttackType.LIGHT_KICK:
          this.state = FighterState.LIGHT_KICK
          break
        case AttackType.HEAVY_KICK:
          this.state = FighterState.HEAVY_KICK
          break
      }
    }

    this.stateFrame = 0
    return true
  }

  getHitbox(): Hitbox | null {
    if (!this.currentMove || this.hasHit) return null

    const move = this.currentMove
    if (this.moveFrame < move.startupFrames || this.moveFrame >= move.startupFrames + move.activeFrames) {
      return null
    }

    const offsetX = this.facingRight ? move.hitboxOffsetX : -move.hitboxOffsetX - move.hitboxWidth
    const crouchOffset = this.isCrouching() ? (FIGHTER_HEIGHT - CROUCH_HEIGHT) : 0
    const airOffset = this.isInAir() ? 0 : 0

    return {
      x: this.x + offsetX,
      y: this.y + move.hitboxOffsetY + crouchOffset + airOffset,
      width: move.hitboxWidth,
      height: move.hitboxHeight,
      damage: Math.floor(move.damage * this.comboDamageScale),
      hitstun: move.hitstun,
      knockback: move.knockback,
      knockup: move.knockup,
      activeStart: move.startupFrames,
      activeEnd: move.startupFrames + move.activeFrames,
      attackLevel: move.attackLevel,
    }
  }

  getHurtbox(): Hurtbox {
    const crouchOffset = this.isCrouching() ? (FIGHTER_HEIGHT - CROUCH_HEIGHT) : 0
    return {
      x: this.x + 10,
      y: this.y + crouchOffset,
      width: FIGHTER_WIDTH - 20,
      height: this.effectiveHeight - crouchOffset,
    }
  }

  takeHit(hitbox: Hitbox, attackerX: number): boolean {
    const pushLeft = attackerX < this.centerX

    if (this.armor > 0) {
      this.armor--
      const chipDamage = Math.floor(hitbox.damage * 0.5)
      this.health = Math.max(0, this.health - chipDamage)
      this.flashTimer = 4
      return false
    }

    if (this.isBlocking()) {
      const chipDamage = Math.floor(hitbox.damage * BLOCK_DAMAGE_RATIO)
      this.health = Math.max(0, this.health - chipDamage)
      this.hitstunRemaining = BLOCK_HITSTUN
      this.state = this.isCrouching() ? FighterState.CROUCH_BLOCK : FighterState.STAND_BLOCK
      this.velocityX = pushLeft ? -hitbox.knockback * 0.3 : hitbox.knockback * 0.3
      this.stateFrame = 0
      return false
    }

    this.health = Math.max(0, this.health - hitbox.damage)
    this.energy = Math.min(MAX_ENERGY, this.energy + ENERGY_PER_HIT_TAKEN)
    this.flashTimer = 8
    this.armor = 0

    if (this.health <= 0) {
      this.state = FighterState.KNOCK_DOWN
      this.knockdownRemaining = 80
      this.velocityX = pushLeft ? -6 : 6
      this.velocityY = -8
      this.isGrounded = false
      this.stateFrame = 0
      return true
    }

    if (hitbox.knockup < 0 || hitbox.attackLevel === 'SUPER') {
      this.state = FighterState.LAUNCH
      this.knockdownRemaining = hitbox.hitstun + 30
      this.velocityX = pushLeft ? -hitbox.knockback * 0.8 : hitbox.knockback * 0.8
      this.velocityY = hitbox.knockup || LAUNCH_FORCE
      this.isGrounded = false
    } else if (hitbox.hitstun >= 30 || hitbox.attackLevel === 'HEAVY') {
      this.state = FighterState.KNOCK_DOWN
      this.knockdownRemaining = hitbox.hitstun + 15
      this.velocityX = pushLeft ? -hitbox.knockback * 0.6 : hitbox.knockback * 0.6
      this.velocityY = -4
      this.isGrounded = false
    } else {
      this.state = FighterState.HIT_STUN
      this.hitstunRemaining = hitbox.hitstun
      this.velocityX = pushLeft ? -hitbox.knockback : hitbox.knockback
    }

    this.currentMove = null
    this.stateFrame = 0
    return true
  }

  update(opponentCenterX: number) {
    this.stateFrame++

    if (this.facingRight && opponentCenterX < this.centerX) {
      this.facingRight = false
    } else if (!this.facingRight && opponentCenterX > this.centerX) {
      this.facingRight = true
    }

    if (this.flashTimer > 0) this.flashTimer--

    if (this.state === FighterState.LAUNCH || this.state === FighterState.AIR_HIT) {
      this.knockdownRemaining--
      this.velocityY += GRAVITY * AIR_GRAVITY_MULTIPLIER
      this.velocityX *= AIR_DRAG
      this.y += this.velocityY
      this.x += this.velocityX

      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y
        this.velocityY = 0
        this.isGrounded = true
        if (this.knockdownRemaining <= 0) {
          this.state = FighterState.IDLE
          this.stateFrame = 0
          this.velocityX = 0
          this.comboCount = 0
          this.comboDamageScale = 1.0
        } else {
          this.state = FighterState.KNOCK_DOWN
        }
      }
      this.clampPosition()
      return
    }

    if (this.state === FighterState.KNOCK_DOWN) {
      this.knockdownRemaining--
      if (!this.isGrounded) {
        this.velocityY += GRAVITY
        this.y += this.velocityY
        this.velocityX *= 0.95
        this.x += this.velocityX
        if (this.y >= GROUND_Y) {
          this.y = GROUND_Y
          this.velocityY = 0
          this.isGrounded = true
          this.velocityX = 0
        }
      }
      if (this.knockdownRemaining <= 0 && this.isGrounded) {
        if (this.health <= 0) {
          this.state = FighterState.DEFEAT
        } else {
          this.state = FighterState.IDLE
          this.comboCount = 0
          this.comboDamageScale = 1.0
        }
        this.stateFrame = 0
      }
      this.clampPosition()
      return
    }

    if (this.state === FighterState.HIT_STUN) {
      this.hitstunRemaining--
      if (this.hitstunRemaining <= 0) {
        this.state = FighterState.IDLE
        this.stateFrame = 0
        this.comboCount = 0
        this.comboDamageScale = 1.0
        this.velocityX = 0
      }
    }

    if (this.isAttacking() && this.currentMove) {
      this.moveFrame++
      if (this.moveFrame >= this.currentMove.totalFrames) {
        this.state = FighterState.IDLE
        this.currentMove = null
        this.moveFrame = 0
        this.hasHit = false
        this.lastAttackType = null
        this.armor = 0
        this.armorMax = 0
        this.stateFrame = 0
      }
    }

    if (!this.isGrounded && this.state === FighterState.JUMP) {
      this.velocityY += GRAVITY
      this.y += this.velocityY
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y
        this.velocityY = 0
        this.state = FighterState.IDLE
        this.stateFrame = 0
        this.velocityX = 0
        this.isGrounded = true
      }
    }

    if (this.velocityX !== 0 && this.state !== FighterState.JUMP) {
      this.x += this.velocityX
      if (this.state === FighterState.HIT_STUN) {
        this.velocityX *= 0.85
        if (Math.abs(this.velocityX) < 0.5) this.velocityX = 0
      }
    }

    this.clampPosition()
  }

  private clampPosition() {
    this.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT - FIGHTER_WIDTH, this.x))
  }

  handleMovement(forward: boolean, backward: boolean, jump: boolean, crouch: boolean) {
    if (!this.isActionable() && this.state !== FighterState.JUMP) return

    if (crouch && this.isGrounded) {
      this.state = FighterState.CROUCH
      this.velocityX = 0
      return
    }

    if (this.state === FighterState.CROUCH && !crouch) {
      this.state = FighterState.IDLE
    }

    if (jump && this.isGrounded) {
      this.velocityY = JUMP_FORCE
      this.isGrounded = false
      this.state = FighterState.JUMP
      if (forward) this.velocityX = this.facingRight ? MOVE_SPEED : -MOVE_SPEED
      else if (backward) this.velocityX = this.facingRight ? -MOVE_SPEED : MOVE_SPEED
      return
    }

    if (forward && !backward && this.isGrounded) {
      this.state = FighterState.WALK_FORWARD
      this.velocityX = this.facingRight ? MOVE_SPEED : -MOVE_SPEED
    } else if (backward && !forward && this.isGrounded) {
      this.state = FighterState.WALK_BACKWARD
      this.velocityX = this.facingRight ? -MOVE_SPEED : MOVE_SPEED
    } else if (this.isGrounded) {
      if (this.state === FighterState.WALK_FORWARD || this.state === FighterState.WALK_BACKWARD) {
        this.state = FighterState.IDLE
      }
      this.velocityX = 0
    }
  }

  tryBlock(isHoldingBack: boolean, isCrouching: boolean) {
    if (!this.canBlock()) return
    if (!isHoldingBack) return

    if (isCrouching) {
      this.state = FighterState.CROUCH_BLOCK
    } else {
      this.state = FighterState.STAND_BLOCK
    }
  }

  reset(x: number) {
    this.x = x
    this.y = GROUND_Y
    this.velocityX = 0
    this.velocityY = 0
    this.health = this.maxHealth
    this.energy = 0
    this.state = FighterState.IDLE
    this.stateFrame = 0
    this.currentMove = null
    this.moveFrame = 0
    this.hasHit = false
    this.isGrounded = true
    this.hitstunRemaining = 0
    this.knockdownRemaining = 0
    this.flashTimer = 0
    this.comboCount = 0
    this.comboDamageScale = 1.0
    this.lastAttackType = null
    this.armor = 0
    this.armorMax = 0
    this.facingRight = this.side === 'p1'
  }
}
