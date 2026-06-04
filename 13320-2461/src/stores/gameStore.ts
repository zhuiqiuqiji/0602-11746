import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { GameStatus, GameMode, MazeType, GhostEatCombo, LeaderboardEntry, LeaderboardEntry as LeaderboardEntryType } from '@/types'
import { INITIAL_LIVES, getLeaderboard, saveToLeaderboard } from '@/composables/useMaze'

export const useGameStore = defineStore('game', () => {
  const score = ref(0)
  const lives = ref(INITIAL_LIVES)
  const level = ref(1)
  const timeLeft = ref(120)
  const status = ref<GameStatus>('idle')
  const gameMode = ref<GameMode>('classic')
  const mazeType = ref<MazeType>('classic')
  const highScore = ref(parseInt(localStorage.getItem('pacman_high_score') || '0', 10))
  const ghostEatCombo = ref<GhostEatCombo>({ count: 0, scores: [200, 400, 800, 1600] })
  const dotsRemaining = ref(0)
  const totalDots = ref(0)
  const survivalTime = ref(0)

  const displayScore = computed(() => score.value.toString().padStart(6, '0'))
  const displayHighScore = computed(() => highScore.value.toString().padStart(6, '0'))
  const displayTime = computed(() => {
    const m = Math.floor(timeLeft.value / 60)
    const s = timeLeft.value % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  })
  const displaySurvivalTime = computed(() => {
    const m = Math.floor(survivalTime.value / 60)
    const s = survivalTime.value % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  })

  function addScore(points: number, multiplier: number = 1) {
    const finalPoints = points * multiplier
    score.value += finalPoints
    if (score.value > highScore.value) {
      highScore.value = score.value
      localStorage.setItem('pacman_high_score', highScore.value.toString())
    }
  }

  function loseLife() {
    lives.value--
  }

  function nextLevel() {
    level.value++
  }

  function setTimeLeft(t: number) {
    timeLeft.value = t
  }

  function decrementTime() {
    if (timeLeft.value > 0) {
      timeLeft.value--
    }
  }

  function incrementSurvivalTime() {
    survivalTime.value++
  }

  function setStatus(s: GameStatus) {
    status.value = s
  }

  function setGameMode(m: GameMode) {
    gameMode.value = m
  }

  function setMazeType(t: MazeType) {
    mazeType.value = t
  }

  function resetGhostEatCombo() {
    ghostEatCombo.value = { count: 0, scores: [200, 400, 800, 1600] }
  }

  function eatGhost(multiplier: number = 1): number {
    const idx = Math.min(ghostEatCombo.value.count, ghostEatCombo.value.scores.length - 1)
    const points = ghostEatCombo.value.scores[idx] * multiplier
    ghostEatCombo.value.count++
    addScore(points, 1)
    return points
  }

  function setDotsInfo(remaining: number, total: number) {
    dotsRemaining.value = remaining
    totalDots.value = total
  }

  function resetAll() {
    score.value = 0
    lives.value = INITIAL_LIVES
    level.value = 1
    timeLeft.value = 120
    status.value = 'idle'
    survivalTime.value = 0
    resetGhostEatCombo()
  }

  function resetForNewLife() {
    resetGhostEatCombo()
  }

  function saveScore(name: string) {
    saveToLeaderboard(gameMode.value, name, score.value)
  }

  function getLeaderboardForMode(mode: GameMode): LeaderboardEntryType[] {
    return getLeaderboard(mode) as LeaderboardEntryType[]
  }

  return {
    score, lives, level, timeLeft, status, gameMode, mazeType,
    highScore, ghostEatCombo, dotsRemaining, totalDots, survivalTime,
    displayScore, displayHighScore, displayTime, displaySurvivalTime,
    addScore, loseLife, nextLevel, setTimeLeft, decrementTime,
    incrementSurvivalTime, setStatus, setGameMode, setMazeType,
    resetGhostEatCombo, eatGhost, setDotsInfo, resetAll, resetForNewLife,
    saveScore, getLeaderboardForMode,
  }
})
