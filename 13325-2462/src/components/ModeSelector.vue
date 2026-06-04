<template>
  <div class="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto" :style="{ zIndex: 100 }">
    <div class="flex items-center gap-4 p-3 rounded-lg" style="background: rgba(0,0,0,0.7); border: 1px solid #3a3a5e;">
      <div class="flex items-center gap-2">
        <span class="text-xs text-gray-400" style="font-family: 'Press Start 2P', monospace;">MODE:</span>
        <button
          @click="$emit('selectMode', 'ai')"
          class="px-3 py-1 text-xs rounded transition-all"
          :style="currentMode === 'ai' ? activeButtonStyle : inactiveButtonStyle"
        >
          VS AI
        </button>
        <button
          @click="$emit('selectMode', 'vs')"
          class="px-3 py-1 text-xs rounded transition-all"
          :style="currentMode === 'vs' ? activeButtonStyle : inactiveButtonStyle"
        >
          VS HUMAN
        </button>
        <button
          @click="$emit('selectMode', 'training')"
          class="px-3 py-1 text-xs rounded transition-all"
          :style="currentMode === 'training' ? activeButtonStyle : inactiveButtonStyle"
        >
          TRAINING
        </button>
      </div>

      <div v-if="currentMode === 'ai'" class="flex items-center gap-2 border-l border-gray-600 pl-4">
        <span class="text-xs text-gray-400" style="font-family: 'Press Start 2P', monospace;">AI:</span>
        <button
          @click="$emit('selectDifficulty', 'easy')"
          class="px-2 py-1 text-xs rounded transition-all"
          :style="currentDifficulty === 'easy' ? easyStyle : inactiveDiffStyle"
        >
          EASY
        </button>
        <button
          @click="$emit('selectDifficulty', 'normal')"
          class="px-2 py-1 text-xs rounded transition-all"
          :style="currentDifficulty === 'normal' ? normalStyle : inactiveDiffStyle"
        >
          NORMAL
        </button>
        <button
          @click="$emit('selectDifficulty', 'hard')"
          class="px-2 py-1 text-xs rounded transition-all"
          :style="currentDifficulty === 'hard' ? hardStyle : inactiveDiffStyle"
        >
          HARD
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GameMode } from '@/game/engine'
import type { AIDifficulty } from '@/game/ai'

defineProps<{
  currentMode: GameMode
  currentDifficulty: AIDifficulty
}>()

defineEmits<{
  (e: 'selectMode', mode: GameMode): void
  (e: 'selectDifficulty', difficulty: AIDifficulty): void
}>()

const activeButtonStyle = {
  background: 'linear-gradient(135deg, #6644FF, #4422CC)',
  color: '#FFFFFF',
  boxShadow: '0 0 10px #6644FF66',
  fontFamily: "'Press Start 2P', monospace",
}

const inactiveButtonStyle = {
  background: '#1a1a2e',
  color: '#888888',
  fontFamily: "'Press Start 2P', monospace",
}

const easyStyle = {
  background: 'linear-gradient(135deg, #44AA44, #228822)',
  color: '#FFFFFF',
  boxShadow: '0 0 8px #44AA4466',
  fontFamily: "'Press Start 2P', monospace",
}

const normalStyle = {
  background: 'linear-gradient(135deg, #CCAA22, #AA8811)',
  color: '#FFFFFF',
  boxShadow: '0 0 8px #CCAA2266',
  fontFamily: "'Press Start 2P', monospace",
}

const hardStyle = {
  background: 'linear-gradient(135deg, #CC2222, #AA1111)',
  color: '#FFFFFF',
  boxShadow: '0 0 8px #CC222266',
  fontFamily: "'Press Start 2P', monospace",
}

const inactiveDiffStyle = {
  background: '#1a1a2e',
  color: '#666666',
  fontFamily: "'Press Start 2P', monospace",
}
</script>
