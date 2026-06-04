import { Fighter } from './fighter'
import { InputManager } from './input'
import { Renderer } from './renderer'
import { EffectsManager } from './effects'
import { checkCollision, resolvePushbox } from './collision'
import { AIController } from './ai'
import type { AIDifficulty } from './ai'
import { CHARACTERS } from './characters'
import {
  FighterState,
  AttackType,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  MAX_ENERGY,
  ROUND_TIME,
  GROUND_Y,
  FIXED_DT,
  MAX_TICKS_PER_FRAME,
} from './constants'
import type { CharacterId, PlayerSide } from './constants'

export type GameMode = 'vs' | 'ai' | 'training'
export type GamePhase = 'select' | 'intro' | 'fight' | 'ko' | 'result' | 'timeup'

export interface GameConfig {
  mode: GameMode
  p1Character: CharacterId
  p2Character: CharacterId
  aiDifficulty?: AIDifficulty
}

export interface GameState {
  phase: GamePhase
  config: GameConfig
  p1: Fighter
  p2: Fighter
  timer: number
  announcementText: string
  announcementProgress: number
  winner: PlayerSide | null
  comboCount: number
  lastComboSide: PlayerSide | null
  frameData?: {
    p1State: FighterState
    p1Frame: number
    p1Move: string
    p2State: FighterState
    p2Frame: number
    p2Move: string
    distance: number
  }
}

export class GameEngine {
  p1: Fighter
  p2: Fighter
  p1CharacterId: CharacterId = 'kyo'
  p2CharacterId: CharacterId = 'iori'
  inputManager: InputManager
  renderer: Renderer
  effectsManager: EffectsManager
  aiController: AIController | null = null
  gameMode: GameMode = 'ai'
  aiDifficulty: AIDifficulty = 'normal'

  phase: GamePhase = 'select'
  timer: number = ROUND_TIME
  timerAccumulator: number = 0
  announcementText: string = ''
  announcementProgress: number = 0
  announcementTimer: number = 0
  winner: PlayerSide | null = null
  comboCount: number = 0
  lastComboSide: PlayerSide | null = null
  running: boolean = false
  animFrameId: number = 0
  lastTimestamp: number = 0
  accumulator: number = 0
  comboDisplayTimer: number = 0
  selectedP1: CharacterId | null = null
  selectedP2: CharacterId | null = null

  onStateChange: ((state: GameState) => void) | null = null

  constructor(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')!
    canvas.width = CANVAS_WIDTH
    canvas.height = CANVAS_HEIGHT

    const p1Char = CHARACTERS['kyo']
    const p2Char = CHARACTERS['iori']
    this.p1 = new Fighter('kyo', 'p1', 200, p1Char)
    this.p2 = new Fighter('iori', 'p2', 700, p2Char)
    this.inputManager = new InputManager()
    this.renderer = new Renderer(ctx)
    this.effectsManager = new EffectsManager()

    this.inputManager.setCharacters(p1Char, p2Char)
    this.inputManager.setCallbacks(
      (type) => this.handleAttack('p1', type),
      (type) => this.handleAttack('p2', type),
    )
  }

  setGameMode(mode: GameMode, difficulty?: AIDifficulty) {
    this.gameMode = mode
    if (difficulty) this.aiDifficulty = difficulty
  }

  selectCharacter(side: PlayerSide, characterId: CharacterId) {
    const charDef = CHARACTERS[characterId]
    if (!charDef) return

    if (side === 'p1') {
      this.p1CharacterId = characterId
      this.selectedP1 = characterId
      this.p1 = new Fighter(characterId, 'p1', 200, charDef)
    } else {
      this.p2CharacterId = characterId
      this.selectedP2 = characterId
      this.p2 = new Fighter(characterId, 'p2', 700, charDef)
    }

    this.inputManager.setCharacters(CHARACTERS[this.p1CharacterId], CHARACTERS[this.p2CharacterId])
  }

  startGame() {
    if (this.gameMode === 'ai') {
      this.aiController = new AIController(
        this.p2,
        this.p1,
        this.aiDifficulty,
        CHARACTERS[this.p2CharacterId],
      )
    } else {
      this.aiController = null
    }

    this.phase = 'intro'
    this.resetRound()
  }

  start() {
    this.inputManager.bind()
    this.running = true
    this.lastTimestamp = performance.now()
    this.accumulator = 0
    this.gameLoop(this.lastTimestamp)
  }

  stop() {
    this.running = false
    this.inputManager.unbind()
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId)
    }
  }

  resetRound() {
    this.p1.reset(200)
    this.p2.reset(700)
    this.timer = ROUND_TIME
    this.timerAccumulator = 0
    this.accumulator = 0
    this.winner = null
    this.comboCount = 0
    this.lastComboSide = null
    this.comboDisplayTimer = 0
    this.effectsManager.clear()

    if (this.aiController) {
      this.aiController.reset()
    }

    this.phase = 'intro'
    this.announcementText = 'ROUND 1'
    this.announcementProgress = 0
    this.announcementTimer = 60

    this.inputManager.clearBuffers()
    this.emitState()
  }

  private gameLoop(timestamp: number) {
    if (!this.running) return

    const delta = timestamp - this.lastTimestamp
    this.lastTimestamp = timestamp

    this.accumulator += Math.min(delta, FIXED_DT * MAX_TICKS_PER_FRAME)

    let ticks = 0
    while (this.accumulator >= FIXED_DT && ticks < MAX_TICKS_PER_FRAME) {
      this.update()
      this.accumulator -= FIXED_DT
      ticks++
    }

    this.render()

    this.animFrameId = requestAnimationFrame((t) => this.gameLoop(t))
  }

  private update() {
    this.renderer.updateFrame()

    switch (this.phase) {
      case 'select':
        this.updateSelect()
        break
      case 'intro':
        this.updateIntro()
        break
      case 'fight':
        this.updateFight()
        break
      case 'ko':
        this.updateKo()
        break
      case 'timeup':
        this.updateTimeup()
        break
      case 'result':
        this.updateResult()
        break
    }

    this.effectsManager.update()
    this.emitState()
  }

  private updateSelect() {
    if (this.inputManager.isKeyPressed('Enter') && this.selectedP1) {
      if (this.gameMode === 'ai') {
        this.selectedP2 = 'iori'
      }
      if (this.selectedP1 && this.selectedP2) {
        this.startGame()
      }
    }

    if (this.inputManager.isKeyPressed('Digit1')) this.selectCharacter('p1', 'kyo')
    if (this.inputManager.isKeyPressed('Digit2')) this.selectCharacter('p1', 'iori')
    if (this.inputManager.isKeyPressed('Digit3')) this.selectCharacter('p1', 'terry')

    if (this.gameMode === 'vs') {
      if (this.inputManager.isKeyPressed('Numpad1')) this.selectCharacter('p2', 'kyo')
      if (this.inputManager.isKeyPressed('Numpad2')) this.selectCharacter('p2', 'iori')
      if (this.inputManager.isKeyPressed('Numpad3')) this.selectCharacter('p2', 'terry')
    }
  }

  private updateIntro() {
    this.announcementTimer--
    this.announcementProgress = 1 - this.announcementTimer / 60

    if (this.announcementTimer === 30 && this.announcementText === 'ROUND 1') {
      this.announcementText = 'FIGHT!'
      this.announcementProgress = 0
    }

    if (this.announcementTimer <= 0) {
      this.phase = 'fight'
    }
  }

  private updateFight() {
    const p1Keys = this.inputManager.getP1Keys()

    if (this.gameMode === 'training') {
      if (this.inputManager.isKeyPressed('KeyR')) {
        this.resetTrainingFighters()
      }
    }

    if (this.aiController && this.gameMode === 'ai') {
      const p1HealthPct = (this.p1.health / this.p1.maxHealth) * 100
      const p2HealthPct = (this.p2.health / this.p2.maxHealth) * 100
      this.aiController.updateAdaptiveLevel(p1HealthPct, p2HealthPct)

      const aiCmd = this.aiController.update()
      this.handleMovement(this.p2, {
        up: aiCmd.jump,
        down: aiCmd.crouch,
        left: aiCmd.backward,
        right: aiCmd.forward,
        lightPunch: aiCmd.attack === AttackType.LIGHT_PUNCH,
        heavyPunch: aiCmd.attack === AttackType.HEAVY_PUNCH,
        lightKick: aiCmd.attack === AttackType.LIGHT_KICK,
        heavyKick: aiCmd.attack === AttackType.HEAVY_KICK,
      }, this.p1.centerX)

      if (aiCmd.attack) {
        this.handleAttack('p2', aiCmd.attack)
      }
    } else {
      const p2Keys = this.inputManager.getP2Keys()
      this.handleMovement(this.p2, p2Keys, this.p1.centerX)
    }

    this.handleMovement(this.p1, p1Keys, this.p2.centerX)

    this.p1.update(this.p2.centerX)
    this.p2.update(this.p1.centerX)

    resolvePushbox(this.p1, this.p2)

    this.checkAttackCollisions()

    if (this.gameMode === 'training') {
      this.p1.health = this.p1.maxHealth
      this.p2.health = this.p2.maxHealth
      this.timer = 99
    } else {
      this.timerAccumulator++
      if (this.timerAccumulator >= 60) {
        this.timerAccumulator = 0
        this.timer--
        if (this.timer <= 0) {
          this.timer = 0
          this.phase = 'timeup'
          this.announcementTimer = 60
          this.announcementProgress = 0
          return
        }
      }

      const p1Ko = this.p1.health <= 0
      const p2Ko = this.p2.health <= 0

      if (p1Ko || p2Ko) {
        this.phase = 'ko'
        this.announcementTimer = 90
        this.announcementProgress = 0
        if (p1Ko) {
          this.effectsManager.addKoEffect(this.p1.centerX, this.p1.centerY)
        }
        if (p2Ko) {
          this.effectsManager.addKoEffect(this.p2.centerX, this.p2.centerY)
        }
      }
    }

    if (this.comboDisplayTimer > 0) {
      this.comboDisplayTimer--
      if (this.comboDisplayTimer <= 0) {
        this.comboCount = 0
        this.lastComboSide = null
      }
    }
  }

  private resetTrainingFighters() {
    this.p1.state = FighterState.IDLE
    this.p1.health = this.p1.maxHealth
    this.p1.energy = MAX_ENERGY
    this.p1.x = 200
    this.p1.y = GROUND_Y
    this.p1.velocityX = 0
    this.p1.velocityY = 0

    this.p2.state = FighterState.IDLE
    this.p2.health = this.p2.maxHealth
    this.p2.energy = MAX_ENERGY
    this.p2.x = 800
    this.p2.y = GROUND_Y
    this.p2.velocityX = 0
    this.p2.velocityY = 0

    this.comboCount = 0
    this.lastComboSide = null
  }

  private updateKo() {
    this.announcementTimer--
    this.announcementProgress = 1 - this.announcementTimer / 90

    this.p1.update(this.p2.centerX)
    this.p2.update(this.p1.centerX)

    if (this.announcementTimer <= 0) {
      this.winner = this.p1.health > 0 ? 'p1' : 'p2'
      this.phase = 'result'
      this.announcementTimer = 120
      this.announcementProgress = 0
    }
  }

  private updateTimeup() {
    this.announcementTimer--
    this.announcementProgress = 1 - this.announcementTimer / 60

    if (this.announcementTimer <= 0) {
      if (this.p1.health > this.p2.health) {
        this.winner = 'p1'
      } else if (this.p2.health > this.p1.health) {
        this.winner = 'p2'
      } else {
        this.winner = 'p1'
      }
      this.phase = 'result'
      this.announcementTimer = 120
      this.announcementProgress = 0
    }
  }

  private updateResult() {
    this.announcementTimer--
    this.announcementProgress = Math.min(1, (120 - this.announcementTimer) / 60)

    if (this.announcementTimer <= 0) {
      if (this.inputManager.isKeyPressed('Enter')) {
        this.phase = 'select'
        this.selectedP1 = null
        this.selectedP2 = null
      }
    }
  }

  private handleMovement(fighter: Fighter, keys: ReturnType<InputManager['getP1Keys']>, opponentCenterX: number) {
    const forward = keys.right
    const backward = keys.left
    const up = keys.up
    const down = keys.down
    const isHoldingBack = backward && !forward

    if (isHoldingBack && !down && fighter.canBlock()) {
      fighter.tryBlock(true, false)
      return
    }
    if (isHoldingBack && down && fighter.canBlock()) {
      fighter.tryBlock(true, true)
      return
    }

    fighter.handleMovement(forward, backward, up, down)
  }

  private handleAttack(side: PlayerSide, attackType: AttackType) {
    if (this.phase !== 'fight') return

    const fighter = side === 'p1' ? this.p1 : this.p2
    fighter.startAttack(attackType)
  }

  private checkAttackCollisions() {
    this.checkSingleCollision(this.p1, this.p2)
    this.checkSingleCollision(this.p2, this.p1)
  }

  private checkSingleCollision(attacker: Fighter, defender: Fighter) {
    const result = checkCollision(attacker, defender)
    if (!result) return

    const contactX = (attacker.centerX + defender.centerX) / 2
    const contactY = (attacker.centerY + defender.centerY) / 2

    if (result.blocked) {
      this.effectsManager.addBlockEffect(contactX, contactY)
    } else {
      if (attacker.state === FighterState.SUPER_MOVE) {
        this.effectsManager.addSuperEffect(contactX, contactY)
      } else if (attacker.state === FighterState.SPECIAL_MOVE) {
        this.effectsManager.addSpecialEffect(contactX, contactY)
      } else {
        this.effectsManager.addHitEffect(contactX, contactY)
      }

      if (this.lastComboSide === attacker.side) {
        this.comboCount++
      } else {
        this.comboCount = 1
        this.lastComboSide = attacker.side
      }
      this.comboDisplayTimer = 30
    }
  }

  private render() {
    this.renderer.clear()

    if (this.phase === 'select') {
      this.renderSelectScreen()
      return
    }

    this.renderer.drawBackground()

    this.renderer.drawFighter(this.p1)
    this.renderer.drawFighter(this.p2)

    this.renderer.drawEffects(this.effectsManager)

    if (this.comboCount >= 2 && this.comboDisplayTimer > 0 && this.lastComboSide) {
      this.drawComboCounter()
    }

    if (this.gameMode === 'training') {
      this.drawFrameData()
    }

    if (this.phase === 'intro') {
      this.renderer.drawAnnouncement(this.announcementText, this.announcementProgress)
    }

    if (this.phase === 'ko') {
      this.renderer.drawKoText(this.announcementProgress)
    }

    if (this.phase === 'timeup') {
      this.renderer.drawTimeUpText(this.announcementProgress)
    }

    if (this.phase === 'result' && this.winner) {
      const winnerName = this.winner === 'p1' ? this.p1.name : this.p2.name
      this.renderer.drawResultText(winnerName, this.announcementProgress)
    }
  }

  private renderSelectScreen() {
    const ctx = this.renderer.getContext()

    ctx.fillStyle = '#0a0a1a'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    const gradient = ctx.createLinearGradient(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
    gradient.addColorStop(0, '#1a0a2e')
    gradient.addColorStop(0.5, '#2a1040')
    gradient.addColorStop(1, '#0a0a1a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    ctx.font = 'bold 40px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = '#FFD700'
    ctx.shadowBlur = 20
    ctx.fillStyle = '#FFD700'
    ctx.fillText('SELECT YOUR FIGHTER', CANVAS_WIDTH / 2, 60)
    ctx.shadowBlur = 0

    const characterIds: CharacterId[] = ['kyo', 'iori', 'terry']
    const cardWidth = 220
    const cardHeight = 280
    const spacing = 40
    const startX = (CANVAS_WIDTH - (cardWidth * 3 + spacing * 2)) / 2
    const startY = 120

    characterIds.forEach((charId, idx) => {
      const char = CHARACTERS[charId]
      const x = startX + idx * (cardWidth + spacing)
      const y = startY

      const isP1Selected = this.selectedP1 === charId
      const isP2Selected = this.gameMode === 'vs' && this.selectedP2 === charId

      ctx.fillStyle = isP1Selected || isP2Selected ? char.accentColor + '44' : '#1a1a2e'
      ctx.strokeStyle = isP1Selected ? '#FF6644' : isP2Selected ? '#6644FF' : '#3a3a5e'
      ctx.lineWidth = isP1Selected || isP2Selected ? 3 : 1
      ctx.fillRect(x, y, cardWidth, cardHeight)
      ctx.strokeRect(x, y, cardWidth, cardHeight)

      ctx.fillStyle = char.bodyColor
      ctx.fillRect(x + cardWidth / 2 - 35, y + 30, 70, 120)

      ctx.fillStyle = char.accentColor
      ctx.beginPath()
      ctx.arc(x + cardWidth / 2, y + 55, 22, 0, Math.PI * 2)
      ctx.fill()

      ctx.font = 'bold 18px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(char.name, x + cardWidth / 2, y + 180)

      ctx.font = '12px sans-serif'
      ctx.fillStyle = '#AAAAAA'
      ctx.fillText(`HP: ${char.maxHealth}`, x + cardWidth / 2, y + 205)
      ctx.fillText(`Speed: ${char.speed.toFixed(1)}`, x + cardWidth / 2, y + 225)

      ctx.font = 'bold 14px sans-serif'
      ctx.fillStyle = '#FF6644'
      ctx.fillText(`P1: Press ${idx + 1}`, x + cardWidth / 2, y + 255)
      if (this.gameMode === 'vs') {
        ctx.fillStyle = '#6644FF'
        ctx.fillText(`P2: Numpad ${idx + 1}`, x + cardWidth / 2, y + 275)
      }
    })

    ctx.font = '20px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#888888'
    const modeText = this.gameMode === 'ai' ? 'VS AI MODE' : 'VS HUMAN MODE'
    ctx.fillText(modeText, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60)

    if (this.selectedP1) {
      ctx.font = 'bold 24px sans-serif'
      ctx.fillStyle = '#FFD700'
      ctx.fillText('PRESS ENTER TO START', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 25)
    }
  }

  private drawComboCounter() {
    const ctx = this.renderer.getContext()
    const side = this.lastComboSide!
    const x = side === 'p1' ? 150 : CANVAS_WIDTH - 150
    const y = 180

    ctx.save()
    ctx.font = 'bold 32px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = '#FFD700'
    ctx.shadowBlur = 15
    ctx.fillStyle = '#FFD700'
    ctx.fillText(`${this.comboCount} COMBO!`, x, y)
    ctx.shadowBlur = 0
    ctx.restore()
  }

  private drawFrameData() {
    this.renderer.drawTrainingFrameData(this.p1, this.p2)

    const moveList = [
      { name: 'Light Punch', input: 'J', type: 'LIGHT' },
      { name: 'Heavy Punch', input: 'K', type: 'HEAVY' },
      { name: 'Light Kick', input: 'U', type: 'LIGHT' },
      { name: 'Heavy Kick', input: 'I', type: 'HEAVY' },
      { name: 'Special 1', input: 'QCF + P', type: 'SPECIAL' },
      { name: 'Special 2', input: 'QCB + P', type: 'SPECIAL' },
      { name: 'Super', input: 'QCF x2 + P', type: 'SUPER' },
    ]

    this.renderer.drawMoveList(moveList)
  }

  private emitState() {
    if (this.onStateChange) {
      this.onStateChange({
        phase: this.phase,
        config: {
          mode: this.gameMode,
          p1Character: this.p1CharacterId,
          p2Character: this.p2CharacterId,
          aiDifficulty: this.aiDifficulty,
        },
        p1: this.p1,
        p2: this.p2,
        timer: this.timer,
        announcementText: this.announcementText,
        announcementProgress: this.announcementProgress,
        winner: this.winner,
        comboCount: this.comboCount,
        lastComboSide: this.lastComboSide,
      })
    }
  }
}
