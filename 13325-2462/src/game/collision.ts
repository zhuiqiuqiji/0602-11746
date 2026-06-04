import { Fighter } from './fighter'
import { ENERGY_PER_HIT, FIGHTER_WIDTH, STAGE_LEFT, STAGE_RIGHT } from './constants'

export interface CollisionResult {
  hit: boolean
  blocked: boolean
  damage: number
  attacker: Fighter
  defender: Fighter
}

function boxOverlap(a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

export function checkCollision(attacker: Fighter, defender: Fighter): CollisionResult | null {
  const hitbox = attacker.getHitbox()
  if (!hitbox) return null

  const hurtbox = defender.getHurtbox()
  if (!boxOverlap(hitbox, hurtbox)) return null

  attacker.hasHit = true

  const wasBlocked = defender.isBlocking()
  defender.takeHit(hitbox, attacker.centerX)
  attacker.energy = Math.min(100, attacker.energy + ENERGY_PER_HIT)

  if (!wasBlocked) {
    attacker.comboCount++
    attacker.comboDamageScale = Math.max(0.3, 1.0 - (attacker.comboCount - 1) * 0.1)
  }

  return {
    hit: !wasBlocked,
    blocked: wasBlocked,
    damage: hitbox.damage,
    attacker,
    defender,
  }
}

export function resolvePushbox(f1: Fighter, f2: Fighter) {
  const f1Left = f1.x
  const f1Right = f1.x + FIGHTER_WIDTH
  const f2Left = f2.x
  const f2Right = f2.x + FIGHTER_WIDTH

  if (f1Right > f2Left && f1Left < f2Right) {
    const overlap = Math.min(f1Right - f2Left, f2Right - f1Left)
    const push = overlap / 2 + 0.5

    if (f1.centerX < f2.centerX) {
      f1.x -= push
      f2.x += push
    } else {
      f1.x += push
      f2.x -= push
    }

    f1.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT - FIGHTER_WIDTH, f1.x))
    f2.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT - FIGHTER_WIDTH, f2.x))
  }
}
