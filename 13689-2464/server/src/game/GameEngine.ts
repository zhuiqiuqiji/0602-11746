import type { GameRoom, MatchResult } from '../../../shared/types.js'
import { GAME_MODE_CONFIGS } from '../../../shared/types.js'

interface ShotData {
  playerId: string
  hitX: number
  hitY: number
  timestamp: number
  arrowIndex: number
}

export class GameEngine {
  validateShot(shot: ShotData): boolean {
    if (!shot.playerId || typeof shot.hitX !== 'number' || typeof shot.hitY !== 'number') {
      return false
    }

    if (isNaN(shot.hitX) || isNaN(shot.hitY)) {
      return false
    }

    if (shot.hitX < -2 || shot.hitX > 2 || shot.hitY < -2 || shot.hitY > 2) {
      return false
    }

    if (typeof shot.timestamp !== 'number' || shot.timestamp <= 0) {
      return false
    }

    if (typeof shot.arrowIndex !== 'number' || shot.arrowIndex < 0 || shot.arrowIndex > 20) {
      return false
    }

    return true
  }

  calculateScore(
    hitPosition: { x: number; y: number },
    targetCenter: { x: number; y: number } = { x: 0, y: 0 },
    ringWidth: number = 0.1
  ): number {
    const dx = hitPosition.x - targetCenter.x
    const dy = hitPosition.y - targetCenter.y
    const distance = Math.sqrt(dx * dx + dy * dy)

    const ringIndex = Math.floor(distance / ringWidth)

    if (ringIndex <= 0) return 10
    if (ringIndex >= 10) return 0
    return 10 - ringIndex
  }

  processRound(room: GameRoom): { advanced: boolean; gameOver: boolean } {
    const config = GAME_MODE_CONFIGS[room.mode]
    if (!config) return { advanced: false, gameOver: false }

    const nextRound = room.currentRound + 1

    if (nextRound > config.rounds) {
      room.status = 'finished'
      return { advanced: false, gameOver: true }
    }

    room.currentRound = nextRound
    return { advanced: true, gameOver: false }
  }

  getMatchResult(room: GameRoom): MatchResult {
    const sorted = [...room.players].sort((a, b) => b.score - a.score)

    const rankings = sorted.map((player, index) => ({
      playerId: player.id,
      score: player.score,
      rank: index + 1,
    }))

    const config = GAME_MODE_CONFIGS[room.mode]
    const expMultiplier = config?.experienceMultiplier ?? 1.0

    const baseExp = 100
    const baseCurrency = 50

    const rewards = {
      experience: Math.floor(baseExp * expMultiplier),
      currency: Math.floor(baseCurrency * expMultiplier),
    }

    if (rankings.length > 0) {
      const winnerBonus = rankings[0].rank === 1 ? 1.5 : 1.0
      rewards.experience = Math.floor(rewards.experience * winnerBonus)
      rewards.currency = Math.floor(rewards.currency * winnerBonus)
    }

    return {
      roomId: room.id,
      rankings,
      rewards,
    }
  }
}
