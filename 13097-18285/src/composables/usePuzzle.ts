import { ref, computed } from 'vue'
import {
  CellState,
  type Puzzle,
  type ClueItem,
  type ColorCellState,
  isLineMatched,
  getLineClues,
  isCellFilled,
  isCellMarked,
} from '@/data/puzzles'
import { getColor } from '@/data/colors'

export function usePuzzle() {
  const currentPuzzle = ref<Puzzle | null>(null)
  const grid = ref<(CellState | ColorCellState)[][]>([])
  const mode = ref<'fill' | 'mark'>('fill')
  const selectedColorId = ref<number>(1)
  const hintCell = ref<{ row: number; col: number } | null>(null)

  const puzzleMode = computed<'bw' | 'color'>(() => currentPuzzle.value?.mode || 'bw')
  const isColorMode = computed(() => puzzleMode.value === 'color')

  const rowMatched = computed<boolean[]>(() => {
    if (!currentPuzzle.value) return []
    return currentPuzzle.value.rowClues.map((clues, r) =>
      isLineMatched(grid.value[r], clues, puzzleMode.value)
    )
  })

  const colMatched = computed<boolean[]>(() => {
    if (!currentPuzzle.value) return []
    return currentPuzzle.value.colClues.map((clues, c) => {
      const column = grid.value.map((row) => row[c])
      return isLineMatched(column, clues, puzzleMode.value)
    })
  })

  const completedRows = computed(() => rowMatched.value.filter(Boolean).length)
  const completedCols = computed(() => colMatched.value.filter(Boolean).length)
  const totalLines = computed(() => {
    if (!currentPuzzle.value) return 1
    return currentPuzzle.value.rows + currentPuzzle.value.cols
  })
  const completedLines = computed(() => completedRows.value + completedCols.value)
  const progress = computed(() => {
    if (totalLines.value === 0) return 0
    return Math.round((completedLines.value / totalLines.value) * 100)
  })

  const isCompleted = computed(() => {
    if (!currentPuzzle.value) return false
    return (
      rowMatched.value.every(Boolean) && colMatched.value.every(Boolean)
    )
  })

  const currentColors = computed(() => currentPuzzle.value?.colors)

  function loadPuzzle(puzzle: Puzzle) {
    currentPuzzle.value = puzzle
    grid.value = Array.from({ length: puzzle.rows }, () =>
      Array(puzzle.cols).fill(CellState.Empty)
    )
    mode.value = 'fill'
    selectedColorId.value = 1
    hintCell.value = null
  }

  function setGridState(
    row: number,
    col: number,
    state: CellState | ColorCellState
  ) {
    if (
      row < 0 ||
      row >= grid.value.length ||
      col < 0 ||
      col >= grid.value[0].length
    )
      return
    grid.value[row][col] = state
  }

  function getCellColorHex(state: CellState | ColorCellState): string | null {
    if (isCellFilled(state) && typeof state === 'number' && state > 0) {
      const colorId = isColorMode.value ? state : 1
      return getColor(colorId).hex
    }
    return null
  }

  function getRowClueState(rowIndex: number): ClueItem[] {
    if (!grid.value[rowIndex]) return []
    return getLineClues(grid.value[rowIndex], puzzleMode.value)
  }

  function getColClueState(colIndex: number): ClueItem[] {
    const column = grid.value.map((row) => row[colIndex])
    return getLineClues(column, puzzleMode.value)
  }

  function toggleMode() {
    mode.value = mode.value === 'fill' ? 'mark' : 'fill'
  }

  function setSelectedColor(colorId: number) {
    selectedColorId.value = colorId
  }

  function clearHint() {
    hintCell.value = null
  }

  function setHint(row: number, col: number) {
    hintCell.value = { row, col }
  }

  function reset() {
    if (!currentPuzzle.value) return
    loadPuzzle(currentPuzzle.value)
  }

  return {
    currentPuzzle,
    grid,
    mode,
    selectedColorId,
    hintCell,
    puzzleMode,
    isColorMode,
    rowMatched,
    colMatched,
    completedRows,
    completedCols,
    totalLines,
    completedLines,
    progress,
    isCompleted,
    currentColors,
    loadPuzzle,
    setGridState,
    getCellColorHex,
    getRowClueState,
    getColClueState,
    toggleMode,
    setSelectedColor,
    clearHint,
    setHint,
    reset,
  }
}
