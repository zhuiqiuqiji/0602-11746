import { ref, computed, watch, onBeforeUnmount } from 'vue'
import {
  CellState,
  type Puzzle,
  type SaveData,
  type HistoryAction,
  puzzles,
  getPuzzleById,
  isCellFilled,
  isCellMarked,
} from '@/data/puzzles'
import { usePuzzle } from './usePuzzle'
import { useHistory } from './useHistory'
import { useSolver } from './useSolver'

const STORAGE_SAVES = 'nonogram_saves'
const STORAGE_COMPLETED = 'nonogram_completed'

export function useGame() {
  const {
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
    toggleMode,
    setSelectedColor,
    clearHint,
    setHint,
  } = usePuzzle()

  const { history, push: pushHistory, pop: popHistory, clear: clearHistory, pushBatch, canUndo: canUndoFn } = useHistory()
  const { autoFill, autoMark: solverAutoMark, getHint } = useSolver()

  const canUndo = computed(() => canUndoFn())

  const currentLevelId = ref<string>(puzzles[0].id)
  const timer = ref(0)
  const steps = ref(0)
  const undoCount = ref(0)
  const hintCount = ref(0)
  const autoFillCount = ref(0)
  const isPlaying = ref(false)
  const showCompletion = ref(false)
  const zoomLevel = ref(1)
  let timerInterval: ReturnType<typeof setInterval> | null = null

  const completedLevels = ref<Set<string>>(new Set())
  const allPuzzles = puzzles

  const isDragging = ref(false)
  const dragAction = ref<'fill' | 'mark' | 'unfill' | 'unmark' | null>(null)
  const dragBatch = ref<HistoryAction[]>([])

  const currentPuzzleIndex = computed(() =>
    puzzles.findIndex((p) => p.id === currentLevelId.value)
  )

  const hasNextLevel = computed(() =>
    currentPuzzleIndex.value < puzzles.length - 1
  )

  const cellSize = computed(() => {
    if (!currentPuzzle.value) return 32
    const size = Math.max(currentPuzzle.value.rows, currentPuzzle.value.cols)
    if (size <= 5) return 48
    if (size <= 7) return 40
    if (size <= 10) return 32
    if (size <= 15) return 24
    if (size <= 25) return 20
    if (size <= 35) return 16
    return 14
  })

  function loadSavedData() {
    try {
      const saved = localStorage.getItem(STORAGE_COMPLETED)
      if (saved) {
        const ids: string[] = JSON.parse(saved)
        completedLevels.value = new Set(ids)
      }
    } catch {
      /* ignore */
    }
  }

  function saveCompletedLevel(id: string) {
    completedLevels.value.add(id)
    try {
      localStorage.setItem(
        STORAGE_COMPLETED,
        JSON.stringify([...completedLevels.value])
      )
    } catch {
      /* ignore */
    }
  }

  function saveCurrentProgress() {
    if (!currentPuzzle.value) return
    const data: SaveData = {
      puzzleId: currentPuzzle.value.id,
      grid: grid.value.map((row) => [...row]),
      timer: timer.value,
      steps: steps.value,
      undoCount: undoCount.value,
      hintCount: hintCount.value,
      autoFillCount: autoFillCount.value,
      completed: isCompleted.value,
      selectedColorId: selectedColorId.value,
    }
    try {
      const saves = getSavesMap()
      saves[currentPuzzle.value.id] = data
      localStorage.setItem(STORAGE_SAVES, JSON.stringify(saves))
    } catch {
      /* ignore */
    }
  }

  function getSavesMap(): Record<string, SaveData> {
    try {
      const raw = localStorage.getItem(STORAGE_SAVES)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  }

  function loadSavedProgress(puzzleId: string): SaveData | null {
    const saves = getSavesMap()
    return saves[puzzleId] || null
  }

  function startTimer() {
    stopTimer()
    timerInterval = setInterval(() => {
      timer.value++
    }, 1000)
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval)
      timerInterval = null
    }
  }

  function cleanup() {
    stopTimer()
    saveCurrentProgress()
  }

  function selectLevel(puzzleId: string) {
    saveCurrentProgress()
    stopTimer()
    currentLevelId.value = puzzleId
    const puzzle = getPuzzleById(puzzleId)
    if (!puzzle) return

    const saved = loadSavedProgress(puzzleId)
    if (saved && !saved.completed) {
      currentPuzzle.value = puzzle
      grid.value = saved.grid.map((row) => [...row])
      timer.value = saved.timer
      steps.value = saved.steps
      undoCount.value = saved.undoCount
      hintCount.value = saved.hintCount || 0
      autoFillCount.value = saved.autoFillCount || 0
      selectedColorId.value = saved.selectedColorId || 1
      mode.value = 'fill'
    } else {
      loadPuzzle(puzzle)
      timer.value = 0
      steps.value = 0
      undoCount.value = 0
      hintCount.value = 0
      autoFillCount.value = 0
    }

    clearHistory()
    isPlaying.value = true
    showCompletion.value = false
    zoomLevel.value = 1
    startTimer()
  }

  function loadExternalPuzzle(puzzle: Puzzle) {
    saveCurrentProgress()
    stopTimer()
    currentPuzzle.value = puzzle
    loadPuzzle(puzzle)
    timer.value = 0
    steps.value = 0
    undoCount.value = 0
    hintCount.value = 0
    autoFillCount.value = 0
    clearHistory()
    isPlaying.value = true
    showCompletion.value = false
    zoomLevel.value = 1
    startTimer()
  }

  function computeCellAction(row: number, col: number): { next: CellState | number; action: 'fill' | 'mark' | 'unfill' | 'unmark' } | null {
    if (!currentPuzzle.value || isCompleted.value) return null

    const prev = grid.value[row][col]

    if (mode.value === 'fill') {
      if (isColorMode.value) {
        const isCurrentlySelectedColor = typeof prev === 'number' && prev === selectedColorId.value && prev > 0
        if (isCurrentlySelectedColor) {
          return { next: CellState.Empty, action: 'unfill' }
        } else {
          return { next: selectedColorId.value, action: 'fill' }
        }
      } else {
        const isFilled = isCellFilled(prev)
        if (isFilled) {
          return { next: CellState.Empty, action: 'unfill' }
        } else {
          return { next: CellState.Filled, action: 'fill' }
        }
      }
    } else {
      if (isCellMarked(prev)) {
        return { next: CellState.Empty, action: 'unmark' }
      } else {
        return { next: CellState.Marked, action: 'mark' }
      }
    }
  }

  function handleCellClick(row: number, col: number) {
    const result = computeCellAction(row, col)
    if (!result) return

    const prev = grid.value[row][col]
    grid.value[row][col] = result.next
    pushHistory({ row, col, prevState: prev, newState: result.next, source: 'manual' })
    steps.value++
    clearHint()
  }

  function handleRightClick(row: number, col: number) {
    if (!currentPuzzle.value || isCompleted.value) return

    const prev = grid.value[row][col]
    const next = isCellMarked(prev) ? CellState.Empty : CellState.Marked

    grid.value[row][col] = next
    pushHistory({ row, col, prevState: prev, newState: next, source: 'manual' })
    steps.value++
    clearHint()
  }

  function startDrag(row: number, col: number) {
    if (!currentPuzzle.value || isCompleted.value) return

    const result = computeCellAction(row, col)
    if (!result) return

    isDragging.value = true
    dragAction.value = result.action
    dragBatch.value = []

    const prev = grid.value[row][col]
    grid.value[row][col] = result.next
    dragBatch.value.push({ row, col, prevState: prev, newState: result.next, source: 'manual' })
    steps.value++
    clearHint()
  }

  function continueDrag(row: number, col: number) {
    if (!isDragging.value || !dragAction.value) return
    if (!currentPuzzle.value || isCompleted.value) return

    const alreadyInBatch = dragBatch.value.some((a) => a.row === row && a.col === col)
    if (alreadyInBatch) return

    const prev = grid.value[row][col]

    let next: CellState | number
    switch (dragAction.value) {
      case 'fill':
        if (isColorMode.value) {
          next = selectedColorId.value
        } else {
          next = CellState.Filled
        }
        break
      case 'unfill':
        next = CellState.Empty
        break
      case 'mark':
        next = CellState.Marked
        break
      case 'unmark':
        next = CellState.Empty
        break
      default:
        return
    }

    if (prev === next) return
    if (dragAction.value === 'fill' && isCellFilled(prev)) return
    if (dragAction.value === 'mark' && isCellMarked(prev)) return
    if (dragAction.value === 'unfill' && !isCellFilled(prev)) return
    if (dragAction.value === 'unmark' && !isCellMarked(prev)) return

    grid.value[row][col] = next
    dragBatch.value.push({ row, col, prevState: prev, newState: next, source: 'manual' })
    steps.value++
  }

  function endDrag() {
    if (!isDragging.value) return

    if (dragBatch.value.length > 0) {
      pushBatch(dragBatch.value)
    }

    isDragging.value = false
    dragAction.value = null
    dragBatch.value = []
  }

  function undo() {
    const action = popHistory()
    if (!action) return
    grid.value[action.row][action.col] = action.prevState
    undoCount.value++
    steps.value++
  }

  function resetPuzzle() {
    if (!currentPuzzle.value) return
    const puzzle = currentPuzzle.value
    loadPuzzle(puzzle)
    clearHistory()
    timer.value = 0
    steps.value = 0
    undoCount.value = 0
    hintCount.value = 0
    autoFillCount.value = 0
    showCompletion.value = false
    zoomLevel.value = 1
    startTimer()
  }

  function closeCompletion() {
    showCompletion.value = false
  }

  function nextLevel() {
    const nextIdx = currentPuzzleIndex.value + 1
    if (nextIdx < puzzles.length) {
      selectLevel(puzzles[nextIdx].id)
    }
  }

  function doAutoFill() {
    if (!currentPuzzle.value || isCompleted.value) return

    const determined = autoFill(currentPuzzle.value, grid.value)
    if (determined.length === 0) return

    const actions: HistoryAction[] = []
    for (const d of determined) {
      const prev = grid.value[d.row][d.col]
      let next: CellState | number
      if (d.type === 'fill') {
        next = d.value
      } else {
        next = CellState.AutoMarked
      }
      if (prev !== next) {
        grid.value[d.row][d.col] = next
        actions.push({ row: d.row, col: d.col, prevState: prev, newState: next, source: 'auto' })
      }
    }

    if (actions.length > 0) {
      pushBatch(actions)
      autoFillCount.value++
      steps.value += actions.length
    }
    clearHint()
  }

  function doAutoMark() {
    if (!currentPuzzle.value || isCompleted.value) return

    const marks = solverAutoMark(currentPuzzle.value, grid.value)
    if (marks.length === 0) return

    const actions: HistoryAction[] = []
    for (const m of marks) {
      const prev = grid.value[m.row][m.col]
      if (prev !== CellState.AutoMarked && prev !== CellState.Marked) {
        grid.value[m.row][m.col] = CellState.AutoMarked
        actions.push({ row: m.row, col: m.col, prevState: prev, newState: CellState.AutoMarked, source: 'auto' })
      }
    }

    if (actions.length > 0) {
      pushBatch(actions)
      autoFillCount.value++
      steps.value += actions.length
    }
    clearHint()
  }

  function doHint() {
    if (!currentPuzzle.value || isCompleted.value) return

    const hint = getHint(currentPuzzle.value, grid.value)
    if (!hint) return

    setHint(hint.row, hint.col)
    hintCount.value++

    setTimeout(() => {
      clearHint()
    }, 3000)
  }

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  function zoomIn() {
    if (zoomLevel.value < 2) zoomLevel.value = Math.min(2, zoomLevel.value + 0.25)
  }

  function zoomOut() {
    if (zoomLevel.value > 0.5) zoomLevel.value = Math.max(0.5, zoomLevel.value - 0.25)
  }

  function resetZoom() {
    zoomLevel.value = 1
  }

  watch(isCompleted, (val) => {
    if (val && currentPuzzle.value) {
      stopTimer()
      saveCompletedLevel(currentPuzzle.value.id)
      saveCurrentProgress()
      setTimeout(() => {
        showCompletion.value = true
      }, 300)
    }
  })

  watch(
    () => [grid.value.map((row) => [...row]), timer.value, steps.value, undoCount.value],
    () => {
      if (isPlaying.value && !isCompleted.value) {
        saveCurrentProgress()
      }
    },
    { deep: true }
  )

  loadSavedData()

  return {
    currentLevelId,
    currentPuzzle,
    grid,
    mode,
    selectedColorId,
    hintCell,
    puzzleMode,
    isColorMode,
    timer,
    steps,
    undoCount,
    hintCount,
    autoFillCount,
    isPlaying,
    showCompletion,
    isCompleted,
    rowMatched,
    colMatched,
    completedRows,
    completedCols,
    totalLines,
    completedLines,
    progress,
    completedLevels,
    currentColors,
    allPuzzles,
    currentPuzzleIndex,
    hasNextLevel,
    canUndo,
    zoomLevel,
    cellSize,
    isDragging,
    selectLevel,
    loadExternalPuzzle,
    handleCellClick,
    handleRightClick,
    startDrag,
    continueDrag,
    endDrag,
    undo,
    resetPuzzle,
    closeCompletion,
    nextLevel,
    toggleMode,
    setSelectedColor,
    doAutoFill,
    doAutoMark,
    doHint,
    formatTime,
    saveCurrentProgress,
    zoomIn,
    zoomOut,
    resetZoom,
    cleanup,
  }
}
