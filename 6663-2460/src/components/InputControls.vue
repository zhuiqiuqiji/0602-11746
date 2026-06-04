<script setup lang="ts">
import { Delete, Check, Circle, Minus } from 'lucide-vue-next'

defineProps<{
  currentInput: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  dot: []
  dash: []
  delete: []
  submit: []
}>()
</script>

<template>
  <div class="flex flex-col items-center gap-6 w-full max-w-md">
    <div class="w-full h-16 bg-slate-800/70 rounded-xl border border-slate-600/50 flex items-center justify-center px-4 overflow-hidden">
      <div class="flex items-center gap-1 min-h-8">
        <template v-if="currentInput">
          <span
            v-for="(char, index) in currentInput"
            :key="index"
            class="text-4xl font-bold text-amber-400 transition-all duration-200"
            :class="{ 'scale-125': index === currentInput.length - 1 }"
          >
            {{ char === '.' ? '·' : '—' }}
          </span>
        </template>
        <span v-else class="text-slate-500 text-lg">等待输入...</span>
      </div>
    </div>

    <div class="flex gap-4 w-full">
      <button
        @click="emit('dot')"
        :disabled="disabled"
        class="flex-1 h-20 rounded-xl bg-gradient-to-b from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-900 font-bold text-4xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/30 border-2 border-amber-400/50"
      >
        <span class="flex items-center justify-center gap-2">
          <Circle class="w-8 h-8 fill-current" />
          <span class="text-sm font-medium">· / .</span>
        </span>
      </button>

      <button
        @click="emit('dash')"
        :disabled="disabled"
        class="flex-1 h-20 rounded-xl bg-gradient-to-b from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-slate-900 font-bold text-4xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/30 border-2 border-orange-400/50"
      >
        <span class="flex items-center justify-center gap-2">
          <Minus class="w-10 h-10 stroke-[4]" />
          <span class="text-sm font-medium">— / -</span>
        </span>
      </button>
    </div>

    <div class="flex gap-4 w-full">
      <button
        @click="emit('delete')"
        :disabled="disabled"
        class="flex-1 h-14 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-600"
      >
        <span class="flex items-center justify-center gap-2">
          <Delete class="w-5 h-5" />
          删除
        </span>
      </button>

      <button
        @click="emit('submit')"
        :disabled="disabled || !currentInput"
        class="flex-1 h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/30"
      >
        <span class="flex items-center justify-center gap-2">
          <Check class="w-5 h-5" />
          确认 (Enter)
        </span>
      </button>
    </div>
  </div>
</template>
