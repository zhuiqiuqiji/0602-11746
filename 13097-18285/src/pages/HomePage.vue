<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGame } from '@/composables/useGame'
import { useCommunity } from '@/composables/useCommunity'
import { type Puzzle } from '@/data/puzzles'
import LevelSelector from '@/components/LevelSelector.vue'
import ProgressInfo from '@/components/ProgressInfo.vue'
import GameBoard from '@/components/GameBoard.vue'
import ToolBar from '@/components/ToolBar.vue'
import CompletionModal from '@/components/CompletionModal.vue'

const route = useRoute()
const router = useRouter()
const { importPuzzleFromJson } = useCommunity()

const {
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
  hasNextLevel,
  canUndo,
  zoomLevel,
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
  zoomIn,
  zoomOut,
  resetZoom,
  cleanup,
} = useGame()

const isDailyChallenge = ref(false)
const loadedExternalPuzzle = ref<Puzzle | null>(null)

function handleExternalPuzzle() {
  const tempJson = sessionStorage.getItem('temp_puzzle')
  if (tempJson) {
    const puzzle = importPuzzleFromJson(tempJson)
    if (puzzle) {
      loadedExternalPuzzle.value = puzzle
      isDailyChallenge.value = route.query.daily === '1'
      loadExternalPuzzle(puzzle)
      sessionStorage.removeItem('temp_puzzle')
      sessionStorage.removeItem('is_daily_challenge')
      return
    }
  }

  if (route.query.puzzleId) {
    selectLevel(route.query.puzzleId as string)
  }
}

function goBack() {
  cleanup()
  if (route.query.daily === '1' || route.query.random === '1' || route.query.community) {
    router.back()
  } else {
    router.push('/library')
  }
}

onMounted(() => {
  handleExternalPuzzle()
  if (!isPlaying.value && !route.query.puzzleId && !sessionStorage.getItem('temp_puzzle')) {
    selectLevel(currentLevelId.value)
  }
})

onBeforeUnmount(() => {
  cleanup()
})

watch(
  () => route.query,
  (query) => {
    if (query.puzzleId) {
      selectLevel(query.puzzleId as string)
    }
  }
)
</script>

<template>
  <div class="min-h-screen bg-bg font-body flex flex-col">
    <header class="border-b border-white/5">
      <div class="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <button
            v-if="route.query.daily || route.query.random || route.query.community || route.query.temp"
            class="p-2 -ml-2 text-white/60 hover:text-white transition-colors"
            @click="goBack"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" />
            </svg>
          </button>
          <div class="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
            <svg class="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>
          <div>
            <h1 class="font-display text-xl text-white tracking-wide">
              {{ route.query.daily ? '每日挑战' : route.query.random ? '随机关卡' : route.query.community ? '社区关卡' : '数织拼图' }}
            </h1>
          </div>
        </div>
        <div class="text-white/30 text-xs hidden sm:block">
          Nonogram Puzzle
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-5xl mx-auto w-full px-6 py-6 flex flex-col gap-6">
      <template v-if="!route.query.daily && !route.query.random && !route.query.community && !route.query.temp">
        <LevelSelector
          :current-level-id="currentLevelId"
          :completed-levels="completedLevels"
          @select="selectLevel"
        />
      </template>

      <template v-if="currentPuzzle && isPlaying">
        <ProgressInfo
          :puzzle="currentPuzzle"
          :row-matched="rowMatched"
          :col-matched="colMatched"
          :completed-rows="completedRows"
          :completed-cols="completedCols"
          :total-lines="totalLines"
          :progress="progress"
          :timer="formatTime(timer)"
          :hint-count="hintCount"
          :auto-fill-count="autoFillCount"
          :steps="steps"
          :is-color-mode="isColorMode"
        />

        <div class="flex flex-col items-center gap-5">
          <div class="overflow-auto max-w-full">
            <GameBoard
              :puzzle="currentPuzzle"
              :grid="grid"
              :row-matched="rowMatched"
              :col-matched="colMatched"
              :mode="mode"
              :hint-cell="hintCell"
              :zoom-level="zoomLevel"
              :is-color-mode="isColorMode"
              :selected-color-id="selectedColorId"
              @cell-click="handleCellClick"
              @cell-right-click="handleRightClick"
              @drag-start="startDrag"
              @drag-move="continueDrag"
              @drag-end="endDrag"
            />
          </div>

          <ToolBar
            :mode="mode"
            :can-undo="canUndo"
            :is-color-mode="isColorMode"
            :selected-color-id="selectedColorId"
            :colors="currentColors"
            :zoom-level="zoomLevel"
            :hint-count="hintCount"
            :auto-fill-count="autoFillCount"
            @undo="undo"
            @reset="resetPuzzle"
            @toggle-mode="toggleMode"
            @auto-fill="doAutoFill"
            @auto-mark="doAutoMark"
            @hint="doHint"
            @select-color="setSelectedColor"
            @zoom-in="zoomIn"
            @zoom-out="zoomOut"
            @reset-zoom="resetZoom"
          />

          <p class="text-white/25 text-xs text-center">
            拖拽填充/标记格子 · 左键：{{ mode === 'fill' ? (isColorMode ? '填充选中颜色' : '填充') : '标记' }} · 右键：标记空格
          </p>
        </div>
      </template>

      <div v-else class="flex-1 flex items-center justify-center">
        <div class="text-center animate-float">
          <div class="text-6xl mb-4">🧩</div>
          <p class="text-white/40 font-display text-lg">选择一个关卡开始游戏</p>
          <p class="text-white/20 text-sm mt-2">根据数字提示推理填充格子</p>
          <div class="mt-6 flex gap-3 justify-center">
            <button
              class="px-6 py-3 bg-accent text-white rounded-xl font-medium hover:bg-accent-hover transition-colors"
              @click="router.push('/library')"
            >
              浏览关卡库
            </button>
            <button
              class="px-6 py-3 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors"
              @click="router.push('/daily')"
            >
              每日挑战
            </button>
          </div>
        </div>
      </div>
    </main>

    <CompletionModal
      v-if="showCompletion && currentPuzzle"
      :puzzle="currentPuzzle"
      :grid="grid"
      :timer="formatTime(timer)"
      :steps="steps"
      :undo-count="undoCount"
      :has-next-level="hasNextLevel && !isDailyChallenge"
      :hint-count="hintCount"
      :auto-fill-count="autoFillCount"
      :is-daily-challenge="isDailyChallenge"
      @next="nextLevel"
      @replay="resetPuzzle"
      @close="closeCompletion"
    />
  </div>
</template>
