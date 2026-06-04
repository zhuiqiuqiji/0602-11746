<script setup lang="ts">
import { computed } from 'vue'
import type { Puzzle } from '@/data/puzzles'

const props = defineProps<{
  puzzle: Puzzle
  rowMatched: boolean[]
  colMatched: boolean[]
  completedRows: number
  completedCols: number
  totalLines: number
  progress: number
  timer: string
  hintCount?: number
  autoFillCount?: number
  steps?: number
  isColorMode?: boolean
}>()

const progressStyle = computed(() => ({
  width: `${props.progress}%`,
}))

const difficultyLabel = computed(() => {
  const map: Record<string, string> = { easy: '简单', medium: '中等', hard: '困难', expert: '专家' }
  return map[props.puzzle.difficulty] || props.puzzle.difficulty
})

const difficultyColor = computed(() => {
  const map: Record<string, string> = {
    easy: 'text-green-400 bg-green-400/20',
    medium: 'text-yellow-400 bg-yellow-400/20',
    hard: 'text-orange-400 bg-orange-400/20',
    expert: 'text-red-400 bg-red-400/20',
  }
  return map[props.puzzle.difficulty] || 'text-gray-400 bg-gray-400/20'
})
</script>

<template>
  <div class="w-full flex flex-wrap items-center justify-between gap-4 bg-bg-light/80 backdrop-blur-sm rounded-2xl px-5 py-4">
    <div class="flex items-center gap-4">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
          <span class="text-accent font-display text-sm font-bold">{{ puzzle.name.slice(0, 2) }}</span>
        </div>
        <div>
          <div class="text-white font-medium text-sm">{{ puzzle.name }}</div>
          <div class="flex items-center gap-2">
            <span class="text-white/60 text-xs">{{ puzzle.rows }}×{{ puzzle.cols }}</span>
            <span :class="['px-1.5 py-0.5 rounded text-[10px] font-medium', difficultyColor]">
              {{ difficultyLabel }}
            </span>
            <span v-if="isColorMode" class="px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-400/20 text-purple-400">
              🎨 彩色
            </span>
          </div>
        </div>
      </div>
      <div class="hidden md:flex items-center gap-3 text-xs text-white/50">
        <span>行 <span class="text-success font-semibold">{{ completedRows }}</span>/{{ puzzle.rows }}</span>
        <span class="text-white/20">|</span>
        <span>列 <span class="text-success font-semibold">{{ completedCols }}</span>/{{ puzzle.cols }}</span>
      </div>
    </div>

    <div class="flex items-center gap-4">
      <div class="hidden sm:block">
        <div class="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-500 ease-out"
            :class="progress === 100 ? 'bg-success' : 'bg-accent'"
            :style="progressStyle"
          />
        </div>
        <div class="text-xs text-white/40 mt-1 text-right">{{ progress }}% 完成</div>
      </div>

      <div class="flex items-center gap-3">
        <div v-if="steps !== undefined" class="hidden md:flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
          <span class="text-xs text-white/40">步数</span>
          <span class="font-mono text-sm text-white/70">{{ steps }}</span>
        </div>
        <div v-if="hintCount !== undefined && hintCount > 0" class="hidden md:flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
          <span class="text-xs text-yellow-400">💡</span>
          <span class="font-mono text-sm text-yellow-300">{{ hintCount }}</span>
        </div>
        <div class="flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-lg">
          <svg class="w-3.5 h-3.5 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="font-mono text-sm text-white/70">{{ timer }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
