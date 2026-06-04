<template>
  <div class="editor-page min-h-screen bg-gray-50 p-4 md:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="text-center mb-6">
        <h1 class="text-3xl font-bold text-gray-800 mb-2">关卡编辑器</h1>
        <p class="text-gray-600">绘制像素图案，自动生成数字提示，创建属于你的关卡</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-3">
          <div class="bg-white rounded-xl shadow-sm p-4 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">模式</label>
              <div class="flex gap-2">
                <button
                  class="flex-1 px-4 py-2 rounded-lg font-medium transition-colors"
                  :class="mode === 'bw' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                  @click="setMode('bw')"
                >
                  黑白
                </button>
                <button
                  class="flex-1 px-4 py-2 rounded-lg font-medium transition-colors"
                  :class="mode === 'color' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                  @click="setMode('color')"
                >
                  彩色
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">尺寸</label>
              <div class="flex gap-2">
                <input
                  v-model.number="rowsInput"
                  type="number"
                  min="5"
                  max="50"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-center"
                />
                <span class="py-2 text-gray-500">×</span>
                <input
                  v-model.number="colsInput"
                  type="number"
                  min="5"
                  max="50"
                  class="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-center"
                />
                <button
                  class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  @click="applyResize"
                >
                  应用
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">工具</label>
              <div class="grid grid-cols-4 gap-2">
                <button
                  class="p-3 rounded-lg transition-colors flex items-center justify-center"
                  :class="selectedTool === 'pen' ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                  title="画笔"
                  @click="selectedTool = 'pen'"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                </button>
                <button
                  class="p-3 rounded-lg transition-colors flex items-center justify-center"
                  :class="selectedTool === 'eraser' ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                  title="橡皮擦"
                  @click="selectedTool = 'eraser'"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 2a2 2 0 00-2 2v11a3 3 0 106 0V4a2 2 0 00-2-2H4zm1 14a1 1 0 100-2 1 1 0 000 2zm5-1.757l4.9-4.9a2 2 0 000-2.828L13.485 5.1a2 2 0 00-2.828 0L10 5.757v8.486zM16 18H9.071l6-6H16a2 2 0 012 2v2a2 2 0 01-2 2z" clip-rule="evenodd" />
                  </svg>
                </button>
                <button
                  class="p-3 rounded-lg transition-colors flex items-center justify-center"
                  :class="selectedTool === 'fill' ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                  title="填充"
                  @click="selectedTool = 'fill'"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4 2a2 2 0 00-2 2v11a3 3 0 106 0V4a2 2 0 00-2-2H4zm1 14a1 1 0 100-2 1 1 0 000 2zm5-1.757l4.9-4.9a2 2 0 000-2.828L13.485 5.1a2 2 0 00-2.828 0L10 5.757v8.486zM16 18H9.071l6-6H16a2 2 0 012 2v2a2 2 0 01-2 2z" clip-rule="evenodd" />
                  </svg>
                </button>
                <button
                  class="p-3 rounded-lg transition-colors flex items-center justify-center"
                  :class="selectedTool === 'picker' ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'"
                  title="取色器"
                  @click="selectedTool = 'picker'"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
                  </svg>
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">颜色</label>
              <div class="grid grid-cols-8 gap-2">
                <button
                  v-for="color in colors"
                  :key="color.id"
                  class="w-8 h-8 rounded-lg ring-2 transition-all"
                  :class="selectedColor === color.id ? 'ring-offset-2 ring-gray-800' : 'ring-transparent hover:scale-110'"
                  :style="{ backgroundColor: color.hex }"
                  @click="selectedColor = color.id"
                ></button>
              </div>
            </div>

            <div class="pt-2 border-t border-gray-200 space-y-2">
              <div class="flex gap-2">
                <button
                  class="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                  :disabled="!canUndo"
                  @click="undo"
                >
                  撤销
                </button>
                <button
                  class="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                  :disabled="!canRedo"
                  @click="redo"
                >
                  重做
                </button>
              </div>
              <button
                class="w-full px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                @click="clearCanvas"
              >
                清空画布
              </button>
            </div>

            <div class="pt-2 border-t border-gray-200">
              <div class="text-sm text-gray-600 mb-2">
                已填充格子: <span class="font-semibold text-gray-800">{{ getFilledCount() }}</span> / {{ rows * cols }}
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-6">
          <div class="bg-white rounded-xl shadow-sm p-6">
            <div class="flex justify-center overflow-auto">
              <div
                class="grid gap-[1px] bg-gray-300 p-[1px] select-none"
                :style="{
                  gridTemplateColumns: `repeat(${cols}, ${editorCellSize}px)`,
                  gridTemplateRows: `repeat(${rows}, ${editorCellSize}px)`,
                }"
                @mousedown="isDrawing = true"
                @mouseup="isDrawing = false"
                @mouseleave="isDrawing = false"
              >
                <div
                  v-for="(row, r) in canvas"
                  :key="r"
                  class="contents"
                >
                  <div
                    v-for="(cell, c) in row"
                    :key="c"
                    class="bg-white cursor-crosshair transition-colors"
                    :style="{ backgroundColor: getCellColor(cell) }"
                    @mousedown.prevent="handleEditorMouseDown(r, c)"
                    @mouseenter="handleEditorMouseEnter(r, c)"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-3">
          <div class="bg-white rounded-xl shadow-sm p-4 space-y-4">
            <h3 class="font-semibold text-gray-800">数字提示预览</h3>

            <div v-if="previewPuzzle" class="space-y-4">
              <div>
                <div class="text-xs text-gray-500 mb-1">行提示</div>
                <div class="space-y-1 max-h-48 overflow-y-auto">
                  <div
                    v-for="(clues, idx) in previewPuzzle.rowClues"
                    :key="idx"
                    class="flex gap-1 items-center text-sm"
                  >
                    <span class="text-xs text-gray-400 w-4">{{ idx + 1 }}</span>
                    <div class="flex gap-1 flex-wrap">
                      <span
                        v-for="(clue, ci) in clues"
                        :key="ci"
                        class="px-1.5 py-0.5 rounded text-xs font-medium"
                        :style="{
                          backgroundColor: getClueBg(clue.colorId),
                          color: getClueText(clue.colorId),
                        }"
                      >
                        {{ clue.count }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div class="text-xs text-gray-500 mb-1">列提示</div>
                <div class="space-y-1 max-h-48 overflow-y-auto">
                  <div
                    v-for="(clues, idx) in previewPuzzle.colClues"
                    :key="idx"
                    class="flex gap-1 items-center text-sm"
                  >
                    <span class="text-xs text-gray-400 w-4">{{ idx + 1 }}</span>
                    <div class="flex gap-1 flex-wrap">
                      <span
                        v-for="(clue, ci) in clues"
                        :key="ci"
                        class="px-1.5 py-0.5 rounded text-xs font-medium"
                        :style="{
                          backgroundColor: getClueBg(clue.colorId),
                          color: getClueText(clue.colorId),
                        }"
                      >
                        {{ clue.count }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="pt-4 border-t border-gray-200 space-y-3">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">关卡名称</label>
                <input
                  v-model="puzzleName"
                  type="text"
                  placeholder="输入关卡名称"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">难度</label>
                <select v-model="puzzleDifficulty" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                  <option value="easy">简单</option>
                  <option value="medium">中等</option>
                  <option value="hard">困难</option>
                  <option value="expert">专家</option>
                </select>
              </div>
            </div>

            <div class="pt-4 border-t border-gray-200 space-y-2">
              <button
                class="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                :disabled="getFilledCount() < 1 || !puzzleName"
                @click="generatePuzzle"
              >
                生成关卡并开始测试
              </button>
              <button
                class="w-full px-4 py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition-colors"
                :disabled="getFilledCount() < 1 || !puzzleName"
                @click="saveToCommunity"
              >
                保存到社区关卡
              </button>
              <button
                class="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                @click="exportJson"
              >
                导出 JSON
              </button>
              <button
                class="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                @click="importJson"
              >
                导入 JSON
              </button>
            </div>

            <div v-if="message" class="p-3 rounded-lg text-sm" :class="messageType === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'">
              {{ message }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useEditor } from '@/composables/useEditor'
import { useGenerator } from '@/composables/useGenerator'
import { useCommunity } from '@/composables/useCommunity'
import { useSolver } from '@/composables/useSolver'
import { getColor, getContrastText } from '@/data/colors'
import { type Puzzle } from '@/data/puzzles'

const router = useRouter()

const {
  rows,
  cols,
  mode,
  canvas,
  selectedColor,
  selectedTool,
  isDrawing,
  colors,
  canUndo,
  canRedo,
  applyTool,
  undo,
  redo,
  clearCanvas,
  resize,
  setMode,
  exportPattern,
  getFilledCount,
  loadPattern,
} = useEditor()

const { createPuzzleFromCanvas } = useGenerator()
const { solvePuzzle } = useSolver()
const { uploadPuzzle, exportPuzzleToJson, importPuzzleFromJson } = useCommunity()

const rowsInput = ref(rows.value)
const colsInput = ref(cols.value)
const puzzleName = ref('')
const puzzleDifficulty = ref<'easy' | 'medium' | 'hard' | 'expert'>('medium')
const message = ref('')
const messageType = ref<'success' | 'error'>('success')

const previewPuzzle = computed(() => {
  if (getFilledCount() < 1) return null
  const pattern = exportPattern()
  return createPuzzleFromCanvas('preview', pattern, mode.value, colors.value)
})

const editorCellSize = computed(() => {
  const max = Math.max(rows.value, cols.value)
  if (max <= 10) return 32
  if (max <= 15) return 24
  if (max <= 20) return 20
  return 16
})

function getCellColor(cell: number): string {
  if (cell === 0) return '#ffffff'
  return getColor(cell).hex
}

function getClueBg(colorId: number): string {
  if (mode.value === 'bw' || colorId === 1) return '#4a5568'
  return getColor(colorId).hex
}

function getClueText(colorId: number): string {
  if (mode.value === 'bw' || colorId === 1) return '#ffffff'
  return getContrastText(getColor(colorId).hex)
}

function handleEditorMouseDown(row: number, col: number) {
  applyTool(row, col)
  isDrawing.value = true
}

function handleEditorMouseEnter(row: number, col: number) {
  if (!isDrawing.value) return
  if (selectedTool.value === 'pen' || selectedTool.value === 'eraser') {
    applyTool(row, col)
  }
}

function applyResize() {
  resize(rowsInput.value, colsInput.value)
}

function showMessage(msg: string, type: 'success' | 'error' = 'success') {
  message.value = msg
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

function generatePuzzle() {
  const pattern = exportPattern()
  const puzzle = createPuzzleFromCanvas(
    puzzleName.value || '自定义关卡',
    pattern,
    mode.value,
    colors.value
  )

  const solved = solvePuzzle(puzzle)
  if (!solved) {
    showMessage('警告：此图案可能无法通过数字提示唯一还原', 'error')
  }

  const json = exportPuzzleToJson(puzzle)
  sessionStorage.setItem('temp_puzzle', json)
  router.push({ path: '/', query: { temp: '1' } })
}

function saveToCommunity() {
  const pattern = exportPattern()
  const puzzle = createPuzzleFromCanvas(
    puzzleName.value || '自定义关卡',
    pattern,
    mode.value,
    colors.value
  )
  puzzle.difficulty = puzzleDifficulty.value

  const solved = solvePuzzle(puzzle)
  if (!solved) {
    showMessage('警告：此图案可能无法通过数字提示唯一还原', 'error')
  }

  uploadPuzzle(puzzle)
  showMessage('关卡已保存到社区！', 'success')
}

function exportJson() {
  const pattern = exportPattern()
  const puzzle = createPuzzleFromCanvas(
    puzzleName.value || '自定义关卡',
    pattern,
    mode.value,
    colors.value
  )
  const json = exportPuzzleToJson(puzzle)

  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${puzzleName.value || 'puzzle'}.json`
  a.click()
  URL.revokeObjectURL(url)
  showMessage('JSON 已导出！', 'success')
}

function importJson() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const json = ev.target?.result as string
      const puzzle = importPuzzleFromJson(json)
      if (puzzle) {
        loadPattern(puzzle.solution)
        puzzleName.value = puzzle.name
        if (puzzle.mode) setMode(puzzle.mode)
        showMessage('关卡已导入！', 'success')
      } else {
        showMessage('导入失败：JSON 格式不正确', 'error')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

watch([rows, cols], () => {
  rowsInput.value = rows.value
  colsInput.value = cols.value
})
</script>
