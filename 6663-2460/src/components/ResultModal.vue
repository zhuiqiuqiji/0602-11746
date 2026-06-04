<script setup lang="ts">
import { Trophy, Target, RotateCcw, Star, Home } from 'lucide-vue-next'

defineProps<{
  show: boolean
  score: number
  correctCount: number
  wrongCount: number
  accuracy: number
}>()

const emit = defineEmits<{
  restart: []
  back: []
}>()

function getGrade(accuracy: number): { text: string; color: string; emoji: string } {
  if (accuracy >= 90) return { text: '大师级', color: 'text-amber-400', emoji: '🏆' }
  if (accuracy >= 70) return { text: '高手级', color: 'text-emerald-400', emoji: '⭐' }
  if (accuracy >= 50) return { text: '入门级', color: 'text-cyan-400', emoji: '👍' }
  return { text: '新手级', color: 'text-slate-400', emoji: '💪' }
}
</script>

<template>
  <Transition name="modal">
    <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <Transition name="content">
        <div
          v-if="show"
          class="bg-gradient-to-b from-slate-800 to-slate-900 rounded-3xl p-8 max-w-md w-full border border-slate-700/50 shadow-2xl"
        >
          <div class="text-center mb-8">
            <div class="text-6xl mb-4">{{ getGrade(accuracy).emoji }}</div>
            <h2 class="text-3xl font-bold text-white mb-2">练习完成！</h2>
            <p class="text-lg" :class="getGrade(accuracy).color">
              评级: {{ getGrade(accuracy).text }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-4 mb-8">
            <div class="bg-slate-700/40 rounded-2xl p-4 text-center">
              <Trophy class="w-8 h-8 text-amber-400 mx-auto mb-2" />
              <div class="text-3xl font-bold text-white">{{ score }}</div>
              <div class="text-sm text-slate-400">总得分</div>
            </div>

            <div class="bg-slate-700/40 rounded-2xl p-4 text-center">
              <Target class="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <div class="text-3xl font-bold text-white">{{ accuracy }}%</div>
              <div class="text-sm text-slate-400">正确率</div>
            </div>

            <div class="bg-slate-700/40 rounded-2xl p-4 text-center">
              <Star class="w-8 h-8 text-green-400 mx-auto mb-2" />
              <div class="text-3xl font-bold text-green-400">{{ correctCount }}</div>
              <div class="text-sm text-slate-400">正确</div>
            </div>

            <div class="bg-slate-700/40 rounded-2xl p-4 text-center">
              <Star class="w-8 h-8 text-red-400 mx-auto mb-2" />
              <div class="text-3xl font-bold text-red-400">{{ wrongCount }}</div>
              <div class="text-sm text-slate-400">错误</div>
            </div>
          </div>

          <div class="bg-slate-700/30 rounded-xl p-4 mb-8">
            <div class="text-sm text-slate-400 mb-2">总体表现</div>
            <div class="h-3 bg-slate-600 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-1000"
                :class="{
                  'bg-gradient-to-r from-amber-500 to-orange-500': accuracy >= 90,
                  'bg-gradient-to-r from-emerald-500 to-green-500': accuracy >= 70 && accuracy < 90,
                  'bg-gradient-to-r from-cyan-500 to-blue-500': accuracy >= 50 && accuracy < 70,
                  'bg-gradient-to-r from-slate-500 to-slate-400': accuracy < 50
                }"
                :style="{ width: accuracy + '%' }"
              ></div>
            </div>
          </div>

          <div class="flex gap-3">
            <button
              @click="emit('back')"
              class="flex-1 h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-lg transition-all duration-200 active:scale-95 border border-slate-600"
            >
              <span class="flex items-center justify-center gap-2">
                <Home class="w-5 h-5" />
                返回首页
              </span>
            </button>
            <button
              @click="emit('restart')"
              class="flex-1 h-14 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-900 font-bold text-lg transition-all duration-200 active:scale-95 shadow-lg shadow-amber-500/30"
            >
              <span class="flex items-center justify-center gap-2">
                <RotateCcw class="w-5 h-5" />
                再来一轮
              </span>
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.content-enter-active {
  transition: all 0.3s ease-out;
}

.content-leave-active {
  transition: all 0.2s ease-in;
}

.content-enter-from {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}

.content-leave-to {
  transform: scale(0.9) translateY(20px);
  opacity: 0;
}
</style>
