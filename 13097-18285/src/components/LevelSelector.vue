<script setup lang="ts">
import { computed } from 'vue'
import { puzzles, getPuzzleById } from '@/data/puzzles'
import { useRouter } from 'vue-router'

const props = defineProps<{
  currentLevelId: string
  completedLevels: Set<string>
}>()

const emit = defineEmits<{
  select: [puzzleId: string]
}>()

const router = useRouter()

const groupedPuzzles = computed(() => {
  const groups: Record<string, typeof puzzles> = {}
  for (const p of puzzles.slice(0, 50)) {
    const sizeKey = `${p.rows}×${p.cols}`
    if (!groups[sizeKey]) groups[sizeKey] = []
    groups[sizeKey].push(p)
  }
  return groups
})

const totalCompleted = computed(() => props.completedLevels.size)
const totalPuzzles = computed(() => puzzles.length)
const progressPercent = computed(() => Math.round((totalCompleted.value / totalPuzzles.value) * 100))
</script>

<template>
  <div class="w-full">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <h2 class="font-display text-xl text-accent">快速选择</h2>
        <span class="text-xs text-white/40">
          已完成 {{ totalCompleted }}/{{ totalPuzzles }}
        </span>
      </div>
      <button
        class="px-4 py-2 bg-accent/20 text-accent rounded-lg text-sm font-medium hover:bg-accent/30 transition-colors"
        @click="router.push('/library')"
      >
        查看全部关卡 →
      </button>
    </div>

    <div class="bg-white/5 rounded-xl p-3 mb-4">
      <div class="flex items-center justify-between text-xs text-white/50 mb-1">
        <span>总体进度</span>
        <span>{{ progressPercent }}%</span>
      </div>
      <div class="w-full h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          class="h-full bg-gradient-to-r from-accent to-emerald-500 rounded-full transition-all duration-500"
          :style="{ width: progressPercent + '%' }"
        />
      </div>
    </div>

    <div class="flex gap-6 overflow-x-auto pb-2 scrollbar-thin">
      <div v-for="(group, size) in groupedPuzzles" :key="size" class="flex-shrink-0">
        <div class="text-xs text-white/50 mb-2 font-medium">{{ size }}</div>
        <div class="flex gap-2">
          <button
            v-for="puzzle in group"
            :key="puzzle.id"
            @click="emit('select', puzzle.id)"
            class="relative w-12 h-12 rounded-xl flex flex-col items-center justify-center transition-all duration-200 text-sm font-body border-2"
            :class="[
              puzzle.id === currentLevelId
                ? 'bg-accent border-accent text-white shadow-lg shadow-accent/30 scale-105'
                : completedLevels.has(puzzle.id)
                  ? 'bg-success/20 border-success/50 text-success hover:bg-success/30'
                  : puzzle.mode === 'color'
                    ? 'bg-purple-500/20 border-purple-400/40 text-purple-300 hover:bg-purple-500/30'
                    : 'bg-bg-light border-white/10 text-white/70 hover:border-accent/50 hover:text-white'
            ]"
          >
            <span class="font-semibold text-[10px] leading-tight">{{ puzzle.name.slice(0, 2) }}</span>
            <span class="text-[8px] opacity-60">{{ puzzle.rows }}×{{ puzzle.cols }}</span>
            <svg
              v-if="completedLevels.has(puzzle.id)"
              class="absolute -top-1 -right-1 w-4 h-4 text-success"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            <span
              v-if="puzzle.mode === 'color' && !completedLevels.has(puzzle.id)"
              class="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 flex items-center justify-center text-white text-[8px]"
            >
              🎨
            </span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
