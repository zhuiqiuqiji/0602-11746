<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useGameState } from '../composables/useGameState'
import { useWind } from '../composables/useWind'
import { usePhysics } from '../composables/usePhysics'
import { useShooting } from '../composables/useShooting'
import { getWindDescription } from '../utils/math'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const { config, state, averageScore, currentRoundShots, remainingArrowsInRound,
  startGame, addShot, nextRound, resetGame, setDrawStart, setDrawCurrent,
  releaseDraw, updateDrawStrength, updateAimAngle } = useGameState()
const { wind, generateWind, updateWind, getWindAcceleration, resetWind } = useWind()
const physics = usePhysics(config)
const shooting = useShooting(config)

let animationId: number | null = null
let lastTime = 0
let canvasWidth = 0
let canvasHeight = 0
let scale = 1
let grassPositions: { x: number; y: number }[] = []

const windDescription = computed(() => getWindDescription(wind.strength, wind.direction))

const generateGrassPositions = () => {
  grassPositions = []
  for (let i = 0; i < 50; i++) {
    grassPositions.push({
      x: Math.random(),
      y: Math.random()
    })
  }
}

const initCanvas = () => {
  if (!canvasRef.value || !containerRef.value) return

  const rect = containerRef.value.getBoundingClientRect()
  canvasWidth = rect.width
  canvasHeight = rect.height

  canvasRef.value.width = canvasWidth
  canvasRef.value.height = canvasHeight

  scale = Math.min(canvasWidth / 1200, canvasHeight / 800)

  config.BOW_POSITION_X = canvasWidth * 0.15
  config.BOW_POSITION_Y = canvasHeight * 0.55
  config.TARGET_CENTER_X = canvasWidth * 0.82
  config.TARGET_CENTER_Y = canvasHeight * 0.45

  generateGrassPositions()
}

const drawBackground = (ctx: CanvasRenderingContext2D) => {
  const skyGradient = ctx.createRadialGradient(
    canvasWidth * 0.3, canvasHeight * 0.2, 0,
    canvasWidth * 0.3, canvasHeight * 0.2, canvasHeight
  )
  skyGradient.addColorStop(0, '#87CEEB')
  skyGradient.addColorStop(0.5, '#B0E0E6')
  skyGradient.addColorStop(1, '#E0F6FF')
  ctx.fillStyle = skyGradient
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
  drawCloud(ctx, canvasWidth * 0.2, canvasHeight * 0.15, 60 * scale)
  drawCloud(ctx, canvasWidth * 0.5, canvasHeight * 0.1, 80 * scale)
  drawCloud(ctx, canvasWidth * 0.75, canvasHeight * 0.18, 50 * scale)

  ctx.fillStyle = '#8B7355'
  ctx.beginPath()
  ctx.moveTo(0, canvasHeight * 0.65)
  ctx.quadraticCurveTo(canvasWidth * 0.2, canvasHeight * 0.45, canvasWidth * 0.35, canvasHeight * 0.55)
  ctx.quadraticCurveTo(canvasWidth * 0.5, canvasHeight * 0.65, canvasWidth * 0.65, canvasHeight * 0.5)
  ctx.quadraticCurveTo(canvasWidth * 0.8, canvasHeight * 0.4, canvasWidth, canvasHeight * 0.6)
  ctx.lineTo(canvasWidth, canvasHeight)
  ctx.lineTo(0, canvasHeight)
  ctx.closePath()
  ctx.fill()

  const grassGradient = ctx.createLinearGradient(0, canvasHeight * 0.65, 0, canvasHeight)
  grassGradient.addColorStop(0, '#228B22')
  grassGradient.addColorStop(0.5, '#32CD32')
  grassGradient.addColorStop(1, '#006400')
  ctx.fillStyle = grassGradient
  ctx.fillRect(0, canvasHeight * 0.65, canvasWidth, canvasHeight * 0.35)

  ctx.fillStyle = 'rgba(0, 100, 0, 0.3)'
  grassPositions.forEach(pos => {
    const x = pos.x * canvasWidth
    const y = canvasHeight * 0.7 + pos.y * canvasHeight * 0.25
    ctx.fillRect(x, y, 2 * scale, 10 * scale)
  })
}

const drawCloud = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
  ctx.beginPath()
  ctx.arc(x, y, size * 0.5, 0, Math.PI * 2)
  ctx.arc(x + size * 0.4, y - size * 0.1, size * 0.4, 0, Math.PI * 2)
  ctx.arc(x + size * 0.8, y, size * 0.45, 0, Math.PI * 2)
  ctx.arc(x + size * 0.4, y + size * 0.2, size * 0.35, 0, Math.PI * 2)
  ctx.fill()
}

const drawTarget = (ctx: CanvasRenderingContext2D) => {
  const cx = config.TARGET_CENTER_X
  const cy = config.TARGET_CENTER_Y
  const r = config.TARGET_RADIUS

  ctx.fillStyle = '#DEB887'
  ctx.fillRect(cx - r - 10, cy - r - 10, r * 2 + 20, r * 2 + 20)

  const colors = ['#FFFFFF', '#000000', '#0000FF', '#FF0000', '#FFD700']
  for (let i = 0; i < 10; i++) {
    const ringRadius = r - i * config.RING_WIDTH
    const colorIndex = Math.floor(i / 2)
    ctx.beginPath()
    ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2)
    ctx.fillStyle = colors[colorIndex % colors.length]
    ctx.fill()
  }

  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.strokeStyle = '#333'
  ctx.lineWidth = 3
  ctx.stroke()

  for (let i = 1; i <= 10; i++) {
    const ringRadius = r - i * config.RING_WIDTH + config.RING_WIDTH / 2
    ctx.fillStyle = i <= 2 ? '#FFFFFF' : '#000000'
    ctx.font = `bold ${14 * scale}px Orbitron, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(11 - i), cx + ringRadius * 0.7, cy - ringRadius * 0.7)
  }

  const standWidth = 20 * scale
  const standHeight = 80 * scale
  ctx.fillStyle = '#654321'
  ctx.fillRect(cx - standWidth / 2, cy + r, standWidth, standHeight)
  ctx.fillRect(cx - standWidth * 1.5, cy + r + standHeight - 10, standWidth * 3, 10)

  const stuckArrows = shooting.getStuckArrows()
  stuckArrows.forEach(arrow => {
    drawArrowOnTarget(ctx, arrow.x, arrow.y, arrow.angle)
  })
}

const drawArrowOnTarget = (ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) => {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)

  ctx.fillStyle = '#8B4513'
  ctx.fillRect(-30 * scale, -2 * scale, 30 * scale, 4 * scale)

  ctx.fillStyle = '#C0C0C0'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(-8 * scale, -5 * scale)
  ctx.lineTo(-8 * scale, 5 * scale)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#FF6347'
  ctx.beginPath()
  ctx.moveTo(-30 * scale, 0)
  ctx.lineTo(-38 * scale, -6 * scale)
  ctx.lineTo(-35 * scale, 0)
  ctx.lineTo(-38 * scale, 6 * scale)
  ctx.closePath()
  ctx.fill()

  ctx.restore()
}

const drawBow = (ctx: CanvasRenderingContext2D) => {
  const bx = config.BOW_POSITION_X
  const by = config.BOW_POSITION_Y
  const recoil = shooting.bowRecoil.value
  const drawStrength = state.isDrawing ? state.drawStrength : 0
  const aimAngle = state.isDrawing ? state.aimAngle : -Math.PI / 6

  ctx.save()
  ctx.translate(bx - recoil * 30 * scale, by)
  ctx.rotate(aimAngle)

  const bowLength = 180 * scale
  const curveAmount = (1 - drawStrength * 0.3) * 50 * scale

  ctx.strokeStyle = '#8B4513'
  ctx.lineWidth = 12 * scale
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, -bowLength / 2)
  ctx.quadraticCurveTo(curveAmount, 0, 0, bowLength / 2)
  ctx.stroke()

  ctx.strokeStyle = '#D2691E'
  ctx.lineWidth = 8 * scale
  ctx.beginPath()
  ctx.moveTo(0, -bowLength / 2)
  ctx.quadraticCurveTo(curveAmount * 0.8, 0, 0, bowLength / 2)
  ctx.stroke()

  const stringPull = drawStrength * 80 * scale
  ctx.strokeStyle = '#F5F5DC'
  ctx.lineWidth = 2 * scale
  ctx.beginPath()
  ctx.moveTo(0, -bowLength / 2 + 10 * scale)
  ctx.lineTo(-stringPull, 0)
  ctx.lineTo(0, bowLength / 2 - 10 * scale)
  ctx.stroke()

  if (state.isDrawing) {
    const arrowLength = 100 * scale
    ctx.save()
    ctx.translate(-stringPull, 0)

    ctx.fillStyle = '#8B4513'
    ctx.fillRect(0, -2 * scale, arrowLength, 4 * scale)

    ctx.fillStyle = '#C0C0C0'
    ctx.beginPath()
    ctx.moveTo(arrowLength, 0)
    ctx.lineTo(arrowLength - 10 * scale, -5 * scale)
    ctx.lineTo(arrowLength - 10 * scale, 5 * scale)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#FF6347'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-8 * scale, -6 * scale)
    ctx.lineTo(-5 * scale, 0)
    ctx.lineTo(-8 * scale, 6 * scale)
    ctx.closePath()
    ctx.fill()

    ctx.restore()
  }

  ctx.restore()
}

const drawArrows = (ctx: CanvasRenderingContext2D) => {
  shooting.arrows.value.forEach(arrow => {
    if (!arrow.active) return

    if (arrow.trail.length > 1) {
      ctx.strokeStyle = 'rgba(255, 200, 100, 0.5)'
      ctx.lineWidth = 3 * scale
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(arrow.trail[0].x, arrow.trail[0].y)
      for (let i = 1; i < arrow.trail.length; i++) {
        ctx.globalAlpha = i / arrow.trail.length * 0.5
        ctx.lineTo(arrow.trail[i].x, arrow.trail[i].y)
      }
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    ctx.save()
    ctx.translate(arrow.x, arrow.y)
    ctx.rotate(arrow.angle)

    const arrowLength = 60 * scale
    ctx.fillStyle = '#8B4513'
    ctx.fillRect(-arrowLength / 2, -2 * scale, arrowLength, 4 * scale)

    ctx.fillStyle = '#C0C0C0'
    ctx.beginPath()
    ctx.moveTo(arrowLength / 2, 0)
    ctx.lineTo(arrowLength / 2 - 10 * scale, -5 * scale)
    ctx.lineTo(arrowLength / 2 - 10 * scale, 5 * scale)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#FF6347'
    ctx.beginPath()
    ctx.moveTo(-arrowLength / 2, 0)
    ctx.lineTo(-arrowLength / 2 - 8 * scale, -6 * scale)
    ctx.lineTo(-arrowLength / 2 - 5 * scale, 0)
    ctx.lineTo(-arrowLength / 2 - 8 * scale, 6 * scale)
    ctx.closePath()
    ctx.fill()

    ctx.restore()
  })
}

const drawParticles = (ctx: CanvasRenderingContext2D) => {
  shooting.particles.value.forEach(p => {
    ctx.globalAlpha = p.life / p.maxLife
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.globalAlpha = 1
}

const drawHitMarkers = (ctx: CanvasRenderingContext2D) => {
  shooting.targetHits.value.forEach(hit => {
    const alpha = Math.min(1, hit.displayTime)
    const scaleUp = 1 + (2 - hit.displayTime) * 0.3

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(hit.x, hit.y)
    ctx.scale(scaleUp, scaleUp)

    const color = hit.score >= 10 ? '#FFD700' :
                  hit.score >= 8 ? '#FF6347' :
                  hit.score >= 5 ? '#87CEEB' : '#A9A9A9'

    ctx.strokeStyle = color
    ctx.lineWidth = 3 * scale
    ctx.beginPath()
    ctx.arc(0, 0, 25 * scale, 0, Math.PI * 2)
    ctx.stroke()

    ctx.fillStyle = color
    ctx.font = `bold ${24 * scale}px Orbitron, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${hit.score}`, 0, 0)

    ctx.fillStyle = '#FFFFFF'
    ctx.font = `${14 * scale}px sans-serif`
    ctx.fillText('环', 0, 30 * scale)

    ctx.restore()
  })
}

const drawCrosshair = (ctx: CanvasRenderingContext2D) => {
  if (!state.isDrawing) return

  const aimAngle = state.aimAngle
  const strength = state.drawStrength
  const speed = config.MIN_ARROW_SPEED + (config.MAX_ARROW_SPEED - config.MIN_ARROW_SPEED) * strength
  const timeToTarget = (config.TARGET_CENTER_X - config.BOW_POSITION_X) / (Math.cos(aimAngle) * speed)
  const predictedY = config.BOW_POSITION_Y + Math.sin(aimAngle) * speed * timeToTarget + 0.5 * config.GRAVITY * timeToTarget * timeToTarget

  const windEffect = wind.strength * wind.direction * config.WIND_BASE_STRENGTH * timeToTarget * timeToTarget * 0.5
  const predictedX = config.TARGET_CENTER_X + windEffect

  ctx.strokeStyle = 'rgba(255, 100, 100, 0.6)'
  ctx.lineWidth = 2 * scale
  ctx.setLineDash([5 * scale, 5 * scale])
  ctx.beginPath()
  ctx.moveTo(config.BOW_POSITION_X, config.BOW_POSITION_Y)
  ctx.lineTo(predictedX, predictedY)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = 'rgba(255, 50, 50, 0.8)'
  ctx.lineWidth = 2 * scale
  ctx.beginPath()
  ctx.arc(predictedX, predictedY, 15 * scale, 0, Math.PI * 2)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(predictedX - 20 * scale, predictedY)
  ctx.lineTo(predictedX + 20 * scale, predictedY)
  ctx.moveTo(predictedX, predictedY - 20 * scale)
  ctx.lineTo(predictedX, predictedY + 20 * scale)
  ctx.stroke()
}

const drawStrengthBar = (ctx: CanvasRenderingContext2D) => {
  if (!state.isDrawing) return

  const barWidth = 20 * scale
  const barHeight = 200 * scale
  const barX = config.BOW_POSITION_X - 80 * scale
  const barY = config.BOW_POSITION_Y - barHeight / 2

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
  ctx.fillRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4)

  const strength = state.drawStrength
  const fillHeight = barHeight * strength

  const gradient = ctx.createLinearGradient(barX, barY + barHeight, barX, barY)
  gradient.addColorStop(0, '#22c55e')
  gradient.addColorStop(0.5, '#eab308')
  gradient.addColorStop(1, '#ef4444')

  ctx.fillStyle = gradient
  ctx.fillRect(barX, barY + barHeight - fillHeight, barWidth, fillHeight)

  ctx.strokeStyle = '#FFFFFF'
  ctx.lineWidth = 2
  ctx.strokeRect(barX, barY, barWidth, barHeight)

  ctx.fillStyle = '#FFFFFF'
  ctx.font = `bold ${14 * scale}px sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(`${Math.round(strength * 100)}%`, barX + barWidth / 2, barY - 10 * scale)
}

const drawTrajectoryPreview = (ctx: CanvasRenderingContext2D) => {
  if (!state.isDrawing) return

  const strength = state.drawStrength
  const aimAngle = state.aimAngle
  const speed = config.MIN_ARROW_SPEED + (config.MAX_ARROW_SPEED - config.MIN_ARROW_SPEED) * strength

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
  ctx.lineWidth = 1 * scale
  ctx.setLineDash([3 * scale, 3 * scale])
  ctx.beginPath()

  let x = config.BOW_POSITION_X
  let y = config.BOW_POSITION_Y
  let vx = Math.cos(aimAngle) * speed
  let vy = Math.sin(aimAngle) * speed
  const dt = 0.02
  const windAccel = getWindAcceleration(config.WIND_BASE_STRENGTH)

  ctx.moveTo(x, y)
  for (let i = 0; i < 100; i++) {
    vx += windAccel * dt
    vy += config.GRAVITY * dt
    x += vx * dt
    y += vy * dt
    ctx.lineTo(x, y)
    if (x > config.TARGET_CENTER_X + 100 || y > canvasHeight) break
  }
  ctx.stroke()
  ctx.setLineDash([])
}

const update = (dt: number) => {
  if (state.phase !== 'playing') return

  updateWind(dt)

  const windAcceleration = getWindAcceleration(config.WIND_BASE_STRENGTH)

  for (let i = shooting.arrows.value.length - 1; i >= 0; i--) {
    const arrow = shooting.arrows.value[i]
    if (!arrow.active) continue

    physics.updateArrow(arrow, windAcceleration, dt)

    const collision = physics.checkTargetCollision(
      arrow,
      config.TARGET_CENTER_X,
      config.TARGET_CENTER_Y,
      config.TARGET_RADIUS
    )

    if (collision.hit) {
      arrow.active = false
      const score = physics.calculateScore(collision.distanceToCenter, config.RING_WIDTH)
      shooting.addTargetHit(collision.hitX, collision.hitY, score, collision.distanceToCenter)
      addShot({
        score,
        distance: collision.distanceToCenter,
        hitX: collision.hitX,
        hitY: collision.hitY
      })
      shooting.removeArrow(arrow.id)
      continue
    }

    if (physics.checkOutOfBounds(arrow, canvasWidth, canvasHeight)) {
      arrow.active = false
      addShot({
        score: 0,
        distance: collision.distanceToCenter,
        hitX: arrow.x,
        hitY: arrow.y
      })
      shooting.removeArrow(arrow.id)
    }
  }

  shooting.updateParticles(dt)
  shooting.updateTargetHits(dt)
  shooting.updateBowRecoil(dt)
}

const render = () => {
  if (!canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')
  if (!ctx) return

  ctx.clearRect(0, 0, canvasWidth, canvasHeight)

  drawBackground(ctx)
  drawTarget(ctx)
  drawArrows(ctx)
  drawParticles(ctx)
  drawBow(ctx)
  drawCrosshair(ctx)
  drawStrengthBar(ctx)
  drawTrajectoryPreview(ctx)
  drawHitMarkers(ctx)
}

const gameLoop = (timestamp: number) => {
  if (!lastTime) lastTime = timestamp
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1)
  lastTime = timestamp

  update(dt)
  render()

  animationId = requestAnimationFrame(gameLoop)
}

const handleMouseDown = (e: MouseEvent) => {
  if (state.phase !== 'playing') return
  if (shooting.arrows.value.length > 0) return
  if (remainingArrowsInRound.value <= 0) return

  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return

  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  setDrawStart(x, y)
}

const handleMouseMove = (e: MouseEvent) => {
  if (!state.isDrawing) return

  const rect = canvasRef.value?.getBoundingClientRect()
  if (!rect) return

  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  setDrawCurrent(x, y)

  const strength = shooting.calculateDrawStrength(
    state.drawStartX, state.drawStartY,
    state.drawCurrentX, state.drawCurrentY
  )
  const aimAngle = shooting.calculateAimAngle(
    config.BOW_POSITION_X, config.BOW_POSITION_Y,
    state.drawCurrentX, state.drawCurrentY
  )
  updateDrawStrength(strength)
  updateAimAngle(aimAngle)
}

const handleMouseUp = () => {
  if (!state.isDrawing) return

  const strength = releaseDraw()
  if (strength >= 0.1) {
    shooting.shoot(strength, state.aimAngle, config.BOW_POSITION_X, config.BOW_POSITION_Y)
  }
}

const handleMouseLeave = () => {
  if (state.isDrawing) {
    releaseDraw()
  }
}

const handleStartGame = () => {
  startGame()
  generateWind()
  shooting.clearAll()
}

const handleNextRound = () => {
  nextRound()
  generateWind()
  shooting.clearAll()
}

const handleResetGame = () => {
  resetGame()
  shooting.clearAll()
}

watch(() => state.phase, (newPhase) => {
  if (newPhase === 'roundEnd') {
    setTimeout(() => {
      if (state.phase === 'roundEnd') {
        handleNextRound()
      }
    }, 2000)
  }
})

onMounted(() => {
  initCanvas()
  window.addEventListener('resize', initCanvas)
  animationId = requestAnimationFrame(gameLoop)
})

onUnmounted(() => {
  window.removeEventListener('resize', initCanvas)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
})
</script>

<template>
  <div class="relative w-full h-full overflow-hidden select-none" ref="containerRef">
    <canvas
      ref="canvasRef"
      class="block cursor-crosshair"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @mouseleave="handleMouseLeave"
    />

    <div class="absolute top-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg px-4 py-3 text-white">
      <div class="flex items-center gap-2">
        <span class="text-2xl">💨</span>
        <div>
          <div class="text-sm opacity-80">风力</div>
          <div class="font-bold text-lg" :class="{
            'text-green-400': wind.strength < 2,
            'text-yellow-400': wind.strength >= 2 && wind.strength < 4,
            'text-red-400': wind.strength >= 4
          }">
            <span v-if="wind.direction < 0" class="mr-1">←</span>
            <span v-else class="mr-1">→</span>
            {{ windDescription }}
          </div>
        </div>
      </div>
    </div>

    <div class="absolute top-4 right-4 bg-black/60 backdrop-blur-sm rounded-lg px-4 py-3 text-white">
      <div class="text-sm opacity-80">第 {{ state.currentRound }} 轮 / {{ config.TOTAL_ROUNDS }} 轮</div>
      <div class="text-sm opacity-80">第 {{ currentRoundShots.length + 1 }} 箭 / {{ config.ARROWS_PER_ROUND }} 箭</div>
    </div>

    <div class="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-md rounded-xl px-8 py-4 flex items-center gap-8 text-white">
      <div class="text-center">
        <div class="text-sm opacity-70">总得分</div>
        <div class="text-3xl font-bold text-yellow-400" style="font-family: 'Orbitron', sans-serif;">
          {{ state.totalScore }}
        </div>
      </div>
      <div class="w-px h-12 bg-white/30"></div>
      <div class="text-center">
        <div class="text-sm opacity-70">平均环数</div>
        <div class="text-3xl font-bold text-green-400" style="font-family: 'Orbitron', sans-serif;">
          {{ averageScore.toFixed(1) }}
        </div>
      </div>
      <div class="w-px h-12 bg-white/30"></div>
      <div class="text-center">
        <div class="text-sm opacity-70">剩余箭数</div>
        <div class="text-3xl font-bold text-blue-400" style="font-family: 'Orbitron', sans-serif;">
          {{ remainingArrowsInRound }}
        </div>
      </div>
    </div>

    <div v-if="state.phase === 'start'" class="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center">
      <div class="text-center text-white max-w-lg px-8">
        <h1 class="text-6xl font-bold mb-4" style="font-family: 'ZCOOL KuaiLe', cursive; color: #FFD700;">
          🏹 射箭比赛
        </h1>
        <p class="text-xl mb-8 opacity-90">
          第一人称射箭竞技游戏，挑战你的瞄准技巧！
        </p>
        <div class="bg-white/10 rounded-xl p-6 mb-8 text-left">
          <h3 class="text-xl font-bold mb-4 text-yellow-400">🎯 游戏规则</h3>
          <ul class="space-y-2 text-lg">
            <li>• 每轮 {{ config.ARROWS_PER_ROUND }} 支箭，共 {{ config.TOTAL_ROUNDS }} 轮</li>
            <li>• 按住鼠标左键拖动拉弓瞄准</li>
            <li>• 释放鼠标射出箭矢</li>
            <li>• 箭矢飞行受重力和风力影响</li>
            <li>• 命中靶子根据环数获得 1-10 分</li>
          </ul>
        </div>
        <button
          @click="handleStartGame"
          class="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white text-2xl font-bold py-4 px-12 rounded-full transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
          style="font-family: 'ZCOOL KuaiLe', cursive;"
        >
          开始游戏
        </button>
      </div>
    </div>

    <div v-if="state.phase === 'roundEnd'" class="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none">
      <div class="text-center text-white animate-pulse">
        <div class="text-4xl font-bold mb-2" style="font-family: 'ZCOOL KuaiLe', cursive;">
          第 {{ state.currentRound }} 轮结束
        </div>
        <div class="text-xl opacity-80">即将进入下一轮...</div>
      </div>
    </div>

    <div v-if="state.phase === 'gameEnd'" class="absolute inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center">
      <div class="text-center text-white max-w-2xl px-8">
        <h2 class="text-5xl font-bold mb-2" style="font-family: 'ZCOOL KuaiLe', cursive; color: #FFD700;">
          🎉 比赛结束！
        </h2>
        <p class="text-xl mb-8 opacity-80">恭喜你完成了所有轮次的比赛</p>

        <div class="bg-white/10 rounded-2xl p-8 mb-8">
          <div class="grid grid-cols-2 gap-8 mb-8">
            <div class="bg-black/30 rounded-xl p-6">
              <div class="text-sm opacity-70 mb-1">🏆 总得分</div>
              <div class="text-5xl font-bold text-yellow-400" style="font-family: 'Orbitron', sans-serif;">
                {{ state.totalScore }}
              </div>
              <div class="text-sm opacity-60 mt-1">满分 {{ config.TOTAL_ROUNDS * config.ARROWS_PER_ROUND * 10 }}</div>
            </div>
            <div class="bg-black/30 rounded-xl p-6">
              <div class="text-sm opacity-70 mb-1">📊 平均环数</div>
              <div class="text-5xl font-bold text-green-400" style="font-family: 'Orbitron', sans-serif;">
                {{ averageScore.toFixed(1) }}
              </div>
              <div class="text-sm opacity-60 mt-1">共 {{ state.shots.length }} 箭</div>
            </div>
          </div>

          <div class="bg-black/30 rounded-xl p-4">
            <h3 class="text-lg font-bold mb-3 text-yellow-400">📋 成绩单</h3>
            <div class="grid grid-cols-5 gap-2 text-sm">
              <div v-for="round in config.TOTAL_ROUNDS" :key="round" class="bg-white/5 rounded-lg p-2">
                <div class="text-xs opacity-60 mb-1">第 {{ round }} 轮</div>
                <div class="flex flex-wrap justify-center gap-1">
                  <span
                    v-for="shot in state.shots.filter(s => s.round === round)"
                    :key="shot.arrowNumber"
                    class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    :class="{
                      'bg-yellow-500': shot.score >= 10,
                      'bg-orange-500': shot.score >= 8 && shot.score < 10,
                      'bg-blue-500': shot.score >= 5 && shot.score < 8,
                      'bg-gray-500': shot.score < 5
                    }"
                  >
                    {{ shot.score }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          @click="handleResetGame"
          class="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white text-2xl font-bold py-4 px-12 rounded-full transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
          style="font-family: 'ZCOOL KuaiLe', cursive;"
        >
          再来一局
        </button>
      </div>
    </div>
  </div>
</template>
