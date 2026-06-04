import { ref } from 'vue'
import {
  type Puzzle,
  createPuzzle as createPuzzleFromData,
} from '@/data/puzzles'
import type { ColorPalette } from '@/data/colors'
import { FULL_COLORS } from '@/data/colors'
import { useSolver } from './useSolver'

export function useGenerator() {
  const { isPuzzleSolvable } = useSolver()
  const generating = ref(false)

  function seedRandom(seed: number): () => number {
    let s = seed
    return () => {
      s = (s * 9301 + 49297) % 233280
      return s / 233280
    }
  }

  function generatePattern(
    rows: number,
    cols: number,
    difficulty: 'easy' | 'medium' | 'hard' | 'expert',
    seed: number,
    mode: 'bw' | 'color' = 'bw'
  ): number[][] {
    const random = seedRandom(seed)
    const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0))

    const densityMap: Record<string, number> = {
      easy: 0.55,
      medium: 0.45,
      hard: 0.38,
      expert: 0.32,
    }
    const density = densityMap[difficulty]

    const centerR = Math.floor(rows / 2)
    const centerC = Math.floor(cols / 2)
    const maxDist = Math.sqrt(centerR * centerR + centerC * centerC)

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dist = Math.sqrt(Math.pow(r - centerR, 2) + Math.pow(c - centerC, 2))
        const distFactor = 1 - dist / maxDist * 0.3
        const localDensity = density * distFactor

        if (random() < localDensity) {
          if (mode === 'bw') {
            grid[r][c] = 1
          } else {
            const colorCount = Math.min(5, 2 + Math.floor(random() * 4))
            grid[r][c] = 1 + Math.floor(random() * colorCount)
          }
        }
      }
    }

    if (random() > 0.5) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < Math.floor(cols / 2); c++) {
          grid[r][cols - 1 - c] = grid[r][c]
        }
      }
    }

    return grid
  }

  function generatePuzzle(
    rows: number,
    cols: number,
    difficulty: 'easy' | 'medium' | 'hard' | 'expert',
    mode: 'bw' | 'color' = 'bw',
    customSeed?: number
  ): Puzzle | null {
    generating.value = true

    const seed = customSeed || Date.now() + Math.floor(Math.random() * 10000)
    const maxAttempts = 20

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const solution = generatePattern(rows, cols, difficulty, seed + attempt, mode)
      const colors = mode === 'color' ? FULL_COLORS : undefined

      const id = `gen_${Date.now()}_${attempt}`
      const name = `随机${rows}×${cols}-${attempt + 1}`

      const puzzle = createPuzzleFromData(
        id,
        name,
        solution,
        '生成',
        difficulty,
        mode,
        colors
      )
      puzzle.source = 'generated'

      if (isPuzzleSolvable(puzzle)) {
        generating.value = false
        return puzzle
      }
    }

    generating.value = false
    return null
  }

  function generateDailyPuzzle(date: string): Puzzle | null {
    const dateStr = date.replace(/-/g, '')
    const seed = parseInt(dateStr)

    const dayOfYear = parseInt(dateStr.slice(-3))
    const sizes = [8, 10, 12, 15, 10, 12, 15]
    const difficulties: Array<'easy' | 'medium' | 'hard' | 'expert'> = ['easy', 'medium', 'hard', 'expert', 'medium', 'hard', 'expert']

    const dayOfWeek = dayOfYear % 7
    const size = sizes[dayOfWeek]
    const difficulty = difficulties[dayOfWeek]
    const mode = dayOfYear % 5 === 0 ? 'color' : 'bw'

    const puzzle = generatePuzzle(size, size, difficulty, mode, seed)
    if (puzzle) {
      puzzle.id = `daily_${dateStr}`
      puzzle.name = `每日挑战·${date}`
      puzzle.category = '每日'
      puzzle.author = '系统'
    }
    return puzzle
  }

  function createPuzzleFromCanvas(
    name: string,
    canvas: number[][],
    mode: 'bw' | 'color' = 'bw',
    colors?: ColorPalette[]
  ): Puzzle {
    const rows = canvas.length
    const cols = canvas[0].length
    const difficulty: 'easy' | 'medium' | 'hard' | 'expert' =
      rows <= 7 ? 'easy' : rows <= 12 ? 'medium' : rows <= 20 ? 'hard' : 'expert'

    const id = `custom_${Date.now()}`
    const puzzle = createPuzzleFromData(
      id,
      name,
      canvas,
      '自定义',
      difficulty,
      mode,
      colors
    )
    puzzle.source = 'community'
    puzzle.author = '玩家'
    puzzle.createdAt = Date.now()

    return puzzle
  }

  function validatePuzzle(puzzle: Puzzle): { valid: boolean; message?: string } {
    if (puzzle.rows < 5 || puzzle.rows > 50) {
      return { valid: false, message: '尺寸必须在 5×5 到 50×50 之间' }
    }
    if (puzzle.cols < 5 || puzzle.cols > 50) {
      return { valid: false, message: '尺寸必须在 5×5 到 50×50 之间' }
    }

    const filledCells = puzzle.solution.flat().filter((c) => c > 0).length
    if (filledCells === 0) {
      return { valid: false, message: '图案不能为空' }
    }

    if (!isPuzzleSolvable(puzzle)) {
      return { valid: false, message: '该图案可能无法通过纯逻辑推理解决' }
    }

    return { valid: true }
  }

  return {
    generating,
    generatePattern,
    generatePuzzle,
    generateDailyPuzzle,
    createPuzzleFromCanvas,
    validatePuzzle,
  }
}
