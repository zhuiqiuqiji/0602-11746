export interface Effect {
  x: number
  y: number
  type: 'hit' | 'block' | 'special' | 'super' | 'ko'
  frame: number
  maxFrames: number
  scale: number
  color: string
}

export class EffectsManager {
  effects: Effect[] = []

  addHitEffect(x: number, y: number) {
    this.effects.push({
      x,
      y,
      type: 'hit',
      frame: 0,
      maxFrames: 12,
      scale: 1.0,
      color: '#FFD700',
    })
  }

  addBlockEffect(x: number, y: number) {
    this.effects.push({
      x,
      y,
      type: 'block',
      frame: 0,
      maxFrames: 10,
      scale: 0.8,
      color: '#4488FF',
    })
  }

  addSpecialEffect(x: number, y: number) {
    this.effects.push({
      x,
      y,
      type: 'special',
      frame: 0,
      maxFrames: 20,
      scale: 1.5,
      color: '#FF4444',
    })
  }

  addSuperEffect(x: number, y: number) {
    this.effects.push({
      x,
      y,
      type: 'super',
      frame: 0,
      maxFrames: 30,
      scale: 2.0,
      color: '#FFD700',
    })
  }

  addKoEffect(x: number, y: number) {
    this.effects.push({
      x,
      y,
      type: 'ko',
      frame: 0,
      maxFrames: 40,
      scale: 3.0,
      color: '#FF0000',
    })
  }

  update() {
    for (const effect of this.effects) {
      effect.frame++
    }
    this.effects = this.effects.filter(e => e.frame < e.maxFrames)
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const effect of this.effects) {
      const progress = effect.frame / effect.maxFrames
      const alpha = 1.0 - progress

      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(effect.x, effect.y)

      switch (effect.type) {
        case 'hit':
          this.drawHitSpark(ctx, effect.scale, progress)
          break
        case 'block':
          this.drawBlockSpark(ctx, effect.scale, progress)
          break
        case 'special':
          this.drawSpecialEffect(ctx, effect.scale, progress, effect.color)
          break
        case 'super':
          this.drawSuperEffect(ctx, effect.scale, progress)
          break
        case 'ko':
          this.drawKoEffect(ctx, effect.scale, progress)
          break
      }

      ctx.restore()
    }
  }

  private drawHitSpark(ctx: CanvasRenderingContext2D, scale: number, progress: number) {
    const size = (1 + progress * 2) * scale * 15
    const rays = 6

    ctx.strokeStyle = '#FFD700'
    ctx.lineWidth = 3 * scale
    ctx.beginPath()
    for (let i = 0; i < rays; i++) {
      const angle = (Math.PI * 2 * i) / rays + progress * Math.PI
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size)
    }
    ctx.stroke()

    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(0, 0, 5 * scale * (1 - progress), 0, Math.PI * 2)
    ctx.fill()
  }

  private drawBlockSpark(ctx: CanvasRenderingContext2D, scale: number, progress: number) {
    const size = (1 + progress) * scale * 12
    ctx.strokeStyle = '#4488FF'
    ctx.lineWidth = 2 * scale
    ctx.beginPath()
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI * 2 * i) / 4
      const x1 = Math.cos(angle) * size * 0.5
      const y1 = Math.sin(angle) * size * 0.5
      ctx.moveTo(x1, y1)
      ctx.lineTo(-x1, -y1)
    }
    ctx.stroke()
  }

  private drawSpecialEffect(ctx: CanvasRenderingContext2D, scale: number, progress: number, color: string) {
    const size = (0.5 + progress * 3) * scale * 15

    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
    gradient.addColorStop(0, color)
    gradient.addColorStop(0.5, color + '88')
    gradient.addColorStop(1, 'transparent')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 2 * scale
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + progress * Math.PI * 2
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(angle) * size * 0.8, Math.sin(angle) * size * 0.8)
    }
    ctx.stroke()
  }

  private drawSuperEffect(ctx: CanvasRenderingContext2D, scale: number, progress: number) {
    const size = (1 + progress * 2) * scale * 20

    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
    gradient.addColorStop(0, '#FFD700')
    gradient.addColorStop(0.3, '#FF8800')
    gradient.addColorStop(0.7, '#FF440044')
    gradient.addColorStop(1, 'transparent')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 3 * scale
    ctx.beginPath()
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + progress * Math.PI * 4
      const len = size * (0.6 + Math.sin(progress * Math.PI * 4 + i) * 0.3)
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len)
    }
    ctx.stroke()
  }

  private drawKoEffect(ctx: CanvasRenderingContext2D, scale: number, progress: number) {
    const size = (1 + progress * 3) * scale * 25

    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size)
    gradient.addColorStop(0, '#FF000088')
    gradient.addColorStop(0.5, '#FF440044')
    gradient.addColorStop(1, 'transparent')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, Math.PI * 2)
    ctx.fill()

    if (progress < 0.5) {
      ctx.fillStyle = '#FFFFFF'
      ctx.font = `bold ${72 * scale}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.shadowColor = '#FF0000'
      ctx.shadowBlur = 20
      ctx.fillText('KO!', 0, 0)
      ctx.shadowBlur = 0
    }
  }

  clear() {
    this.effects = []
  }
}
