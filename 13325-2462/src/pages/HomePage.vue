<template>
  <div class="relative w-full h-screen flex items-center justify-center overflow-hidden" style="background: #000;">
    <div class="relative" :style="containerStyle">
      <GameCanvas @canvasReady="onCanvasReady" />
      <HUDOverlay
        v-if="phase === 'fight' || phase === 'intro' || phase === 'ko' || phase === 'timeup' || phase === 'result'"
        :p1Health="p1HealthPercent"
        :p2Health="p2HealthPercent"
        :p1Energy="p1EnergyPercent"
        :p2Energy="p2EnergyPercent"
        :timer="timerDisplay"
        :p1MaxHealth="p1MaxHealth"
        :p2MaxHealth="p2MaxHealth"
        :p1Name="p1Name"
        :p2Name="p2Name"
      />
      <ControlsHint v-if="phase === 'fight'" />
      <ModeSelector v-if="phase === 'select'" @selectMode="onSelectMode" @selectDifficulty="onSelectDifficulty" :currentMode="gameMode" :currentDifficulty="aiDifficulty" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import GameCanvas from '@/components/GameCanvas.vue'
import HUDOverlay from '@/components/HUDOverlay.vue'
import ControlsHint from '@/components/ControlsHint.vue'
import ModeSelector from '@/components/ModeSelector.vue'
import { GameEngine } from '@/game/engine'
import type { GamePhase, GameMode } from '@/game/engine'
import type { AIDifficulty } from '@/game/ai'
import { MAX_ENERGY } from '@/game/constants'

const engine = ref<GameEngine | null>(null)

const p1HealthPercent = ref(100)
const p2HealthPercent = ref(100)
const p1EnergyPercent = ref(0)
const p2EnergyPercent = ref(0)
const timerDisplay = ref(60)
const phase = ref<GamePhase>('select')
const gameMode = ref<GameMode>('ai')
const aiDifficulty = ref<AIDifficulty>('normal')
const p1MaxHealth = ref(1000)
const p2MaxHealth = ref(1000)
const p1Name = ref('P1')
const p2Name = ref('P2')

const containerStyle = computed(() => ({
  width: '960px',
  height: '540px',
  maxWidth: '100vw',
  maxHeight: '100vh',
  aspectRatio: '960 / 540',
}))

function onCanvasReady(canvas: HTMLCanvasElement) {
  const gameEngine = new GameEngine(canvas)
  engine.value = gameEngine

  gameEngine.setGameMode(gameMode.value, aiDifficulty.value)

  gameEngine.onStateChange = (state) => {
    if (state.p1) {
      p1HealthPercent.value = (state.p1.health / state.p1.maxHealth) * 100
      p1EnergyPercent.value = (state.p1.energy / MAX_ENERGY) * 100
      p1MaxHealth.value = state.p1.maxHealth
      p1Name.value = state.p1.name
    }
    if (state.p2) {
      p2HealthPercent.value = (state.p2.health / state.p2.maxHealth) * 100
      p2EnergyPercent.value = (state.p2.energy / MAX_ENERGY) * 100
      p2MaxHealth.value = state.p2.maxHealth
      p2Name.value = state.p2.name
    }
    timerDisplay.value = state.timer
    phase.value = state.phase
  }

  gameEngine.start()
}

function onSelectMode(mode: GameMode) {
  gameMode.value = mode
  if (engine.value) {
    engine.value.setGameMode(mode, aiDifficulty.value)
  }
}

function onSelectDifficulty(difficulty: AIDifficulty) {
  aiDifficulty.value = difficulty
  if (engine.value) {
    engine.value.setGameMode(gameMode.value, difficulty)
  }
}

onUnmounted(() => {
  if (engine.value) {
    engine.value.stop()
  }
})
</script>
