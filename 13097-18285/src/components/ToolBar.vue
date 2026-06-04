<script setup lang="ts">
import type { ColorPalette } from '@/data/colors'

const props = defineProps<{
  mode: 'fill' | 'mark'
  canUndo: boolean
  isColorMode?: boolean
  selectedColorId?: number
  colors?: ColorPalette[]
  zoomLevel?: number
  hintCount?: number
  autoFillCount?: number
}>()

const emit = defineEmits<{
  undo: []
  reset: []
  toggleMode: []
  autoFill: []
  autoMark: []
  hint: []
  selectColor: [colorId: number]
  zoomIn: []
  zoomOut: []
  resetZoom: []
}>()
</script>

<template>
  <div class="w-full">
    <div v-if="isColorMode && colors" class="mb-4">
      <div class="text-xs text-white/50 mb-2 font-medium">选择颜色</div>
      <div class="flex gap-2 flex-wrap justify-center">
        <button
          v-for="color in colors.filter(c => c.id > 0)"
          :key="color.id"
          class="w-8 h-8 rounded-lg ring-2 transition-all"
          :class="selectedColorId === color.id ? 'ring-offset-2 ring-white' : 'ring-transparent hover:scale-110'"
          :style="{ backgroundColor: color.hex }"
          :title="color.name"
          @click="emit('selectColor', color.id)"
        />
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-center gap-2">
      <button
        @click="emit('toggleMode')"
        class="flex items-center gap-2 px-4 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2"
        :class="[
          mode === 'fill'
            ? 'bg-accent border-accent text-white shadow-lg shadow-accent/30'
            : 'bg-transparent border-accent/50 text-accent hover:bg-accent/10'
        ]"
      >
        <svg v-if="mode === 'fill'" class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm0 2h12v12H4V4z" clip-rule="evenodd" />
          <rect x="5" y="5" width="10" height="10" rx="1" />
        </svg>
        <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <line x1="6" y1="6" x2="18" y2="18" stroke-linecap="round" />
          <line x1="18" y1="6" x2="6" y2="18" stroke-linecap="round" />
        </svg>
        {{ mode === 'fill' ? '填充模式' : '标记模式' }}
      </button>

      <div class="w-px h-8 bg-white/10 mx-1" />

      <button
        @click="emit('autoFill')"
        class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-emerald-500/20 border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/30"
        title="自动填充确定格"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        自动填充
        <span v-if="autoFillCount" class="text-xs opacity-70">{{ autoFillCount }}</span>
      </button>

      <button
        @click="emit('autoMark')"
        class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-blue-500/20 border-blue-400/40 text-blue-300 hover:bg-blue-500/30"
        title="自动标记空格"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        自动标记
      </button>

      <button
        @click="emit('hint')"
        class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-yellow-500/20 border-yellow-400/40 text-yellow-300 hover:bg-yellow-500/30"
        title="提示一个确定格"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        提示
        <span v-if="hintCount" class="text-xs opacity-70">{{ hintCount }}</span>
      </button>

      <div class="w-px h-8 bg-white/10 mx-1" />

      <button
        @click="emit('zoomIn')"
        class="flex items-center justify-center w-10 h-10 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-white/5 border-white/20 text-white/80 hover:bg-white/10"
        title="放大"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
        </svg>
      </button>

      <button
        @click="emit('zoomOut')"
        class="flex items-center justify-center w-10 h-10 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-white/5 border-white/20 text-white/80 hover:bg-white/10"
        title="缩小"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
        </svg>
      </button>

      <button
        @click="emit('resetZoom')"
        class="flex items-center justify-center w-10 h-10 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-white/5 border-white/20 text-white/80 hover:bg-white/10"
        :title="`缩放 ${Math.round((zoomLevel || 1) * 100)}%`"
      >
        <span class="text-xs">{{ Math.round((zoomLevel || 1) * 100) }}%</span>
      </button>

      <div class="w-px h-8 bg-white/10 mx-1" />

      <button
        @click="emit('undo')"
        :disabled="!canUndo"
        class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2"
        :class="[
          canUndo
            ? 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10 hover:border-white/30'
            : 'bg-white/5 border-white/5 text-white/20 cursor-not-allowed'
        ]"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a5 5 0 015 5v2M3 10l4-4M3 10l4 4" />
        </svg>
        撤销
      </button>

      <button
        @click="emit('reset')"
        class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-body text-sm font-medium transition-all duration-200 border-2 bg-white/5 border-white/20 text-white/80 hover:bg-red-500/20 hover:border-red-400/40 hover:text-red-300"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        清空
      </button>
    </div>
  </div>
</template>
