import { ref, computed } from 'vue'
import type { ColorPalette } from '@/data/colors'
import { FULL_COLORS, BW_COLORS } from '@/data/colors'

interface EditorAction {
  type: 'draw' | 'fill' | 'clear' | 'resize'
  cells: Array<{ row: number; col: number; prev: number; next: number }>
}

export function useEditor() {
  const rows = ref(10)
  const cols = ref(10)
  const mode = ref<'bw' | 'color'>('bw')
  const canvas = ref<number[][]>([])
  const selectedColor = ref(1)
  const selectedTool = ref<'pen' | 'eraser' | 'fill' | 'picker'>('pen')
  const isDrawing = ref(false)
  const history = ref<EditorAction[]>([])
  const redoStack = ref<EditorAction[]>([])

  const colors = computed<ColorPalette[]>(() =>
    mode.value === 'bw' ? BW_COLORS : FULL_COLORS
  )

  function initCanvas(newRows?: number, newCols?: number) {
    const r = newRows || rows.value
    const c = newCols || cols.value
    rows.value = r
    cols.value = c
    canvas.value = Array.from({ length: r }, () => Array(c).fill(0))
    history.value = []
    redoStack.value = []
  }

  function setCell(row: number, col: number, color: number) {
    if (row < 0 || row >= rows.value || col < 0 || col >= cols.value) return
    if (canvas.value[row][col] === color) return

    const prev = canvas.value[row][col]
    canvas.value[row][col] = color
    return { row, col, prev, next: color }
  }

  function floodFill(startRow: number, startCol: number, targetColor: number) {
    const startColor = canvas.value[startRow][startCol]
    if (startColor === targetColor) return []

    const stack: Array<[number, number]> = [[startRow, startCol]]
    const visited = new Set<string>()
    const changes: Array<{ row: number; col: number; prev: number; next: number }> = []

    while (stack.length > 0) {
      const [r, c] = stack.pop()!
      const key = `${r},${c}`
      if (visited.has(key)) continue
      if (r < 0 || r >= rows.value || c < 0 || c >= cols.value) continue
      if (canvas.value[r][c] !== startColor) continue

      visited.add(key)
      changes.push({ row: r, col: c, prev: startColor, next: targetColor })
      canvas.value[r][c] = targetColor

      stack.push([r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1])
    }

    return changes
  }

  function applyTool(row: number, col: number) {
    let changes: Array<{ row: number; col: number; prev: number; next: number }> = []

    switch (selectedTool.value) {
      case 'pen': {
        const change = setCell(row, col, selectedColor.value)
        if (change) changes = [change]
        break
      }
      case 'eraser': {
        const change = setCell(row, col, 0)
        if (change) changes = [change]
        break
      }
      case 'fill': {
        changes = floodFill(row, col, selectedColor.value)
        break
      }
      case 'picker': {
        const color = canvas.value[row][col]
        if (color > 0) selectedColor.value = color
        break
      }
    }

    if (changes.length > 0) {
      history.value.push({ type: selectedTool.value === 'fill' ? 'fill' : 'draw', cells: changes })
      redoStack.value = []
    }
  }

  function undo() {
    const action = history.value.pop()
    if (!action) return

    const redoChanges: Array<{ row: number; col: number; prev: number; next: number }> = []
    for (const change of action.cells) {
      canvas.value[change.row][change.col] = change.prev
      redoChanges.push({ ...change, prev: change.next, next: change.prev })
    }
    redoStack.value.push({ ...action, cells: redoChanges })
  }

  function redo() {
    const action = redoStack.value.pop()
    if (!action) return

    const undoChanges: Array<{ row: number; col: number; prev: number; next: number }> = []
    for (const change of action.cells) {
      canvas.value[change.row][change.col] = change.next
      undoChanges.push({ ...change, prev: change.next, next: change.prev })
    }
    history.value.push({ ...action, cells: undoChanges })
  }

  function clearCanvas() {
    const changes: Array<{ row: number; col: number; prev: number; next: number }> = []
    for (let r = 0; r < rows.value; r++) {
      for (let c = 0; c < cols.value; c++) {
        if (canvas.value[r][c] !== 0) {
          changes.push({ row: r, col: c, prev: canvas.value[r][c], next: 0 })
          canvas.value[r][c] = 0
        }
      }
    }
    if (changes.length > 0) {
      history.value.push({ type: 'clear', cells: changes })
      redoStack.value = []
    }
  }

  function resize(newRows: number, newCols: number) {
    if (newRows === rows.value && newCols === cols.value) return
    if (newRows < 5 || newRows > 50 || newCols < 5 || newCols > 50) return

    const oldCanvas = canvas.value.map((row) => [...row])
    const oldRows = rows.value
    const oldCols = cols.value

    initCanvas(newRows, newCols)

    const minRows = Math.min(oldRows, newRows)
    const minCols = Math.min(oldCols, newCols)
    const changes: Array<{ row: number; col: number; prev: number; next: number }> = []

    for (let r = 0; r < minRows; r++) {
      for (let c = 0; c < minCols; c++) {
        const oldVal = oldCanvas[r][c]
        if (oldVal !== 0) {
          canvas.value[r][c] = oldVal
          changes.push({ row: r, col: c, prev: 0, next: oldVal })
        }
      }
    }

    if (changes.length > 0) {
      history.value.push({ type: 'resize', cells: changes })
      redoStack.value = []
    }
  }

  function setMode(newMode: 'bw' | 'color') {
    if (mode.value === newMode) return
    mode.value = newMode
    if (newMode === 'bw' && selectedColor.value > 1) {
      selectedColor.value = 1
    }
  }

  function loadPattern(pattern: number[][]) {
    rows.value = pattern.length
    cols.value = pattern[0].length
    canvas.value = pattern.map((row) => [...row])
    history.value = []
    redoStack.value = []
  }

  function exportPattern(): number[][] {
    return canvas.value.map((row) => [...row])
  }

  function getFilledCount(): number {
    return canvas.value.flat().filter((c) => c > 0).length
  }

  initCanvas()

  return {
    rows,
    cols,
    mode,
    canvas,
    selectedColor,
    selectedTool,
    isDrawing,
    colors,
    canUndo: computed(() => history.value.length > 0),
    canRedo: computed(() => redoStack.value.length > 0),
    initCanvas,
    applyTool,
    undo,
    redo,
    clearCanvas,
    resize,
    setMode,
    setCell,
    loadPattern,
    exportPattern,
    getFilledCount,
  }
}
