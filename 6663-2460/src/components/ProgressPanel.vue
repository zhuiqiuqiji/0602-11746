<script setup lang="ts">
import { Trophy, TrendingUp, Target, AlertTriangle, RefreshCw } from 'lucide-vue-next'
import type { CharProgress } from '../utils/storage'

defineProps<{
  overallAccuracy: number
  bestScore: number
  totalGames: number
  weakestChars: CharProgress[]
  strongestChars: CharProgress[]
  currentRank: { rank: string; emoji: string }
  nextRank?: { rank: string; emoji: string; minWpm: number; minAccuracy: number } | null
}>()

const emit = defineEmits<{
  reset: []
}>()

function getAccuracyColor(accuracy: number): string {
  if (accuracy >= 90) return 'text-green-400'
  if (accuracy >= 70) return 'text-emerald-400'
  if (accuracy >= 50) return 'text-amber-400'
  return 'text-red-400'
}
</script>

<template>
  <div class="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 backdrop-blur-sm">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <TrendingUp class="w-5 h-5 text-emerald-400" />
        <h3 class="font-bold text-white">学习进度</h3>
      </div>
      <button
        @click="emit('reset')"
        class="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
        title="重置进度"
      >
        <RefreshCw class="w-4 h-4" />
      </button>
    </div>

    <div class="grid grid-cols-3 gap-3 mb-5">
      <div class="bg-slate-700/40 rounded-xl p-3 text-center">
        <div class="text-2xl mb-1">{{ currentRank.emoji }}</div>
        <div class="text-xs text-slate-400">当前段位</div>
        <div class="font-bold text-amber-400">{{ currentRank.rank }}</div>
      </div>
      <div class="bg-slate-700/40 rounded-xl p-3 text-center">
        <Target class="w-5 h-5 mx-auto mb-1 text-cyan-400" />
        <div class="text-xs text-slate-400">总正确率</div>
        <div class="font-bold text-xl" :class="getAccuracyColor(overallAccuracy)">{{ overallAccuracy }}%</div>
      </div>
      <div class="bg-slate-700/40 rounded-xl p-3 text-center">
        <Trophy class="w-5 h-5 mx-auto mb-1 text-amber-400" />
        <div class="text-xs text-slate-400">最高分</div>
        <div class="font-bold text-xl text-white">{{ bestScore }}</div>
      </div>
    </div>

    <div v-if="nextRank" class="bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-xl p-3 mb-5 border border-amber-500/20">
      <div class="text-xs text-amber-400 mb-1">下一段位: {{ nextRank.emoji }} {{ nextRank.rank }}</div>
      <div class="text-xs text-slate-400">要求: ≥{{ nextRank.minWpm }}WPM & ≥{{ nextRank.minAccuracy }}%正确率</div>
    </div>

    <div v-if="weakestChars.length > 0" class="mb-5">
      <div class="flex items-center gap-2 text-sm text-slate-400 mb-2">
        <AlertTriangle class="w-4 h-4 text-red-400" />
        <span>易错字符</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="char in weakestChars"
          :key="char.char"
          class="px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-lg text-sm"
        >
          <span class="font-bold text-red-400">{{ char.char }}</span>
          <span class="text-xs text-slate-500 ml-1">{{ Math.round(char.correct / char.attempts * 100) }}%</span>
        </div>
      </div>
    </div>

    <div v-if="strongestChars.length > 0">
      <div class="flex items-center gap-2 text-sm text-slate-400 mb-2">
        <Trophy class="w-4 h-4 text-green-400" />
        <span>掌握字符</span>
      </div>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="char in strongestChars.slice(0, 6)"
          :key="char.char"
          class="px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-lg text-sm"
        >
          <span class="font-bold text-green-400">{{ char.char }}</span>
          <span class="text-xs text-slate-500 ml-1">{{ Math.round(char.correct / char.attempts * 100) }}%</span>
        </div>
      </div>
    </div>

    <div v-if="totalGames === 0" class="text-center py-6 text-slate-500 text-sm">
      开始练习后将显示你的学习进度
    </div>
  </div>
</template>
