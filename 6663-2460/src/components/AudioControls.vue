<script setup lang="ts">
import { Volume2, VolumeX, Gauge, Radio, Waves } from 'lucide-vue-next'
import type { AudioConfig } from '../composables/useMorseAudio'

defineProps<{
  config: AudioConfig
  disabled?: boolean
}>()

const emit = defineEmits<{
  update: [config: Partial<AudioConfig>]
}>()

const presetWpms = [5, 10, 15, 20, 25, 30, 35, 40]
const presetFrequencies = [500, 600, 700, 800, 900, 1000]
</script>

<template>
  <div class="bg-slate-800/50 rounded-2xl p-5 border border-slate-700/50 backdrop-blur-sm">
    <div class="flex items-center gap-2 mb-4">
      <Waves class="w-5 h-5 text-amber-400" />
      <h3 class="font-bold text-white">音频设置</h3>
    </div>

    <div class="space-y-5">
      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm text-slate-400 flex items-center gap-2">
            <Gauge class="w-4 h-4" />
            速度 (WPM)
          </label>
          <span class="text-lg font-bold text-amber-400">{{ config.wpm }}</span>
        </div>
        <input
          type="range"
          :value="config.wpm"
          @input="emit('update', { wpm: Number(($event.target as HTMLInputElement).value) })"
          min="5"
          max="40"
          step="1"
          :disabled="disabled"
          class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-50"
        />
        <div class="flex justify-between mt-2 gap-1">
          <button
            v-for="wpm in presetWpms"
            :key="wpm"
            @click="emit('update', { wpm })"
            :disabled="disabled"
            class="px-2 py-1 text-xs rounded transition-all"
            :class="config.wpm === wpm
              ? 'bg-amber-500 text-slate-900 font-bold'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50'"
          >
            {{ wpm }}
          </button>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm text-slate-400 flex items-center gap-2">
            <Radio class="w-4 h-4" />
            音调 (Hz)
          </label>
          <span class="text-lg font-bold text-cyan-400">{{ config.frequency }}</span>
        </div>
        <input
          type="range"
          :value="config.frequency"
          @input="emit('update', { frequency: Number(($event.target as HTMLInputElement).value) })"
          min="400"
          max="1200"
          step="50"
          :disabled="disabled"
          class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 disabled:opacity-50"
        />
        <div class="flex justify-between mt-2 gap-1">
          <button
            v-for="freq in presetFrequencies"
            :key="freq"
            @click="emit('update', { frequency: freq })"
            :disabled="disabled"
            class="px-2 py-1 text-xs rounded transition-all"
            :class="config.frequency === freq
              ? 'bg-cyan-500 text-slate-900 font-bold'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50'"
          >
            {{ freq }}
          </button>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm text-slate-400 flex items-center gap-2">
            <component :is="config.volume > 0 ? Volume2 : VolumeX" class="w-4 h-4" />
            音量
          </label>
          <span class="text-lg font-bold text-emerald-400">{{ Math.round(config.volume * 100) }}%</span>
        </div>
        <input
          type="range"
          :value="config.volume"
          @input="emit('update', { volume: Number(($event.target as HTMLInputElement).value) })"
          min="0"
          max="1"
          step="0.1"
          :disabled="disabled"
          class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-50"
        />
      </div>

      <div>
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm text-slate-400">
            🎲 噪音干扰
          </label>
          <span class="text-lg font-bold text-orange-400">{{ Math.round(config.noiseLevel * 100) }}%</span>
        </div>
        <input
          type="range"
          :value="config.noiseLevel"
          @input="emit('update', { noiseLevel: Number(($event.target as HTMLInputElement).value) })"
          min="0"
          max="1"
          step="0.1"
          :disabled="disabled"
          class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500 disabled:opacity-50"
        />
      </div>

      <div class="flex items-center justify-between">
        <label class="text-sm text-slate-400">
          📻 法恩斯沃斯模式
          <span class="text-xs block text-slate-500">字符间距独立控制</span>
        </label>
        <button
          @click="emit('update', { farnsworthEnabled: !config.farnsworthEnabled })"
          :disabled="disabled"
          class="relative w-12 h-6 rounded-full transition-all"
          :class="config.farnsworthEnabled ? 'bg-amber-500' : 'bg-slate-600'"
        >
          <span
            class="absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow"
            :class="config.farnsworthEnabled ? 'left-7' : 'left-1'"
          ></span>
        </button>
      </div>

      <div v-if="config.farnsworthEnabled">
        <div class="flex items-center justify-between mb-2">
          <label class="text-sm text-slate-400">字符间距 WPM</label>
          <span class="text-lg font-bold text-amber-400">{{ config.farnsworthWpm }}</span>
        </div>
        <input
          type="range"
          :value="config.farnsworthWpm"
          @input="emit('update', { farnsworthWpm: Number(($event.target as HTMLInputElement).value) })"
          min="5"
          max="20"
          step="1"
          :disabled="disabled"
          class="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500 disabled:opacity-50"
        />
      </div>
    </div>
  </div>
</template>
