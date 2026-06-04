import { ref } from 'vue'
import type { Arrow, GameConfig, TargetHit, Particle } from '../types/game'
import { distance, angle, clamp, randomRange } from '../utils/math'

export function useShooting(config: GameConfig) {
  const arrows = ref<Arrow[]>([])
  const targetHits = ref<TargetHit[]>([])
  const particles = ref<Particle[]>([])
  const arrowIdCounter = ref(0)
  const bowRecoil = ref(0)

  const calculateDrawStrength = (startX: number, startY: number, currentX: number, currentY: number): number => {
    const dist = distance(startX, startY, currentX, currentY)
    return clamp(dist / config.MAX_DRAW_DISTANCE, 0, 1)
  }

  const calculateAimAngle = (bowX: number, bowY: number, currentX: number, currentY: number): number => {
    return angle(currentX, currentY, bowX, bowY)
  }

  const calculateArrowSpeed = (strength: number): number => {
    return config.MIN_ARROW_SPEED + (config.MAX_ARROW_SPEED - config.MIN_ARROW_SPEED) * strength
  }

  const shoot = (strength: number, aimAngle: number, bowX: number, bowY: number): Arrow | null => {
    if (strength < 0.1) return null

    const speed = calculateArrowSpeed(strength)
    const newArrow: Arrow = {
      id: arrowIdCounter.value++,
      x: bowX,
      y: bowY,
      vx: Math.cos(aimAngle) * speed,
      vy: Math.sin(aimAngle) * speed,
      angle: aimAngle,
      active: true,
      trail: []
    }

    arrows.value.push(newArrow)
    bowRecoil.value = 1

    return newArrow
  }

  const removeArrow = (arrowId: number) => {
    const index = arrows.value.findIndex(a => a.id === arrowId)
    if (index > -1) {
      arrows.value.splice(index, 1)
    }
  }

  const addTargetHit = (x: number, y: number, score: number, distanceToCenter: number) => {
    targetHits.value.push({
      x,
      y,
      score,
      distance: distanceToCenter,
      displayTime: 2
    })
    createHitParticles(x, y, score)
  }

  const createHitParticles = (x: number, y: number, score: number) => {
    const colors = score >= 10 ? ['#FFD700', '#FFA500', '#FF6347'] :
                   score >= 8 ? ['#FFD700', '#FFA500'] :
                   score >= 5 ? ['#87CEEB', '#4682B4'] :
                   ['#A9A9A9', '#696969']

    for (let i = 0; i < 15; i++) {
      particles.value.push({
        x,
        y,
        vx: randomRange(-200, 200),
        vy: randomRange(-200, 200),
        life: 1,
        maxLife: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: randomRange(2, 6)
      })
    }
  }

  const updateParticles = (dt: number) => {
    for (let i = particles.value.length - 1; i >= 0; i--) {
      const p = particles.value[i]
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 500 * dt
      p.life -= dt
      if (p.life <= 0) {
        particles.value.splice(i, 1)
      }
    }
  }

  const updateTargetHits = (dt: number) => {
    for (let i = targetHits.value.length - 1; i >= 0; i--) {
      targetHits.value[i].displayTime -= dt
      if (targetHits.value[i].displayTime <= 0) {
        targetHits.value.splice(i, 1)
      }
    }
  }

  const updateBowRecoil = (dt: number) => {
    bowRecoil.value = Math.max(0, bowRecoil.value - dt * 3)
  }

  const clearAll = () => {
    arrows.value = []
    targetHits.value = []
    particles.value = []
    bowRecoil.value = 0
  }

  const getStuckArrows = () => {
    return targetHits.value.map(hit => ({
      x: hit.x,
      y: hit.y,
      angle: Math.atan2(hit.y - config.TARGET_CENTER_Y, hit.x - config.TARGET_CENTER_X)
    }))
  }

  return {
    arrows,
    targetHits,
    particles,
    bowRecoil,
    calculateDrawStrength,
    calculateAimAngle,
    calculateArrowSpeed,
    shoot,
    removeArrow,
    addTargetHit,
    createHitParticles,
    updateParticles,
    updateTargetHits,
    updateBowRecoil,
    clearAll,
    getStuckArrows
  }
}
