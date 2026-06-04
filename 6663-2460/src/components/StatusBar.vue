<script setup lang="ts">
import { Trophy, Target, Clock } from 'lucide-vue-next'

defineProps<{
  score: number
  currentQuestion: number
  totalQuestions: number
  accuracy: number
}>()
</script>

<template>
  <div class="grid grid-cols-3 gap-4 w-full max-w-lg">
    <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
      <div class="flex items-center gap-2 text-amber-400 mb-1">
        <Trophy class="w-5 h-5" />
        <span class="text-sm font-medium">得分</span>
      </div>
      <div class="text-3xl font-bold text-white">{{ score }}</div>
    </div>

    <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
      <div class="flex items-center gap-2 text-emerald-400 mb-1">
        <Target class="w-5 h-5" />
        <span class="text-sm font-medium">进度</span>
      </div>
      <div class="text-3xl font-bold text-white">
        {{ currentQuestion + 1 }}<span class="text-lg text-slate-400">/{{ totalQuestions }}</span>
      </div>
    </div>

    <div class="bg-slate-800/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
      <div class="flex items-center gap-2 text-cyan-400 mb-1">
        <Clock class="w-5 h-5" />
        <span class="text-sm font-medium">正确率</span>
      </div>
      <div class="text-3xl font-bold text-white">{{ accuracy }}<span class="text-lg text-slate-400">%</span></div>
    </div>
  </div>
</template>
