import { ref } from 'vue'
import {
  CellState,
  type ClueItem,
  type Puzzle,
  type ColorCellState,
  isCellFilled,
  isCellMarked,
} from '@/data/puzzles'

type Grid = (CellState | ColorCellState)[][]

interface LineResult {
  pos: number
  value: number
  type: 'fill' | 'mark'
}

function isStateEmpty(s: number): boolean {
  return s === CellState.Empty
}

function isStateFilled(s: number): boolean {
  return isCellFilled(s)
}

function isStateMarked(s: number): boolean {
  return isCellMarked(s)
}

function canPlaceEmpty(s: number, mode: 'bw' | 'color'): boolean {
  if (isStateEmpty(s)) return true
  if (isStateMarked(s)) return true
  if (isStateFilled(s)) return false
  return true
}

function canPlaceFill(s: number, fillValue: number, mode: 'bw' | 'color'): boolean {
  if (isStateMarked(s)) return false
  if (isStateEmpty(s)) return true
  if (isStateFilled(s)) {
    if (mode === 'bw') return true
    return s === fillValue
  }
  return true
}

function needGapBetween(clues: ClueItem[], idx: number, mode: 'bw' | 'color'): number {
  if (idx >= clues.length - 1) return 0
  if (mode === 'color' && clues[idx].colorId !== clues[idx + 1].colorId) return 0
  return 1
}

function computeMinSpace(clues: ClueItem[], fromIdx: number, mode: 'bw' | 'color'): number {
  let space = 0
  for (let i = fromIdx; i < clues.length; i++) {
    space += clues[i].count
    if (i > fromIdx) {
      space += needGapBetween(clues, i - 1, mode)
    }
  }
  return space
}

function solveLine(
  clues: ClueItem[],
  length: number,
  currentState: number[],
  mode: 'bw' | 'color'
): LineResult[] {
  if (length === 0) return []

  const allZeroClue = clues.length === 1 && clues[0].count === 0
  if (allZeroClue) {
    const results: LineResult[] = []
    for (let i = 0; i < length; i++) {
      if (!isStateFilled(currentState[i]) && !isStateMarked(currentState[i])) {
        results.push({ pos: i, value: 0, type: 'mark' })
      }
    }
    return results
  }

  const canBeFilled = new Uint8Array(length)
  const canBeEmpty = new Uint8Array(length)
  const fillColorSet: Set<number>[] = Array.from({ length: length }, () => new Set<number>())

  const arrangement = new Int16Array(length).fill(-1)

  let arrangementCount = 0
  const MAX_ARRANGEMENTS = 500000
  let earlyExit = false

  function backtrack(clueIdx: number, startPos: number): void {
    if (earlyExit) return
    if (arrangementCount >= MAX_ARRANGEMENTS) {
      earlyExit = true
      return
    }

    if (clueIdx === clues.length) {
      for (let i = startPos; i < length; i++) {
        if (!canPlaceEmpty(currentState[i], mode)) {
          return
        }
        arrangement[i] = 0
      }

      arrangementCount++
      for (let i = 0; i < length; i++) {
        if (arrangement[i] > 0) {
          canBeFilled[i] = 1
          fillColorSet[i].add(arrangement[i])
        } else {
          canBeEmpty[i] = 1
        }
      }

      let allDetermined = true
      for (let i = 0; i < length; i++) {
        if (canBeFilled[i] === canBeEmpty[i]) {
          allDetermined = false
          break
        }
      }
      if (allDetermined) earlyExit = true
      return
    }

    const clue = clues[clueIdx]
    const fillValue = mode === 'bw' ? 1 : clue.colorId
    const gap = needGapBetween(clues, clueIdx, mode)
    const minSpace = computeMinSpace(clues, clueIdx, mode)
    const maxStart = length - minSpace

    for (let start = startPos; start <= maxStart; start++) {
      let prefixOk = true
      for (let i = startPos; i < start; i++) {
        if (!canPlaceEmpty(currentState[i], mode)) {
          prefixOk = false
          break
        }
      }
      if (!prefixOk) break

      for (let i = startPos; i < start; i++) {
        arrangement[i] = 0
      }

      let blockOk = true
      for (let i = start; i < start + clue.count; i++) {
        if (!canPlaceFill(currentState[i], fillValue, mode)) {
          blockOk = false
          break
        }
      }
      if (!blockOk) continue

      for (let i = start; i < start + clue.count; i++) {
        arrangement[i] = fillValue
      }

      const gapPos = start + clue.count
      if (gap > 0 && gapPos < length) {
        if (!canPlaceEmpty(currentState[gapPos], mode)) {
          continue
        }
        arrangement[gapPos] = 0
      }

      const nextStart = gapPos + gap
      backtrack(clueIdx + 1, nextStart)

      if (earlyExit) return
    }
  }

  backtrack(0, 0)

  const results: LineResult[] = []
  for (let i = 0; i < length; i++) {
    if (canBeFilled[i] && !canBeEmpty[i]) {
      if (mode === 'color' && fillColorSet[i].size === 1) {
        const color = [...fillColorSet[i]][0]
        results.push({ pos: i, value: color, type: 'fill' })
      } else if (mode === 'bw') {
        results.push({ pos: i, value: 1, type: 'fill' })
      } else if (canBeFilled[i]) {
        results.push({ pos: i, value: fillColorSet[i].size > 0 ? [...fillColorSet[i]][0] : 1, type: 'fill' })
      }
    } else if (canBeEmpty[i] && !canBeFilled[i]) {
      results.push({ pos: i, value: 0, type: 'mark' })
    }
  }

  return results
}

function gridToNumeric(grid: Grid, mode: 'bw' | 'color'): number[][] {
  return grid.map((row) =>
    row.map((c) => {
      if (c === CellState.Empty) {
        return 0
      }
      if (c === CellState.Marked || c === CellState.AutoMarked) {
        return c as number
      }
      return c > 0 ? (mode === 'bw' ? 1 : c) : 0
    })
  )
}

export function useSolver() {
  const solving = ref(false)
  const solutions = ref<Grid[]>([])

  function autoFill(
    puzzle: Puzzle,
    currentGrid: Grid
  ): Array<{ row: number; col: number; value: number; type: 'fill' | 'mark' }> {
    const { rows, cols, rowClues, colClues, mode } = puzzle
    const results: Array<{ row: number; col: number; value: number; type: 'fill' | 'mark' }> = []

    const currentNumeric = gridToNumeric(currentGrid, mode)

    for (let r = 0; r < rows; r++) {
      const line = currentNumeric[r]
      const determined = solveLine(rowClues[r], cols, line, mode)
      for (const d of determined) {
        const current = currentNumeric[r][d.pos]
        const isMarked = current === CellState.Marked || current === CellState.AutoMarked
        const isAutoFilled = current === CellState.AutoFilled
        if (!isMarked && !isAutoFilled && current !== d.value) {
          const exists = results.some((res) => res.row === r && res.col === d.pos)
          if (!exists) {
            results.push({ row: r, col: d.pos, value: d.value, type: d.type })
          }
        }
      }
    }

    for (let c = 0; c < cols; c++) {
      const line = currentNumeric.map((r) => r[c])
      const determined = solveLine(colClues[c], rows, line, mode)
      for (const d of determined) {
        const current = currentNumeric[d.pos][c]
        const isMarked = current === CellState.Marked || current === CellState.AutoMarked
        const isAutoFilled = current === CellState.AutoFilled
        if (!isMarked && !isAutoFilled && current !== d.value) {
          const exists = results.some((res) => res.row === d.pos && res.col === c)
          if (!exists) {
            results.push({ row: d.pos, col: c, value: d.value, type: d.type })
          }
        }
      }
    }

    return results
  }

  function autoMark(
    puzzle: Puzzle,
    currentGrid: Grid
  ): Array<{ row: number; col: number; type: 'mark' }> {
    const determined = autoFill(puzzle, currentGrid)
    return determined
      .filter((d) => d.type === 'mark')
      .map((d) => ({ row: d.row, col: d.col, type: 'mark' as const }))
  }

  function getHint(
    puzzle: Puzzle,
    currentGrid: Grid
  ): { row: number; col: number; value: number; type: 'fill' | 'mark' } | null {
    const determined = autoFill(puzzle, currentGrid)
    if (determined.length === 0) return null

    const fillHints = determined.filter((d) => d.type === 'fill')
    if (fillHints.length > 0) return fillHints[0]

    return determined[0]
  }

  function solvePuzzle(
    puzzle: Puzzle,
    maxIterations: number = 200
  ): Grid | null {
    solving.value = true
    solutions.value = []

    const { rows, cols, mode } = puzzle
    const grid: Grid = Array.from({ length: rows }, () => Array(cols).fill(CellState.Empty))

    try {
      let changed = true
      let iterations = 0

      while (changed && iterations < maxIterations) {
        changed = false
        iterations++

        const determined = autoFill(puzzle, grid)

        for (const d of determined) {
          if (d.type === 'fill') {
            grid[d.row][d.col] = d.value as ColorCellState
          } else {
            grid[d.row][d.col] = CellState.AutoMarked
          }
          changed = true
        }
      }

      let solved = true
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const expected = puzzle.solution[r][c]
          const actual = grid[r][c]
          if (expected === 0) {
            if (actual !== CellState.Empty && actual !== CellState.AutoMarked) {
              solved = false
            }
          } else {
            const expectedVal = mode === 'bw' ? 1 : expected
            if (actual !== expectedVal && actual !== CellState.Filled && actual !== CellState.AutoFilled) {
              if (mode === 'bw' && (actual === CellState.Filled || actual === 1)) continue
              solved = false
            }
          }
        }
      }

      if (solved) {
        solutions.value = [grid.map((row) => [...row])]
        solving.value = false
        return grid
      }

      solving.value = false
      return null
    } catch {
      solving.value = false
      return null
    }
  }

  function isPuzzleSolvable(puzzle: Puzzle): boolean {
    const solution = solvePuzzle(puzzle, 300)
    return solution !== null
  }

  return {
    solving,
    solutions,
    solveLine,
    autoFill,
    autoMark,
    getHint,
    solvePuzzle,
    isPuzzleSolvable,
  }
}
