<script setup lang="ts">
import { computed } from 'vue'
import {
  CellState,
  type Puzzle,
  type ClueItem,
  type ColorCellState,
  isCellFilled,
  isCellMarked,
} from '@/data/puzzles'
import { getColor, getContrastText } from '@/data/colors'

const props = defineProps<{
  puzzle: Puzzle
  grid: (CellState | ColorCellState)[][]
  rowMatched: boolean[]
  colMatched: boolean[]
  mode: 'fill' | 'mark'
  hintCell?: { row: number; col: number } | null
  zoomLevel?: number
  isColorMode?: boolean
  selectedColorId?: number
}>()

const emit = defineEmits<{
  cellClick: [row: number, col: number]
  cellRightClick: [row: number, col: number]
  dragStart: [row: number, col: number]
  dragMove: [row: number, col: number]
  dragEnd: []
}>()

const maxRowClueLen = computed(() =>
  Math.max(...props.puzzle.rowClues.map((c) => c.length), 1)
)
const maxColClueLen = computed(() =>
  Math.max(...props.puzzle.colClues.map((c) => c.length), 1)
)

const baseCellSize = computed(() => {
  const size = Math.max(props.puzzle.rows, props.puzzle.cols)
  if (size <= 5) return 48
  if (size <= 7) return 40
  if (size <= 10) return 32
  if (size <= 15) return 24
  if (size <= 25) return 20
  if (size <= 35) return 16
  return 14
})

const cellSize = computed(() => {
  return Math.round(baseCellSize.value * (props.zoomLevel || 1))
})

const clueFontSize = computed(() => {
  if (cellSize.value >= 30) return 'text-xs'
  if (cellSize.value >= 20) return 'text-[10px]'
  return 'text-[8px]'
})

const rowClueWidth = computed(() => {
  return maxRowClueLen.value * (cellSize.value >= 30 ? 28 : cellSize.value >= 20 ? 22 : 18)
})

const colClueHeight = computed(() => {
  return maxColClueLen.value * (cellSize.value >= 30 ? 24 : cellSize.value >= 20 ? 18 : 14)
})

function handleContextMenu(e: MouseEvent, row: number, col: number) {
  e.preventDefault()
  emit('cellRightClick', row, col)
}

function handleMouseDown(row: number, col: number) {
  emit('dragStart', row, col)
}

function handleMouseEnter(row: number, col: number) {
  emit('dragMove', row, col)
}

function handleMouseUp() {
  emit('dragEnd')
}

function handleTouchStart(e: TouchEvent, row: number, col: number) {
  e.preventDefault()
  emit('dragStart', row, col)
}

function handleTouchMove(e: TouchEvent) {
  e.preventDefault()
  const touch = e.touches[0]
  const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement
  if (target && target.dataset.row !== undefined && target.dataset.col !== undefined) {
    const row = parseInt(target.dataset.row)
    const col = parseInt(target.dataset.col)
    emit('dragMove', row, col)
  }
}

function handleTouchEnd() {
  emit('dragEnd')
}

function getCellClass(cell: CellState | ColorCellState, r: number, c: number) {
  const classes = ['flex', 'items-center', 'justify-center', 'cursor-pointer', 'transition-all', 'duration-150', 'select-none']

  if (cell === CellState.Filled || (typeof cell === 'number' && cell > 0 && cell !== 2 && cell !== 4)) {
    classes.push('bg-filled')
  } else if (isCellMarked(cell)) {
    classes.push('bg-surface')
  } else {
    classes.push('bg-surface', 'hover:bg-accent/10')
  }

  if (props.hintCell && props.hintCell.row === r && props.hintCell.col === c) {
    classes.push('ring-2', 'ring-yellow-400', 'ring-offset-1', 'animate-pulse')
  }

  return classes.join(' ')
}

function getCellStyle(cell: CellState | ColorCellState, r: number, c: number) {
  const style: Record<string, string> = {
    width: cellSize.value + 'px',
    height: cellSize.value + 'px',
  }

  if (props.isColorMode && isCellFilled(cell) && typeof cell === 'number' && cell > 0) {
    style.backgroundColor = getColor(cell).hex
  }

  if (props.hintCell && props.hintCell.row === r && props.hintCell.col === c) {
    style.boxShadow = '0 0 20px rgba(250, 204, 21, 0.5)'
  }

  const thickBorder = cellSize.value >= 16 ? '2px' : '1.5px'
  const thinBorder = cellSize.value >= 16 ? '1px' : '0.5px'
  const borderColor = 'rgba(208, 208, 208, 0.5)'
  const thickBorderColor = 'rgba(160, 160, 160, 0.8)'

  const borderRight = (c + 1) % 5 === 0 && c < props.puzzle.cols - 1 ? `${thickBorder} solid ${thickBorderColor}` : `${thinBorder} solid ${borderColor}`
  const borderBottom = (r + 1) % 5 === 0 && r < props.puzzle.rows - 1 ? `${thickBorder} solid ${thickBorderColor}` : `${thinBorder} solid ${borderColor}`
  const borderLeft = c === 0 ? `${thickBorder} solid ${thickBorderColor}` : undefined
  const borderTop = r === 0 ? `${thickBorder} solid ${thickBorderColor}` : undefined

  style.borderRight = borderRight
  style.borderBottom = borderBottom
  if (borderLeft) style.borderLeft = borderLeft
  if (borderTop) style.borderTop = borderTop

  return style
}

function getClueColor(clue: ClueItem): Record<string, string> {
  if (!props.isColorMode || clue.colorId === 1) {
    return {}
  }
  const bg = getColor(clue.colorId).hex
  return {
    backgroundColor: bg,
    color: getContrastText(bg),
    padding: '2px 6px',
    borderRadius: '4px',
  }
}

function getClueTextClass(matched: boolean) {
  if (matched) return 'text-success'
  if (props.isColorMode) return 'text-white/90'
  return 'text-white/70'
}
</script>

<template>
  <div class="inline-flex flex-col items-center" @mouseup="handleMouseUp" @mouseleave="handleMouseUp">
    <div class="flex">
      <div
        :style="{
          width: rowClueWidth + 'px',
          height: colClueHeight + 'px',
        }"
      />
      <div class="flex">
        <div
          v-for="(clues, c) in puzzle.colClues"
          :key="'col-' + c"
          class="flex flex-col items-center justify-end gap-0.5"
          :style="{ width: cellSize + 'px' }"
        >
          <span
            v-for="(clue, i) in clues"
            :key="i"
            class="font-medium leading-none transition-colors duration-300 px-0.5"
            :class="[clueFontSize, getClueTextClass(colMatched[c])]"
            :style="getClueColor(clue)"
          >
            {{ clue.count }}
          </span>
        </div>
      </div>
    </div>
    <div class="flex">
      <div class="flex flex-col">
        <div
          v-for="(clues, r) in puzzle.rowClues"
          :key="'row-' + r"
          class="flex items-center justify-end gap-1 pr-1"
          :style="{ height: cellSize + 'px', width: rowClueWidth + 'px' }"
        >
          <span
            v-for="(clue, i) in clues"
            :key="i"
            class="font-medium leading-none transition-colors duration-300 px-0.5"
            :class="[clueFontSize, getClueTextClass(rowMatched[r])]"
            :style="getClueColor(clue)"
          >
            {{ clue.count }}
          </span>
        </div>
      </div>
      <div
        class="grid border-2 border-grid-border rounded-lg overflow-hidden bg-surface"
        :style="{
          gridTemplateColumns: `repeat(${puzzle.cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${puzzle.rows}, ${cellSize}px)`,
        }"
      >
        <div
          v-for="(row, r) in grid"
          :key="r"
          class="contents"
        >
          <div
            v-for="(cell, c) in row"
            :key="c"
            :class="getCellClass(cell, r, c)"
            :style="getCellStyle(cell, r, c)"
            :data-row="r"
            :data-col="c"
            @mousedown.prevent="handleMouseDown(r, c)"
            @mouseenter="handleMouseEnter(r, c)"
            @contextmenu="handleContextMenu($event, r, c)"
            @touchstart="handleTouchStart($event, r, c)"
            @touchmove="handleTouchMove($event)"
            @touchend="handleTouchEnd"
          >
            <svg
              v-if="isCellMarked(cell)"
              class="text-marked"
              :style="{ width: cellSize * 0.6 + 'px', height: cellSize * 0.6 + 'px' }"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
