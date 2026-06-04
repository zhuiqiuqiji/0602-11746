<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { CellState, type Puzzle, type ColorCellState } from '@/data/puzzles'
import { getColor } from '@/data/colors'
import { useDailyChallenge } from '@/composables/useDailyChallenge'

const props = defineProps<{
  puzzle: Puzzle
  grid: (CellState | ColorCellState)[][]
  timer: string
  steps: number
  undoCount: number
  hasNextLevel: boolean
  hintCount?: number
  autoFillCount?: number
  isDailyChallenge?: boolean
}>()

const emit = defineEmits<{
  next: []
  replay: []
  close: []
}>()

const { recordCompletion } = useDailyChallenge()
const playerName = ref('玩家')
const showNameInput = ref(false)
const submitted = ref(false)
const showConfetti = ref(false)

function formatTimeToSeconds(timeStr: string): number {
  const parts = timeStr.split(':')
  return parseInt(parts[0]) * 60 + parseInt(parts[1])
}

function getCellColor(cell: number): string {
  if (cell === 0) return '#1e293b'
  if (props.puzzle.mode === 'color') {
    return getColor(cell).hex
  }
  return '#6366f1'
}

function submitScore() {
  if (props.isDailyChallenge && !submitted.value) {
    const seconds = formatTimeToSeconds(props.timer)
    const hintUsed = (props.hintCount || 0) > 0
    recordCompletion(seconds, props.steps, hintUsed, playerName.value)
    submitted.value = true
  }
  emit('close')
}

onMounted(() => {
  showConfetti.value = true
  if (props.isDailyChallenge) {
    showNameInput.value = true
  }
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="emit('close')">
    <div class="absolute inset-0 bg-black/60 backdrop-blur-sm" />
    <div class="relative bg-bg-light border border-white/10 rounded-3xl p-8 max-w-md w-full animate-pop-in shadow-2xl overflow-hidden">
      <div v-if="showConfetti" class="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          v-for="i in 30"
          :key="i"
          class="absolute w-2 h-2 rounded-full animate-confetti"
          :style="{
            left: Math.random() * 100 + '%',
            backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][i % 5],
            animationDelay: Math.random() * 0.5 + 's',
            animationDuration: 1 + Math.random() * 1.5 + 's',
          }"
        />
      </div>

      <div class="text-center mb-6 relative z-10">
        <div class="text-5xl mb-2 animate-bounce">🎉</div>
        <h2 class="font-display text-2xl text-accent mb-1">恭喜完成!</h2>
        <p class="text-white/50 text-sm">
          {{ puzzle.name }} · {{ puzzle.rows }}×{{ puzzle.cols }}
          <span v-if="isDailyChallenge" class="ml-2 text-yellow-400">🏆 每日挑战</span>
        </p>
      </div>

      <div class="flex justify-center mb-6 relative z-10">
        <div
          class="grid gap-0.5 rounded-lg overflow-hidden border border-accent/30 p-2 bg-bg"
          :style="{
            gridTemplateColumns: `repeat(${puzzle.cols}, ${Math.min(12, 200 / puzzle.cols)}px)`,
          }"
        >
          <div
            v-for="(row, r) in puzzle.solution"
            :key="r"
            class="contents"
          >
            <div
              v-for="(cell, c) in row"
              :key="c"
              class="transition-colors duration-500 rounded-sm"
              :style="{
                width: Math.min(12, 200 / puzzle.cols) + 'px',
                height: Math.min(12, 200 / puzzle.cols) + 'px',
                backgroundColor: getCellColor(cell),
                transitionDelay: (r * puzzle.cols + c) * 15 + 'ms',
              }"
            />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 mb-4 relative z-10">
        <div class="bg-white/5 rounded-xl p-3 text-center">
          <div class="text-white/40 text-xs mb-1">用时</div>
          <div class="text-white font-mono text-xl font-bold">{{ timer }}</div>
        </div>
        <div class="bg-white/5 rounded-xl p-3 text-center">
          <div class="text-white/40 text-xs mb-1">步数</div>
          <div class="text-white font-mono text-xl font-bold">{{ steps }}</div>
        </div>
        <div class="bg-white/5 rounded-xl p-3 text-center">
          <div class="text-white/40 text-xs mb-1">撤销</div>
          <div class="text-white font-mono text-xl font-bold">{{ undoCount }}</div>
        </div>
        <div v-if="hintCount !== undefined" class="bg-white/5 rounded-xl p-3 text-center">
          <div class="text-white/40 text-xs mb-1">提示</div>
          <div class="text-white font-mono text-xl font-bold">{{ hintCount }}</div>
        </div>
      </div>

      <div v-if="isDailyChallenge && showNameInput && !submitted" class="mb-4 relative z-10">
        <div class="bg-yellow-500/10 border border-yellow-400/30 rounded-xl p-4">
          <div class="text-yellow-400 text-sm font-medium mb-2">🏆 记录到每日排行榜</div>
          <div class="flex gap-2">
            <input
              v-model="playerName"
              type="text"
              placeholder="输入你的名字"
              class="flex-1 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder:text-white/40"
            />
          </div>
        </div>
      </div>

      <div class="flex gap-3 relative z-10">
        <button
          @click="emit('replay')"
          class="flex-1 py-3 rounded-xl border-2 border-white/20 text-white/80 font-body text-sm font-medium transition-all hover:bg-white/5 hover:border-white/30"
        >
          再玩一次
        </button>
        <button
          v-if="hasNextLevel"
          @click="emit('next')"
          class="flex-1 py-3 rounded-xl bg-accent text-white font-body text-sm font-bold transition-all hover:bg-accent-hover shadow-lg shadow-accent/30"
        >
          下一关 →
        </button>
        <button
          v-else
          @click="submitScore"
          class="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-body text-sm font-bold transition-all hover:bg-emerald-700 shadow-lg shadow-emerald-600/30"
        >
          {{ isDailyChallenge && !submitted ? '提交成绩' : '完成' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes confetti-fall {
  0% {
    transform: translateY(-20px) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(400px) rotate(720deg);
    opacity: 0;
  }
}
.animate-confetti {
  animation: confetti-fall 1.5s ease-out forwards;
}
</style>
