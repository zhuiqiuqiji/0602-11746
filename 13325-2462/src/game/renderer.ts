import { Fighter } from './fighter'
import { FighterState, CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, FIGHTER_WIDTH, FIGHTER_HEIGHT, CROUCH_HEIGHT } from './constants'
import { EffectsManager } from './effects'

export class Renderer {
  private ctx: CanvasRenderingContext2D
  private width: number = CANVAS_WIDTH
  private height: number = CANVAS_HEIGHT
  private bgGradient: CanvasGradient
  private groundPattern: CanvasPattern | null = null
  private frameCount: number = 0

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
    this.bgGradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
    this.bgGradient.addColorStop(0, '#0a0a1a')
    this.bgGradient.addColorStop(0.4, '#1a0a2e')
    this.bgGradient.addColorStop(0.7, '#2a1040')
    this.bgGradient.addColorStop(1, '#1a0830')
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height)
  }

  drawBackground() {
    const ctx = this.ctx
    ctx.fillStyle = this.bgGradient
    ctx.fillRect(0, 0, this.width, this.height)

    this.drawStars()
    this.drawBuildings()
    this.drawGround()
  }

  private drawStars() {
    const ctx = this.ctx
    ctx.fillStyle = '#FFFFFF'
    const starPositions = [
      [50, 30], [120, 60], [200, 20], [280, 50], [350, 35],
      [420, 70], [500, 25], [580, 55], [650, 40], [720, 65],
      [800, 30], [870, 50], [930, 35], [150, 80], [400, 45],
      [600, 75], [750, 55], [300, 70], [550, 40], [850, 65],
    ]
    for (const [x, y] of starPositions) {
      const twinkle = Math.sin(this.frameCount * 0.05 + x * 0.1) * 0.5 + 0.5
      ctx.globalAlpha = twinkle * 0.8
      ctx.beginPath()
      ctx.arc(x, y, 1.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  private drawBuildings() {
    const ctx = this.ctx
    const groundSurface = GROUND_Y + FIGHTER_HEIGHT

    const buildings = [
      { x: 0, w: 100, h: 180 },
      { x: 90, w: 80, h: 220 },
      { x: 160, w: 120, h: 160 },
      { x: 270, w: 70, h: 250 },
      { x: 330, w: 110, h: 190 },
      { x: 430, w: 90, h: 230 },
      { x: 510, w: 130, h: 170 },
      { x: 630, w: 80, h: 210 },
      { x: 700, w: 100, h: 185 },
      { x: 790, w: 90, h: 240 },
      { x: 870, w: 100, h: 195 },
    ]

    for (const b of buildings) {
      const gradient = ctx.createLinearGradient(b.x, groundSurface - b.h, b.x, groundSurface)
      gradient.addColorStop(0, '#0d0d20')
      gradient.addColorStop(1, '#1a1a35')
      ctx.fillStyle = gradient
      ctx.fillRect(b.x, groundSurface - b.h, b.w, b.h)

      ctx.fillStyle = '#FFD70022'
      const windowSize = 8
      const gap = 15
      for (let wy = groundSurface - b.h + 20; wy < groundSurface - 15; wy += gap) {
        for (let wx = b.x + 8; wx < b.x + b.w - 8; wx += gap) {
          if (Math.sin(wx * 7.3 + wy * 3.7 + this.frameCount * 0.01) > 0.3) {
            ctx.fillRect(wx, wy, windowSize, windowSize)
          }
        }
      }
    }
  }

  private drawGround() {
    const ctx = this.ctx
    const groundSurface = GROUND_Y + FIGHTER_HEIGHT

    const groundGradient = ctx.createLinearGradient(0, groundSurface, 0, CANVAS_HEIGHT)
    groundGradient.addColorStop(0, '#3a2810')
    groundGradient.addColorStop(0.1, '#2a1a08')
    groundGradient.addColorStop(1, '#1a0e04')
    ctx.fillStyle = groundGradient
    ctx.fillRect(0, groundSurface, CANVAS_WIDTH, CANVAS_HEIGHT - groundSurface)

    ctx.strokeStyle = '#5a3a1888'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, groundSurface)
    ctx.lineTo(CANVAS_WIDTH, groundSurface)
    ctx.stroke()

    ctx.fillStyle = '#FFD70015'
    for (let x = 0; x < CANVAS_WIDTH; x += 60) {
      ctx.fillRect(x, groundSurface + 5, 2, 30)
    }
  }

  drawFighter(fighter: Fighter) {
    const ctx = this.ctx
    ctx.save()

    if (fighter.flashTimer > 0 && fighter.flashTimer % 2 === 0) {
      ctx.globalAlpha = 0.5
    }

    const x = fighter.x
    const y = fighter.y
    const facing = fighter.facingRight ? 1 : -1
    const isCrouch = fighter.isCrouching()
    const height = isCrouch ? CROUCH_HEIGHT : FIGHTER_HEIGHT

    ctx.translate(x + FIGHTER_WIDTH / 2, y)
    ctx.scale(facing, 1)

    this.drawFighterBody(ctx, fighter, height, isCrouch)

    ctx.restore()
  }

  private drawFighterBody(ctx: CanvasRenderingContext2D, fighter: Fighter, height: number, isCrouch: boolean) {
    const state = fighter.state

    ctx.fillStyle = fighter.bodyColor
    ctx.strokeStyle = fighter.accentColor
    ctx.lineWidth = 2

    const bodyH = isCrouch ? height * 0.45 : height * 0.4
    const bodyY = height - bodyH
    ctx.fillStyle = fighter.bodyColor
    ctx.fillRect(-15, bodyY, 30, bodyH)
    ctx.strokeRect(-15, bodyY, 30, bodyH)

    const headR = 12
    const headY = bodyY - headR
    ctx.fillStyle = fighter.accentColor
    ctx.beginPath()
    ctx.arc(0, headY, headR, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(4, headY - 2, 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#000000'
    ctx.beginPath()
    ctx.arc(5, headY - 2, 1.2, 0, Math.PI * 2)
    ctx.fill()

    const legY = height
    ctx.fillStyle = fighter.bodyColor
    ctx.strokeStyle = fighter.accentColor

    if (isCrouch || state === FighterState.CROUCH_BLOCK) {
      ctx.fillRect(-12, legY - 20, 10, 20)
      ctx.strokeRect(-12, legY - 20, 10, 20)
      ctx.fillRect(2, legY - 20, 10, 20)
      ctx.strokeRect(2, legY - 20, 10, 20)
    } else if (state === FighterState.WALK_FORWARD || state === FighterState.WALK_BACKWARD) {
      const walkCycle = Math.sin(fighter.stateFrame * 0.3) * 8
      ctx.fillRect(-10, legY - 35 + walkCycle, 8, 35 - Math.abs(walkCycle))
      ctx.strokeRect(-10, legY - 35 + walkCycle, 8, 35 - Math.abs(walkCycle))
      ctx.fillRect(2, legY - 35 - walkCycle, 8, 35 - Math.abs(walkCycle))
      ctx.strokeRect(2, legY - 35 - walkCycle, 8, 35 - Math.abs(walkCycle))
    } else {
      ctx.fillRect(-10, legY - 40, 8, 40)
      ctx.strokeRect(-10, legY - 40, 8, 40)
      ctx.fillRect(2, legY - 40, 8, 40)
      ctx.strokeRect(2, legY - 40, 8, 40)
    }

    const shoulderY = bodyY + 5
    this.drawArms(ctx, fighter, shoulderY, isCrouch)

    if (fighter.isBlocking()) {
      ctx.strokeStyle = '#4488FF88'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.ellipse(0, height / 2, 25, height / 2 - 5, 0, 0, Math.PI * 2)
      ctx.stroke()
    }

    if (state === FighterState.SUPER_MOVE) {
      ctx.strokeStyle = '#FFD70066'
      ctx.lineWidth = 4
      const auraSize = 35 + Math.sin(fighter.moveFrame * 0.5) * 10
      ctx.beginPath()
      ctx.ellipse(0, height / 2, auraSize, height / 2 + 10, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  private drawArms(ctx: CanvasRenderingContext2D, fighter: Fighter, shoulderY: number, isCrouch: boolean) {
    const state = fighter.state
    ctx.fillStyle = fighter.bodyColor
    ctx.strokeStyle = fighter.accentColor
    ctx.lineWidth = 2

    switch (state) {
      case FighterState.LIGHT_PUNCH: {
        const extend = Math.min(1, fighter.moveFrame / 3)
        const armLen = 15 + extend * 30
        ctx.fillRect(10, shoulderY, armLen, 8)
        ctx.strokeRect(10, shoulderY, armLen, 8)
        ctx.fillRect(-10, shoulderY, 15, 8)
        ctx.strokeRect(-10, shoulderY, 15, 8)
        if (extend > 0.5) {
          ctx.fillStyle = '#FFFFFF44'
          ctx.fillRect(10 + armLen - 5, shoulderY - 3, 10, 14)
        }
        break
      }
      case FighterState.HEAVY_PUNCH: {
        const extend = Math.min(1, fighter.moveFrame / 6)
        const armLen = 15 + extend * 35
        ctx.fillRect(10, shoulderY - 3, armLen, 10)
        ctx.strokeRect(10, shoulderY - 3, armLen, 10)
        ctx.fillRect(-10, shoulderY, 15, 8)
        ctx.strokeRect(-10, shoulderY, 15, 8)
        if (extend > 0.5) {
          ctx.fillStyle = '#FF880044'
          ctx.beginPath()
          ctx.arc(10 + armLen, shoulderY + 2, 8, 0, Math.PI * 2)
          ctx.fill()
        }
        break
      }
      case FighterState.LIGHT_KICK: {
        ctx.fillRect(10, shoulderY, 15, 8)
        ctx.strokeRect(10, shoulderY, 15, 8)
        ctx.fillRect(-10, shoulderY, 15, 8)
        ctx.strokeRect(-10, shoulderY, 15, 8)
        const legExtend = Math.min(1, fighter.moveFrame / 4)
        const kickLen = 20 + legExtend * 30
        ctx.fillRect(8, shoulderY + 25, kickLen, 8)
        ctx.strokeRect(8, shoulderY + 25, kickLen, 8)
        break
      }
      case FighterState.HEAVY_KICK: {
        ctx.fillRect(10, shoulderY, 15, 8)
        ctx.strokeRect(10, shoulderY, 15, 8)
        ctx.fillRect(-10, shoulderY, 15, 8)
        ctx.strokeRect(-10, shoulderY, 15, 8)
        const legExtend = Math.min(1, fighter.moveFrame / 7)
        const kickLen = 20 + legExtend * 40
        ctx.fillRect(5, shoulderY + 20, kickLen, 10)
        ctx.strokeRect(5, shoulderY + 20, kickLen, 10)
        if (legExtend > 0.5) {
          ctx.fillStyle = '#FF440044'
          ctx.beginPath()
          ctx.arc(5 + kickLen, shoulderY + 25, 8, 0, Math.PI * 2)
          ctx.fill()
        }
        break
      }
      case FighterState.SPECIAL_MOVE: {
        const progress = fighter.moveFrame / 35
        const armLen = 20 + progress * 40
        ctx.fillStyle = '#FF4444'
        ctx.fillRect(10, shoulderY, armLen, 10)
        ctx.strokeRect(10, shoulderY, armLen, 10)
        ctx.fillRect(-10, shoulderY, 15, 8)
        ctx.strokeRect(-10, shoulderY, 15, 8)
        ctx.fillStyle = '#FF660088'
        ctx.beginPath()
        ctx.arc(10 + armLen, shoulderY + 5, 12 + progress * 8, 0, Math.PI * 2)
        ctx.fill()
        break
      }
      case FighterState.SUPER_MOVE: {
        const progress = fighter.moveFrame / 55
        const armLen = 20 + progress * 50
        ctx.fillStyle = '#FFD700'
        ctx.fillRect(10, shoulderY - 5, armLen, 12)
        ctx.strokeRect(10, shoulderY - 5, armLen, 12)
        ctx.fillRect(-10, shoulderY, 15, 8)
        ctx.strokeRect(-10, shoulderY, 15, 8)
        ctx.fillStyle = '#FFD70088'
        ctx.beginPath()
        ctx.arc(10 + armLen, shoulderY + 1, 15 + progress * 15, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#FFFFFF44'
        ctx.beginPath()
        ctx.arc(10 + armLen, shoulderY + 1, 8 + progress * 10, 0, Math.PI * 2)
        ctx.fill()
        break
      }
      case FighterState.STAND_BLOCK: {
        ctx.fillRect(-5, shoulderY, 20, 8)
        ctx.strokeRect(-5, shoulderY, 20, 8)
        ctx.fillRect(-5, shoulderY + 12, 20, 8)
        ctx.strokeRect(-5, shoulderY + 12, 20, 8)
        break
      }
      case FighterState.CROUCH_BLOCK: {
        ctx.fillRect(-5, shoulderY, 20, 8)
        ctx.strokeRect(-5, shoulderY, 20, 8)
        break
      }
      case FighterState.HIT_STUN: {
        const shake = Math.sin(fighter.stateFrame * 2) * 3
        ctx.fillRect(10 + shake, shoulderY, 15, 8)
        ctx.strokeRect(10 + shake, shoulderY, 15, 8)
        ctx.fillRect(-15 + shake, shoulderY, 12, 8)
        ctx.strokeRect(-15 + shake, shoulderY, 12, 8)
        break
      }
      default: {
        const idle = Math.sin(fighter.stateFrame * 0.08) * 2
        ctx.fillRect(10, shoulderY + idle, 15, 8)
        ctx.strokeRect(10, shoulderY + idle, 15, 8)
        ctx.fillRect(-15, shoulderY + idle, 12, 8)
        ctx.strokeRect(-15, shoulderY + idle, 12, 8)
        break
      }
    }
  }

  drawEffects(effectsManager: EffectsManager) {
    effectsManager.draw(this.ctx)
  }

  drawAnnouncement(text: string, progress: number) {
    const ctx = this.ctx
    ctx.save()

    const alpha = progress < 0.2 ? progress * 5 : progress > 0.8 ? (1 - progress) * 5 : 1
    ctx.globalAlpha = alpha

    const scale = progress < 0.2 ? 0.5 + progress * 2.5 : progress > 0.8 ? 1.5 - (progress - 0.8) * 2.5 : 1
    ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
    ctx.scale(scale, scale)

    ctx.font = 'bold 64px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    ctx.shadowColor = text === 'FIGHT!' ? '#FF4444' : '#FFD700'
    ctx.shadowBlur = 30

    ctx.fillStyle = '#000000'
    ctx.fillText(text, 3, 3)

    ctx.fillStyle = text === 'FIGHT!' ? '#FF4444' : '#FFD700'
    ctx.fillText(text, 0, 0)

    ctx.shadowBlur = 0
    ctx.restore()
  }

  drawKoText(progress: number) {
    const ctx = this.ctx
    ctx.save()

    const scale = progress < 0.3 ? progress * 4 : 1
    ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
    ctx.scale(scale, scale)

    ctx.font = 'bold 96px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    ctx.shadowColor = '#FF0000'
    ctx.shadowBlur = 40

    ctx.fillStyle = '#000000'
    ctx.fillText('KO!', 4, 4)

    ctx.fillStyle = '#FF0000'
    ctx.fillText('KO!', 0, 0)

    ctx.shadowBlur = 0
    ctx.restore()
  }

  drawResultText(winnerName: string, progress: number) {
    const ctx = this.ctx
    ctx.save()

    const alpha = Math.min(1, progress * 2)
    ctx.globalAlpha = alpha

    ctx.fillStyle = '#00000088'
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
    const scale = progress < 0.3 ? progress * 4 : 1
    ctx.scale(scale, scale)

    ctx.font = 'bold 48px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.shadowColor = '#FFD700'
    ctx.shadowBlur = 20

    ctx.fillStyle = '#FFD700'
    ctx.fillText(`${winnerName} WINS!`, 0, -20)

    ctx.font = 'bold 24px sans-serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.shadowBlur = 10
    ctx.fillText('Press ENTER to rematch', 0, 40)

    ctx.shadowBlur = 0
    ctx.restore()
  }

  drawTrainingFrameData(p1: Fighter, p2: Fighter) {
    const ctx = this.ctx
    ctx.save()

    ctx.font = '10px "Press Start 2P", monospace'
    ctx.textAlign = 'left'
    ctx.fillStyle = '#FFFFFF'

    const drawFighterFrameData = (fighter: Fighter, x: number, label: string) => {
      ctx.fillStyle = fighter === p1 ? '#FF6644' : '#6688FF'
      ctx.fillText(label, x, 80)

      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(`State: ${fighter.state}`, x, 100)
      ctx.fillText(`Frame: ${fighter.moveFrame}/${fighter.currentMove?.totalFrames || 0}`, x, 115)
      ctx.fillText(`Vel X: ${fighter.velocityX.toFixed(2)}`, x, 130)
      ctx.fillText(`Vel Y: ${fighter.velocityY.toFixed(2)}`, x, 145)
      ctx.fillText(`Pos: ${Math.floor(fighter.x)}, ${Math.floor(fighter.y)}`, x, 160)
    }

    drawFighterFrameData(p1, 15, 'P1')
    drawFighterFrameData(p2, CANVAS_WIDTH - 150, 'P2')

    ctx.restore()
  }

  drawMoveList(moves: { name: string; input: string; type: string }[]) {
    const ctx = this.ctx
    ctx.save()

    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.fillRect(10, 200, 300, moves.length * 20 + 30)

    ctx.font = '9px "Press Start 2P", monospace'
    ctx.textAlign = 'left'

    ctx.fillStyle = '#FFD700'
    ctx.fillText('MOVE LIST (Press R to reset)', 20, 222)

    moves.forEach((move, i) => {
      const y = 242 + i * 18
      ctx.fillStyle = '#AAAAAA'
      ctx.fillText(move.input, 20, y)
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(move.name, 130, y)
    })

    ctx.restore()
  }

  drawTimeUpText(progress: number) {
    const ctx = this.ctx
    ctx.save()

    const scale = progress < 0.3 ? progress * 4 : 1
    ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
    ctx.scale(scale, scale)

    ctx.font = 'bold 64px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    ctx.shadowColor = '#4488FF'
    ctx.shadowBlur = 30

    ctx.fillStyle = '#4488FF'
    ctx.fillText('TIME UP!', 0, 0)

    ctx.shadowBlur = 0
    ctx.restore()
  }

  updateFrame() {
    this.frameCount++
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx
  }
}
