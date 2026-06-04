<script setup lang="ts">
defineProps<{
  char: string
  isCorrect?: boolean
  isWrong?: boolean
}>()
</script>

<template>
  <div class="relative">
    <div
      class="w-40 h-40 md:w-48 md:h-48 rounded-2xl flex items-center justify-center bg-slate-800/50 border-2 border-amber-500/30 backdrop-blur-sm transition-all duration-300"
      :class="{
        'border-green-400 shadow-lg shadow-green-500/30': isCorrect,
        'border-red-400 shadow-lg shadow-red-500/30 animate-shake': isWrong,
        'shadow-lg shadow-amber-500/20': !isCorrect && !isWrong
      }"
    >
      <span
        class="text-7xl md:text-8xl font-bold text-amber-400 transition-all duration-300"
        :class="{
          'text-green-400 scale-110': isCorrect,
          'text-red-400': isWrong,
          'animate-pulse-slow': !isCorrect && !isWrong
        }"
      >
        {{ char }}
      </span>
    </div>
    <div class="absolute -inset-4 rounded-3xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 -z-10 blur-xl"></div>
  </div>
</template>

<style scoped>
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  75% { transform: translateX(8px); }
}

.animate-shake {
  animation: shake 0.4s ease-in-out;
}

@keyframes pulse-slow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.animate-pulse-slow {
  animation: pulse-slow 2s ease-in-out infinite;
}
</style>
