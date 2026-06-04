<script setup lang="ts">
import { ref, computed, onUnmounted, watch } from 'vue'
import { Play, RotateCcw, Check, Volume2 } from 'lucide-vue-next'
import { useMorseAudio } from '../composables/useMorseAudio'
import { getMorseCodeForText } from '../utils/morseCode'
import type { AudioConfig } from '../composables/useMorseAudio'

const props = defineProps<{
  question: string
  audioConfig: AudioConfig
  disabled?: boolean
}>()

const emit = defineEmits<{
  submit: [answer: string]
}>()

const userAnswer = ref('')
const showHint = ref(false)

const {
  config: audioState,
  isPlaying,
  playMorseCode,
  stopPlayback,
  updateConfig
} = useMorseAudio(props.audioConfig)

watch(() => props.audioConfig, (newConfig) => {
  updateConfig(newConfig)
}, { deep: true })

watch(() => props.question, () => {
  stopPlayback()
  userAnswer.value = ''
  showHint.value = false
})

const correctMorseCode = computed(() => getMorseCodeForText(props.question) || '')

function playAudio() {
  if (isPlaying.value) {
    stopPlayback()
    return
  }
  playMorseCode(correctMorseCode.value)
}

function handleSubmit() {
  if (!userAnswer.value.trim() || props.disabled) return
  emit('submit', userAnswer.value.toUpperCase().trim())
  userAnswer.value = ''
}

function handleKeydown(e: KeyboardEvent) {
  if (props.disabled || isPlaying.value) return
  if (e.key === 'Enter') {
    e.preventDefault()
    handleSubmit()
  }
}

onUnmounted(() => {
  stopPlayback()
})

defineExpose({
  stopPlayback
})
</script>

<template>
  <div class="flex flex-col items-center gap-6 w-full max-w-md">
    <div class="text-center">
      <div class="text-sm text-slate-400 mb-2">请听音频并输入听到的字符</div>
      <div class="flex items-center justify-center gap-3">
        <button
          @click="playAudio"
          :disabled="disabled"
          class="w-20 h-20 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-amber-500/30 flex items-center justify-center"
        >
          <Play v-if="!isPlaying" class="w-8 h-8 ml-1" />
          <RotateCcw v-else class="w-8 h-8 animate-spin" />
        </button>
        <button
          @click="playAudio"
          :disabled="disabled"
          class="w-14 h-14 rounded-full bg-slate-700 hover:bg-slate-600 text-white transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          title="重复播放"
        >
          <Volume2 class="w-6 h-6" />
        </button>
      </div>
    </div>

    <div v-if="showHint" class="bg-slate-700/50 rounded-lg px-4 py-2 text-center">
      <div class="text-xs text-slate-400">摩斯电码</div>
      <div class="font-mono text-xl text-amber-400">{{ correctMorseCode.replace(/\./g, '·').replace(/-/g, '—') }}</div>
    </div>

    <div class="w-full">
      <div class="relative">
        <input
          v-model="userAnswer"
          type="text"
          :disabled="disabled || isPlaying"
          @keydown="handleKeydown"
          placeholder="输入你的答案..."
          class="w-full h-16 px-6 bg-slate-800/70 border-2 border-slate-600/50 rounded-xl text-center text-3xl font-bold text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed uppercase"
          maxlength="10"
        />
      </div>
    </div>

    <div class="flex gap-3 w-full">
      <button
        @click="showHint = !showHint"
        :disabled="disabled"
        class="flex-1 h-12 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed border border-slate-600"
      >
        {{ showHint ? '隐藏提示' : '显示提示' }}
      </button>
      <button
        @click="handleSubmit"
        :disabled="disabled || isPlaying || !userAnswer.trim()"
        class="flex-1 h-12 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white font-bold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/30"
      >
        <span class="flex items-center justify-center gap-2">
          <Check class="w-5 h-5" />
          确认
        </span>
      </button>
    </div>
  </div>
</template>
