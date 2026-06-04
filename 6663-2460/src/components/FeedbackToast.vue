<script setup lang="ts">
import { CheckCircle, XCircle } from 'lucide-vue-next'

defineProps<{
  show: boolean
  type: 'correct' | 'wrong'
  correctAnswer: string
  userAnswer: string
}>()
</script>

<template>
  <Transition name="slide-fade">
    <div
      v-if="show"
      class="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-8 py-4 rounded-2xl shadow-2xl backdrop-blur-md border"
      :class="{
        'bg-green-500/20 border-green-400/50 text-green-300': type === 'correct',
        'bg-red-500/20 border-red-400/50 text-red-300': type === 'wrong'
      }"
    >
      <div class="flex items-center gap-4">
        <component
          :is="type === 'correct' ? CheckCircle : XCircle"
          class="w-8 h-8"
          :class="{ 'text-green-400': type === 'correct', 'text-red-400': type === 'wrong' }"
        />
        <div class="text-left">
          <div class="font-bold text-lg">
            {{ type === 'correct' ? '回答正确！' : '回答错误' }}
          </div>
          <div class="text-sm opacity-80 space-y-0.5">
            <template v-if="type === 'correct'">
              <div>你的答案: <span class="font-mono">{{ userAnswer.replace(/\./g, '·').replace(/-/g, '—') }}</span></div>
            </template>
            <template v-else>
              <div>你的输入: <span class="font-mono line-through opacity-70">{{ userAnswer.replace(/\./g, '·').replace(/-/g, '—') }}</span></div>
              <div>正确答案: <span class="font-mono font-bold">{{ correctAnswer.replace(/\./g, '·').replace(/-/g, '—') }}</span></div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.2s ease-in;
}

.slide-fade-enter-from {
  transform: translate(-50%, -20px);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translate(-50%, -20px);
  opacity: 0;
}
</style>
