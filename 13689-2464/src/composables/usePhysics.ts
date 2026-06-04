import type { Arrow, GameConfig } from '../types/game'
import { distance } from '../utils/math'

export function usePhysics(config: GameConfig) {
  const updateArrow = (arrow: Arrow, windAcceleration: number, dt: number) => {
    if (!arrow.active) return

    arrow.vx += windAcceleration * dt
    arrow.vy += config.GRAVITY * dt

    arrow.x += arrow.vx * dt
    arrow.y += arrow.vy * dt

    arrow.angle = Math.atan2(arrow.vy, arrow.vx)

    if (arrow.trail.length === 0 ||
        distance(arrow.trail[arrow.trail.length - 1].x, arrow.trail[arrow.trail.length - 1].y, arrow.x, arrow.y) > 5) {
      arrow.trail.push({ x: arrow.x, y: arrow.y })
      if (arrow.trail.length > 30) {
        arrow.trail.shift()
      }
    }
  }

  const checkTargetCollision = (
    arrow: Arrow,
    targetCenterX: number,
    targetCenterY: number,
    targetRadius: number
  ): { hit: boolean; distanceToCenter: number; hitX: number; hitY: number } => {
    const dx = arrow.x - targetCenterX
    const dy = arrow.y - targetCenterY
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist < targetRadius && arrow.vx > 0) {
      return {
        hit: true,
        distanceToCenter: dist,
        hitX: arrow.x,
        hitY: arrow.y
      }
    }

    return {
      hit: false,
      distanceToCenter: dist,
      hitX: arrow.x,
      hitY: arrow.y
    }
  }

  const checkOutOfBounds = (arrow: Arrow, canvasWidth: number, canvasHeight: number): boolean => {
    return (
      arrow.x < -100 ||
      arrow.x > canvasWidth + 100 ||
      arrow.y < -100 ||
      arrow.y > canvasHeight + 100
    )
  }

  const calculateScore = (distanceToCenter: number, ringWidth: number): number => {
    if (distanceToCenter > config.TARGET_RADIUS) return 0
    const ring = Math.floor(distanceToCenter / ringWidth)
    return Math.max(0, 10 - ring)
  }

  const createArrow = (
    id: number,
    x: number,
    y: number,
    speed: number,
    angle: number
  ): Arrow => {
    return {
      id,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle,
      active: true,
      trail: []
    }
  }

  return {
    updateArrow,
    checkTargetCollision,
    checkOutOfBounds,
    calculateScore,
    createArrow
  }
}
