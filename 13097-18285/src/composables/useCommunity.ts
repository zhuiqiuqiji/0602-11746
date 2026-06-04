import { ref, computed } from 'vue'
import type { Puzzle } from '@/data/puzzles'
import { puzzles, getPuzzleById } from '@/data/puzzles'

const STORAGE_COMMUNITY = 'nonogram_community'
const STORAGE_RATINGS = 'nonogram_ratings'

interface CommunityPuzzle {
  id: string
  name: string
  author: string
  puzzleJson: string
  rating: number
  ratingCount: number
  downloads: number
  createdAt: number
  size: string
  difficulty: string
  mode: 'bw' | 'color'
}

export function useCommunity() {
  const communityPuzzles = ref<CommunityPuzzle[]>([])
  const userRatings = ref<Record<string, number>>({})

  function loadCommunityPuzzles() {
    try {
      const raw = localStorage.getItem(STORAGE_COMMUNITY)
      if (raw) {
        communityPuzzles.value = JSON.parse(raw)
      }
    } catch {
      communityPuzzles.value = []
    }
  }

  function loadRatings() {
    try {
      const raw = localStorage.getItem(STORAGE_RATINGS)
      if (raw) {
        userRatings.value = JSON.parse(raw)
      }
    } catch {
      userRatings.value = {}
    }
  }

  function saveCommunityPuzzles() {
    try {
      localStorage.setItem(STORAGE_COMMUNITY, JSON.stringify(communityPuzzles.value))
    } catch {
      /* ignore */
    }
  }

  function saveRatings() {
    try {
      localStorage.setItem(STORAGE_RATINGS, JSON.stringify(userRatings.value))
    } catch {
      /* ignore */
    }
  }

  function uploadPuzzle(puzzle: Puzzle, authorName: string = '玩家'): CommunityPuzzle {
    const puzzleJson = JSON.stringify(puzzle)
    const entry: CommunityPuzzle = {
      id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: puzzle.name,
      author: authorName,
      puzzleJson,
      rating: 0,
      ratingCount: 0,
      downloads: 0,
      createdAt: Date.now(),
      size: `${puzzle.rows}×${puzzle.cols}`,
      difficulty: puzzle.difficulty,
      mode: puzzle.mode,
    }
    communityPuzzles.value.unshift(entry)
    saveCommunityPuzzles()
    return entry
  }

  function downloadPuzzle(id: string): Puzzle | null {
    const entry = communityPuzzles.value.find((p) => p.id === id)
    if (!entry) return null

    try {
      const puzzle = JSON.parse(entry.puzzleJson) as Puzzle
      entry.downloads++
      saveCommunityPuzzles()
      return puzzle
    } catch {
      return null
    }
  }

  function deletePuzzle(id: string) {
    const idx = communityPuzzles.value.findIndex((p) => p.id === id)
    if (idx >= 0) {
      communityPuzzles.value.splice(idx, 1)
      saveCommunityPuzzles()
    }
  }

  function ratePuzzle(id: string, rating: number) {
    const entry = communityPuzzles.value.find((p) => p.id === id)
    if (!entry) return

    const prevRating = userRatings.value[id] || 0

    if (prevRating > 0) {
      const totalRating = entry.rating * entry.ratingCount - prevRating + rating
      entry.rating = entry.ratingCount > 1 ? totalRating / (entry.ratingCount) : rating
    } else {
      const totalRating = entry.rating * entry.ratingCount + rating
      entry.ratingCount++
      entry.rating = totalRating / entry.ratingCount
    }

    userRatings.value[id] = rating
    saveCommunityPuzzles()
    saveRatings()
  }

  function exportPuzzleToJson(puzzle: Puzzle): string {
    return JSON.stringify(puzzle, null, 2)
  }

  function importPuzzleFromJson(json: string): Puzzle | null {
    try {
      const puzzle = JSON.parse(json) as Puzzle
      if (
        puzzle.id &&
        puzzle.name &&
        puzzle.rows > 0 &&
        puzzle.cols > 0 &&
        puzzle.solution &&
        puzzle.rowClues &&
        puzzle.colClues
      ) {
        return puzzle
      }
      return null
    } catch {
      return null
    }
  }

  const topRated = computed(() =>
    [...communityPuzzles.value].sort((a, b) => b.rating - a.rating).slice(0, 10)
  )

  const mostDownloaded = computed(() =>
    [...communityPuzzles.value].sort((a, b) => b.downloads - a.downloads).slice(0, 10)
  )

  const newest = computed(() =>
    [...communityPuzzles.value].sort((a, b) => b.createdAt - a.createdAt)
  )

  function filterPuzzles(params: {
    difficulty?: string
    size?: string
    mode?: 'bw' | 'color'
    search?: string
    sortBy?: 'rating' | 'downloads' | 'date'
  }): CommunityPuzzle[] {
    let filtered = [...communityPuzzles.value]

    if (params.difficulty) {
      filtered = filtered.filter((p) => p.difficulty === params.difficulty)
    }
    if (params.size) {
      filtered = filtered.filter((p) => p.size === params.size)
    }
    if (params.mode) {
      filtered = filtered.filter((p) => p.mode === params.mode)
    }
    if (params.search) {
      const query = params.search.toLowerCase()
      filtered = filtered.filter(
        (p) => p.name.toLowerCase().includes(query) || p.author.toLowerCase().includes(query)
      )
    }

    switch (params.sortBy) {
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating)
        break
      case 'downloads':
        filtered.sort((a, b) => b.downloads - a.downloads)
        break
      case 'date':
      default:
        filtered.sort((a, b) => b.createdAt - a.createdAt)
        break
    }

    return filtered
  }

  loadCommunityPuzzles()
  loadRatings()

  return {
    communityPuzzles,
    userRatings,
    topRated,
    mostDownloaded,
    newest,
    loadCommunityPuzzles,
    uploadPuzzle,
    downloadPuzzle,
    deletePuzzle,
    ratePuzzle,
    exportPuzzleToJson,
    importPuzzleFromJson,
    filterPuzzles,
  }
}
