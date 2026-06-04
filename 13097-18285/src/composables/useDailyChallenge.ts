import { ref, computed } from 'vue'
import { type Puzzle, getPuzzleById } from '@/data/puzzles'
import { useGenerator } from './useGenerator'

const STORAGE_DAILY_PREFIX = 'nonogram_daily_'

interface LeaderboardEntry {
  playerName: string
  time: number
  steps: number
  hintUsed: boolean
  completedAt: number
}

interface DailyRecord {
  date: string
  puzzleId: string
  completed: boolean
  bestTime: number | null
  bestSteps: number | null
  leaderboard: LeaderboardEntry[]
}

export function useDailyChallenge() {
  const { generateDailyPuzzle } = useGenerator()

  const today = computed(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  })

  const dailyPuzzle = ref<Puzzle | null>(null)
  const dailyRecord = ref<DailyRecord | null>(null)
  const timeUntilRefresh = computed(() => {
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    return Math.floor((tomorrow.getTime() - now.getTime()) / 1000)
  })

  function formatRefreshTime(seconds: number): string {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  function getStorageKey(dateStr: string): string {
    return STORAGE_DAILY_PREFIX + dateStr
  }

  function loadDailyRecord() {
    try {
      const raw = localStorage.getItem(getStorageKey(today.value))
      if (raw) {
        const data = JSON.parse(raw)
        if (data.date === today.value) {
          dailyRecord.value = data
        }
      }
    } catch {
      /* ignore */
    }
  }

  function saveDailyRecord() {
    if (!dailyRecord.value) return
    try {
      localStorage.setItem(getStorageKey(dailyRecord.value.date), JSON.stringify(dailyRecord.value))
    } catch {
      /* ignore */
    }
  }

  function initDailyPuzzle(): Puzzle | null {
    loadDailyRecord()

    if (dailyRecord.value && dailyRecord.value.date === today.value) {
      const existing = getPuzzleById(dailyRecord.value.puzzleId)
      if (existing) {
        dailyPuzzle.value = existing
        return existing
      }
    }

    const puzzle = generateDailyPuzzle(today.value)
    if (puzzle) {
      puzzle.id = `daily_${today.value}`
      dailyPuzzle.value = puzzle
      dailyRecord.value = {
        date: today.value,
        puzzleId: puzzle.id,
        completed: false,
        bestTime: null,
        bestSteps: null,
        leaderboard: [],
      }
      saveDailyRecord()
    }

    return puzzle
  }

  function recordCompletion(time: number, steps: number, hintUsed: boolean, playerName: string = '玩家') {
    if (!dailyRecord.value) return

    dailyRecord.value.completed = true

    if (!dailyRecord.value.bestTime || time < dailyRecord.value.bestTime) {
      dailyRecord.value.bestTime = time
    }
    if (!dailyRecord.value.bestSteps || steps < dailyRecord.value.bestSteps) {
      dailyRecord.value.bestSteps = steps
    }

    dailyRecord.value.leaderboard.push({
      playerName,
      time,
      steps,
      hintUsed,
      completedAt: Date.now(),
    })

    dailyRecord.value.leaderboard.sort((a, b) => {
      if (a.hintUsed !== b.hintUsed) return a.hintUsed ? 1 : -1
      return a.time - b.time
    })
    dailyRecord.value.leaderboard = dailyRecord.value.leaderboard.slice(0, 10)

    saveDailyRecord()
  }

  function isTodayCompleted(): boolean {
    return dailyRecord.value?.completed || false
  }

  function getStreak(): number {
    let streak = 0
    const d = new Date()
    while (true) {
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
      try {
        const raw = localStorage.getItem(getStorageKey(dateStr))
        if (!raw) break
        const data = JSON.parse(raw)
        if (data.completed) {
          streak++
          d.setDate(d.getDate() - 1)
        } else {
          break
        }
      } catch {
        break
      }
    }
    return streak
  }

  const formattedTimeUntil = computed(() => formatRefreshTime(timeUntilRefresh.value))

  const sortedLeaderboard = computed(() =>
    [...(dailyRecord.value?.leaderboard || [])].sort((a, b) => {
      if (a.hintUsed !== b.hintUsed) return a.hintUsed ? 1 : -1
      return a.time - b.time
    })
  )

  return {
    today,
    dailyPuzzle,
    dailyRecord,
    timeUntilRefresh,
    formattedTimeUntil,
    sortedLeaderboard,
    initDailyPuzzle,
    recordCompletion,
    isTodayCompleted,
    getStreak,
    formatRefreshTime,
  }
}
