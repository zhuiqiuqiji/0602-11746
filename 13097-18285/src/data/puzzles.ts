import { BW_COLORS, FULL_COLORS, type ColorPalette } from './colors'

export interface ClueItem {
  count: number
  colorId: number
}

export interface Puzzle {
  id: string
  name: string
  rows: number
  cols: number
  mode: 'bw' | 'color'
  rowClues: ClueItem[][]
  colClues: ClueItem[][]
  solution: number[][]
  category: string
  difficulty: 'easy' | 'medium' | 'hard' | 'expert'
  rating: number
  author: string
  source: 'builtin' | 'community' | 'generated'
  createdAt: number
  colors?: ColorPalette[]
}

export enum CellState {
  Empty = 0,
  Filled = 1,
  Marked = -1,
  AutoFilled = -2,
  AutoMarked = -3,
  Hinted = -4,
}

export type ColorCellState = number

export interface HistoryAction {
  row: number
  col: number
  prevState: CellState | ColorCellState
  newState: CellState | ColorCellState
  source: 'manual' | 'auto' | 'hint'
}

export interface SaveData {
  puzzleId: string
  grid: (CellState | ColorCellState)[][]
  timer: number
  steps: number
  undoCount: number
  hintCount: number
  autoFillCount: number
  completed: boolean
  selectedColorId: number
}

function deriveCluesBW(line: number[]): ClueItem[] {
  const clues: ClueItem[] = []
  let count = 0
  for (const cell of line) {
    if (cell === 1) {
      count++
    } else if (count > 0) {
      clues.push({ count, colorId: 1 })
      count = 0
    }
  }
  if (count > 0) clues.push({ count, colorId: 1 })
  return clues.length > 0 ? clues : [{ count: 0, colorId: 1 }]
}

function deriveCluesColor(line: number[]): ClueItem[] {
  const clues: ClueItem[] = []
  let count = 0
  let lastColor = 0
  for (const cell of line) {
    if (cell > 0) {
      if (lastColor === 0 || lastColor === cell) {
        count++
        lastColor = cell
      } else {
        clues.push({ count, colorId: lastColor })
        count = 1
        lastColor = cell
      }
    } else if (count > 0) {
      clues.push({ count, colorId: lastColor })
      count = 0
      lastColor = 0
    }
  }
  if (count > 0) clues.push({ count, colorId: lastColor })
  return clues.length > 0 ? clues : [{ count: 0, colorId: 1 }]
}

function createPuzzle(
  id: string,
  name: string,
  solution: number[][],
  category: string,
  difficulty: 'easy' | 'medium' | 'hard' | 'expert',
  mode: 'bw' | 'color' = 'bw',
  colors?: ColorPalette[]
): Puzzle {
  const rows = solution.length
  const cols = solution[0].length
  const derive = mode === 'bw' ? deriveCluesBW : deriveCluesColor
  const rowClues = solution.map((row) => derive(row))
  const colClues: ClueItem[][] = []
  for (let c = 0; c < cols; c++) {
    const column = solution.map((row) => row[c])
    colClues.push(derive(column))
  }
  return {
    id,
    name,
    rows,
    cols,
    mode,
    rowClues,
    colClues,
    solution,
    category,
    difficulty,
    rating: 0,
    author: '系统',
    source: 'builtin',
    createdAt: Date.now(),
    colors,
  }
}

function generateGeometricPattern(
  rows: number,
  cols: number,
  type: string,
  colorCount: number = 2
): number[][] {
  const grid: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0))
  const centerR = Math.floor(rows / 2)
  const centerC = Math.floor(cols / 2)
  const minDim = Math.min(rows, cols)

  switch (type) {
    case 'heart': {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c - centerC) / (cols / 2)
          const y = (r - centerR + 0.3) / (rows / 2)
          const heart = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y
          if (heart < 0) grid[r][c] = 1
        }
      }
      break
    }
    case 'diamond': {
      const maxDist = Math.floor(minDim / 2)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dist = Math.abs(r - centerR) + Math.abs(c - centerC)
          if (dist <= maxDist) grid[r][c] = 1
        }
      }
      break
    }
    case 'circle': {
      const radius = Math.floor(minDim / 2) - 0.5
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const dist = Math.sqrt(Math.pow(r - centerR, 2) + Math.pow(c - centerC, 2))
          if (dist <= radius) grid[r][c] = 1
        }
      }
      break
    }
    case 'square': {
      const size = Math.floor(minDim * 0.7)
      const startR = centerR - Math.floor(size / 2)
      const startC = centerC - Math.floor(size / 2)
      for (let r = startR; r < startR + size && r < rows; r++) {
        for (let c = startC; c < startC + size && c < cols; c++) {
          if (r >= 0 && c >= 0) grid[r][c] = 1
        }
      }
      break
    }
    case 'cross': {
      const thickness = Math.max(1, Math.floor(minDim / 5))
      for (let i = 0; i < thickness; i++) {
        if (centerR - i >= 0) grid[centerR - i].fill(1)
        if (centerR + i < rows) grid[centerR + i].fill(1)
        for (let r = 0; r < rows; r++) {
          if (centerC - i >= 0) grid[r][centerC - i] = 1
          if (centerC + i < cols) grid[r][centerC + i] = 1
        }
      }
      break
    }
    case 'checker': {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c) % 2 === 0) grid[r][c] = 1
        }
      }
      break
    }
    case 'arrow': {
      for (let r = 0; r < rows; r++) {
        const offset = Math.abs(r - centerR)
        const start = centerC - offset
        const end = centerC + offset
        for (let c = start; c <= end; c++) {
          if (c >= 0 && c < cols) grid[r][c] = 1
        }
      }
      break
    }
    case 'star': {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (r === centerR || c === centerC) grid[r][c] = 1
          const diag1 = Math.abs(r - centerR) === Math.abs(c - centerC)
          const diag2 = r + c === centerR + centerC - 1
          const inSmall = Math.abs(r - centerR) <= 1 && Math.abs(c - centerC) <= 1
          if (diag1 || diag2 || inSmall) grid[r][c] = 1
        }
      }
      break
    }
    case 'frame': {
      const border = Math.max(1, Math.floor(minDim / 6))
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (r < border || r >= rows - border || c < border || c >= cols - border) {
            grid[r][c] = 1
          }
        }
      }
      break
    }
    case 'pyramid': {
      for (let r = 0; r < rows; r++) {
        const fill = Math.ceil((cols * (r + 1)) / rows)
        const start = Math.floor((cols - fill) / 2)
        for (let c = start; c < start + fill && c < cols; c++) {
          if (c >= 0) grid[r][c] = 1
        }
      }
      break
    }
    default: {
      const density = 0.3 + Math.random() * 0.3
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (Math.random() < density) grid[r][c] = 1
        }
      }
    }
  }

  if (colorCount > 2) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] === 1) {
          const dist = Math.sqrt(Math.pow(r - centerR, 2) + Math.pow(c - centerC, 2))
          const maxDist = Math.sqrt(Math.pow(centerR, 2) + Math.pow(centerC, 2))
          const zone = Math.ceil((dist / maxDist) * (colorCount - 1))
          grid[r][c] = Math.max(1, Math.min(colorCount, zone + 1))
        }
      }
    }
  }

  return grid
}

const geometricTypes = [
  'heart', 'diamond', 'circle', 'square', 'cross',
  'checker', 'arrow', 'star', 'frame', 'pyramid'
]

const patternNames = [
  '爱心', '钻石', '圆环', '方块', '十字', '棋盘', '箭头', '星星', '边框', '金字塔',
  '波浪', '闪电', '山峰', '树木', '房屋', '云朵', '月牙', '太阳', '花朵', '树叶',
  '小鱼', '小鸟', '猫咪', '小狗', '兔子', '小熊', '蝴蝶', '蜜蜂', '苹果', '西瓜',
  '雨伞', '礼物', '灯泡', '钥匙', '时钟', '放大镜', '火箭', '飞船', '坦克', '飞机'
]

const sizePresets: { size: number; difficulty: 'easy' | 'medium' | 'hard' | 'expert' }[] = [
  { size: 5, difficulty: 'easy' },
  { size: 6, difficulty: 'easy' },
  { size: 7, difficulty: 'easy' },
  { size: 8, difficulty: 'medium' },
  { size: 9, difficulty: 'medium' },
  { size: 10, difficulty: 'medium' },
  { size: 12, difficulty: 'hard' },
  { size: 15, difficulty: 'hard' },
  { size: 18, difficulty: 'expert' },
  { size: 20, difficulty: 'expert' },
]

const manualPuzzles: [string, string, number[][], string, 'easy' | 'medium' | 'hard' | 'expert', 'bw' | 'color'][] = [
  ['p01', '爱心', [[0,1,0,1,0],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]], '几何', 'easy', 'bw'],
  ['p02', '十字', [[0,0,1,0,0],[0,0,1,0,0],[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0]], '几何', 'easy', 'bw'],
  ['p03', '钻石', [[0,0,1,0,0],[0,1,1,1,0],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]], '几何', 'easy', 'bw'],
  ['p04', '箭头', [[0,0,1,0,0],[0,1,1,0,0],[1,1,1,1,1],[0,1,1,0,0],[0,0,1,0,0]], '几何', 'easy', 'bw'],
  ['p05', '雨伞', [[0,1,1,1,0],[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,1,1,0,0]], '物品', 'easy', 'bw'],
  ['p06', '小屋', [[0,0,1,0,0,0,0],[0,1,1,1,0,0,0],[1,1,1,1,1,0,0],[1,1,1,1,1,1,0],[1,1,0,0,1,1,1],[1,1,0,0,1,1,1],[1,1,1,1,1,1,1]], '建筑', 'medium', 'bw'],
  ['p07', '猫咪', [[1,0,0,0,0,0,1],[1,1,0,0,0,1,1],[1,1,1,1,1,1,1],[1,0,1,1,1,0,1],[1,1,1,1,1,1,1],[0,1,0,1,0,1,0],[0,0,1,1,1,0,0]], '动物', 'medium', 'bw'],
  ['p08', '星星', [[0,0,0,1,0,0,0],[0,0,1,1,1,0,0],[1,1,1,1,1,1,1],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0],[0,1,1,0,1,1,0],[1,1,0,0,0,1,1]], '几何', 'medium', 'bw'],
  ['p09', '花朵', [[0,0,1,1,1,0,0],[0,1,1,1,1,1,0],[1,1,0,1,0,1,1],[1,1,1,1,1,1,1],[1,1,0,1,0,1,1],[0,1,1,1,1,1,0],[0,0,1,1,1,0,0]], '自然', 'medium', 'bw'],
  ['p10', '小鱼', [[0,0,0,0,1,1,0],[0,0,0,1,1,1,1],[1,1,1,1,1,1,1],[1,1,1,1,1,1,0],[1,1,1,1,1,1,1],[0,0,0,1,1,1,1],[0,0,0,0,1,1,0]], '动物', 'medium', 'bw'],
  ['p11', '火箭', [[0,0,0,0,1,0,0,0,0],[0,0,0,1,1,1,0,0,0],[0,0,0,1,1,1,0,0,0],[0,0,1,1,1,1,1,0,0],[0,0,1,1,1,1,1,0,0],[0,1,1,0,1,0,1,1,0],[0,1,1,1,1,1,1,1,0],[1,1,0,1,1,1,0,1,1],[1,0,0,0,1,0,0,0,1]], '科技', 'hard', 'bw'],
  ['p12', '城堡', [[1,0,1,0,1,0,1,0,1],[1,1,1,1,1,1,1,1,1],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,1,0],[0,1,1,1,1,1,1,1,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,1,0],[0,1,1,1,0,1,1,1,0],[0,1,1,1,1,1,1,1,0]], '建筑', 'hard', 'bw'],
]

function generateColorPuzzle(
  rows: number,
  cols: number,
  type: string,
  colorCount: number
): number[][] {
  const grid = generateGeometricPattern(rows, cols, type, colorCount)
  return grid
}

function generateBulkPuzzles(): Puzzle[] {
  const puzzles: Puzzle[] = []
  let idCounter = 100

  for (const preset of sizePresets) {
    const { size, difficulty } = preset
    const category = difficulty === 'easy' ? '入门' : difficulty === 'medium' ? '进阶' : difficulty === 'hard' ? '挑战' : '大师'

    for (let i = 0; i < 10; i++) {
      const typeIndex = (idCounter + i) % geometricTypes.length
      const nameIndex = idCounter % patternNames.length
      const type = geometricTypes[typeIndex]
      const name = `${patternNames[nameIndex]}·${size}×${size}`
      const id = `pg_${idCounter}`
      const solution = generateGeometricPattern(size, size, type)
      const puzzle = createPuzzle(id, name, solution, category, difficulty, 'bw')
      puzzles.push(puzzle)
      idCounter++
    }

    for (let i = 0; i < 5; i++) {
      const typeIndex = (idCounter + i) % geometricTypes.length
      const nameIndex = idCounter % patternNames.length
      const colorCount = Math.min(5, 2 + Math.floor(idCounter / 20))
      const type = geometricTypes[typeIndex]
      const name = `彩${patternNames[nameIndex]}·${size}×${size}`
      const id = `pc_${idCounter}`
      const solution = generateColorPuzzle(size, size, type, colorCount)
      const puzzle = createPuzzle(id, name, solution, `彩${category}`, difficulty, 'color', FULL_COLORS.slice(0, colorCount + 1))
      puzzles.push(puzzle)
      idCounter++
    }

    if (size >= 8) {
      for (let i = 0; i < 3; i++) {
        const name = `随机${size}×${size}-${i + 1}`
        const id = `pr_${idCounter}`
        const solution = generateGeometricPattern(size, size, 'random')
        const puzzle = createPuzzle(id, name, solution, category, difficulty, 'bw')
        puzzles.push(puzzle)
        idCounter++
      }
    }
  }

  for (let size = 25; size <= 50; size += 5) {
    for (let i = 0; i < 3; i++) {
      const type = geometricTypes[(idCounter + i) % geometricTypes.length]
      const name = `大师${size}×${size}-${i + 1}`
      const id = `px_${idCounter}`
      const solution = generateGeometricPattern(size, size, type)
      const puzzle = createPuzzle(id, name, solution, '大师', 'expert', 'bw')
      puzzles.push(puzzle)
      idCounter++
    }
  }

  return puzzles
}

const builtinPuzzles: Puzzle[] = [
  ...manualPuzzles.map(([id, name, solution, category, difficulty, mode]) =>
    createPuzzle(id, name, solution, category, difficulty, mode, mode === 'color' ? FULL_COLORS : undefined)
  ),
  ...generateBulkPuzzles(),
]

export const puzzles: Puzzle[] = builtinPuzzles
export const puzzlesCount = builtinPuzzles.length

export function getPuzzleById(id: string): Puzzle | undefined {
  return puzzles.find((p) => p.id === id)
}

export function getLineClues(line: (CellState | ColorCellState)[], mode: 'bw' | 'color' = 'bw'): ClueItem[] {
  const numericLine = line.map((c) => (c > 0 ? (mode === 'bw' ? 1 : c) : 0))
  return mode === 'bw' ? deriveCluesBW(numericLine) : deriveCluesColor(numericLine)
}

export function isLineMatched(
  currentLine: (CellState | ColorCellState)[],
  expectedClues: ClueItem[],
  mode: 'bw' | 'color' = 'bw'
): boolean {
  const currentClues = getLineClues(currentLine, mode)
  if (currentClues.length !== expectedClues.length) return false
  return currentClues.every(
    (v, i) => v.count === expectedClues[i].count && v.colorId === expectedClues[i].colorId
  )
}

export function isCellFilled(state: CellState | ColorCellState): boolean {
  return typeof state === 'number' && state > 0
}

export function isCellMarked(state: CellState | ColorCellState): boolean {
  return state === CellState.Marked || state === CellState.AutoMarked
}

export { createPuzzle }
