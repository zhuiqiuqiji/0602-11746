const STORAGE_KEYS = {
  PROGRESS: 'morse_progress',
  STATS: 'morse_stats',
  CONFIG: 'morse_config',
  RANK: 'morse_rank'
} as const

export interface CharProgress {
  char: string
  attempts: number
  correct: number
  lastPracticed: number
}

export interface GameStats {
  totalGames: number
  totalScore: number
  bestScore: number
  accuracyHistory: { accuracy: number; wpm: number; mode: string; timestamp: number }[]
}

export interface UserRank {
  currentRank: string
  unlockedRanks: string[]
  certificationDate?: number
}

export interface SavedConfig {
  wpm: number
  frequency: number
  volume: number
  noiseLevel: number
  gameMode: 'send' | 'receive'
}

export function saveProgress(progress: Record<string, CharProgress>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress))
  } catch (e) {
    console.error('Failed to save progress:', e)
  }
}

export function loadProgress(): Record<string, CharProgress> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PROGRESS)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    return {}
  }
}

export function saveStats(stats: GameStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats))
  } catch (e) {
    console.error('Failed to save stats:', e)
  }
}

export function loadStats(): GameStats {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.STATS)
    return data ? JSON.parse(data) : {
      totalGames: 0,
      totalScore: 0,
      bestScore: 0,
      accuracyHistory: []
    }
  } catch (e) {
    return {
      totalGames: 0,
      totalScore: 0,
      bestScore: 0,
      accuracyHistory: []
    }
  }
}

export function saveRank(rank: UserRank): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RANK, JSON.stringify(rank))
  } catch (e) {
    console.error('Failed to save rank:', e)
  }
}

export function loadRank(): UserRank {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.RANK)
    return data ? JSON.parse(data) : {
      currentRank: '新手',
      unlockedRanks: ['新手']
    }
  } catch (e) {
    return {
      currentRank: '新手',
      unlockedRanks: ['新手']
    }
  }
}

export function saveConfig(config: SavedConfig): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CONFIG, JSON.stringify(config))
  } catch (e) {
    console.error('Failed to save config:', e)
  }
}

export function loadConfig(): Partial<SavedConfig> {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.CONFIG)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    return {}
  }
}

export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key)
  })
}
