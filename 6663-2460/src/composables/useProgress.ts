import { ref, computed, watch } from 'vue'
import {
  type CharProgress,
  type GameStats,
  type UserRank,
  saveProgress,
  loadProgress,
  saveStats,
  loadStats,
  saveRank,
  loadRank
} from '../utils/storage'

const RANK_REQUIREMENTS = [
  { rank: '新手', minWpm: 5, minAccuracy: 60, emoji: '🌱' },
  { rank: '入门', minWpm: 10, minAccuracy: 70, emoji: '🔧' },
  { rank: '普通', minWpm: 15, minAccuracy: 80, emoji: '📻' },
  { rank: '进阶', minWpm: 20, minAccuracy: 85, emoji: '⭐' },
  { rank: '精通', minWpm: 25, minAccuracy: 90, emoji: '🏆' },
  { rank: '大师', minWpm: 30, minAccuracy: 95, emoji: '👑' },
  { rank: '传奇', minWpm: 40, minAccuracy: 98, emoji: '💎' }
]

export function useProgress() {
  const charProgress = ref<Record<string, CharProgress>>(loadProgress())
  const gameStats = ref<GameStats>(loadStats())
  const userRank = ref<UserRank>(loadRank())

  const weakestChars = computed(() => {
    return Object.values(charProgress.value)
      .filter(p => p.attempts > 0)
      .sort((a, b) => {
        const accuracyA = a.correct / a.attempts
        const accuracyB = b.correct / b.attempts
        return accuracyA - accuracyB
      })
      .slice(0, 10)
  })

  const strongestChars = computed(() => {
    return Object.values(charProgress.value)
      .filter(p => p.attempts > 0)
      .sort((a, b) => {
        const accuracyA = a.correct / a.attempts
        const accuracyB = b.correct / b.attempts
        return accuracyB - accuracyA
      })
      .slice(0, 10)
  })

  const overallAccuracy = computed(() => {
    const totalAttempts = Object.values(charProgress.value).reduce((sum, p) => sum + p.attempts, 0)
    const totalCorrect = Object.values(charProgress.value).reduce((sum, p) => sum + p.correct, 0)
    if (totalAttempts === 0) return 0
    return Math.round((totalCorrect / totalAttempts) * 100)
  })

  function recordCharAttempt(char: string, correct: boolean) {
    if (!charProgress.value[char]) {
      charProgress.value[char] = {
        char,
        attempts: 0,
        correct: 0,
        lastPracticed: 0
      }
    }
    charProgress.value[char].attempts++
    if (correct) {
      charProgress.value[char].correct++
    }
    charProgress.value[char].lastPracticed = Date.now()
    saveProgress(charProgress.value)
  }

  function recordGameResult(score: number, accuracy: number, wpm: number, mode: string) {
    gameStats.value.totalGames++
    gameStats.value.totalScore += score
    gameStats.value.bestScore = Math.max(gameStats.value.bestScore, score)
    gameStats.value.accuracyHistory.push({
      accuracy,
      wpm,
      mode,
      timestamp: Date.now()
    })

    if (gameStats.value.accuracyHistory.length > 100) {
      gameStats.value.accuracyHistory = gameStats.value.accuracyHistory.slice(-100)
    }

    saveStats(gameStats.value)
    checkRankPromotion(wpm, accuracy)
  }

  function checkRankPromotion(wpm: number, accuracy: number) {
    for (let i = RANK_REQUIREMENTS.length - 1; i >= 0; i--) {
      const req = RANK_REQUIREMENTS[i]
      if (wpm >= req.minWpm && accuracy >= req.minAccuracy) {
        if (!userRank.value.unlockedRanks.includes(req.rank)) {
          userRank.value.unlockedRanks.push(req.rank)
        }
        if (getRankIndex(req.rank) > getRankIndex(userRank.value.currentRank)) {
          userRank.value.currentRank = req.rank
          userRank.value.certificationDate = Date.now()
        }
        break
      }
    }
    saveRank(userRank.value)
  }

  function getRankIndex(rank: string): number {
    return RANK_REQUIREMENTS.findIndex(r => r.rank === rank)
  }

  function getCurrentRankInfo() {
    const rank = RANK_REQUIREMENTS.find(r => r.rank === userRank.value.currentRank)
    return rank || RANK_REQUIREMENTS[0]
  }

  function getNextRankRequirement() {
    const currentIndex = getRankIndex(userRank.value.currentRank)
    if (currentIndex < RANK_REQUIREMENTS.length - 1) {
      return RANK_REQUIREMENTS[currentIndex + 1]
    }
    return null
  }

  function getCharAccuracy(char: string): number {
    const progress = charProgress.value[char]
    if (!progress || progress.attempts === 0) return 0
    return Math.round((progress.correct / progress.attempts) * 100)
  }

  function resetProgress() {
    charProgress.value = {}
    gameStats.value = {
      totalGames: 0,
      totalScore: 0,
      bestScore: 0,
      accuracyHistory: []
    }
    userRank.value = {
      currentRank: '新手',
      unlockedRanks: ['新手']
    }
    saveProgress(charProgress.value)
    saveStats(gameStats.value)
    saveRank(userRank.value)
  }

  watch(charProgress, saveProgress, { deep: true })
  watch(gameStats, saveStats, { deep: true })
  watch(userRank, saveRank, { deep: true })

  return {
    charProgress,
    gameStats,
    userRank,
    weakestChars,
    strongestChars,
    overallAccuracy,
    recordCharAttempt,
    recordGameResult,
    getCharAccuracy,
    getCurrentRankInfo,
    getNextRankRequirement,
    resetProgress,
    RANK_REQUIREMENTS
  }
}
