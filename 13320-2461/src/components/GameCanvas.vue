<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { useGame } from '@/composables/useGame'
import { useRenderer } from '@/composables/useRenderer'
import { COLS, ROWS } from '@/composables/useMaze'
import type { GameMode, MazeType } from '@/types'
import StatusBar from '@/components/StatusBar.vue'
import ControlPanel from '@/components/ControlPanel.vue'
import GameOver from '@/components/GameOver.vue'
import MobileControls from '@/components/MobileControls.vue'
import ModeSelect from '@/components/ModeSelect.vue'
import Leaderboard from '@/components/Leaderboard.vue'

const store = useGameStore()
const canvasRef = ref<HTMLCanvasElement | null>(null)

const maxCanvasWidth = computed(() => Math.min(window.innerWidth - 40, 630))
const maxCanvasHeight = computed(() => window.innerHeight - 240)
const cellSize = computed(() => {
  const cw = Math.floor(maxCanvasWidth.value / COLS)
  const ch = Math.floor(maxCanvasHeight.value / ROWS)
  return Math.max(16, Math.min(30, cw, ch))
})

const { draw } = useRenderer()
const game = useGame(canvasRef, cellSize)

let renderAnimId = 0
let lastRenderTime = 0

function renderLoop(timestamp: number) {
  const dt = Math.min((timestamp - lastRenderTime) / 1000, 0.05)
  lastRenderTime = timestamp

  if (canvasRef.value) {
    const ctx = canvasRef.value.getContext('2d')
    if (ctx) {
      draw(
        ctx,
        game.getMaze(),
        game.getPacman(),
        game.getGhosts(),
        game.getPopups(),
        game.getPowerUps(),
        game.getFruit(),
        cellSize.value,
        game.getFrightenedTimer(),
        game.getDyingTimer(),
        game.getLevelUpTimer(),
        store.status,
      )
    }
  }

  renderAnimId = requestAnimationFrame(renderLoop)
}

function handleResize() {
  if (canvasRef.value) {
    canvasRef.value.width = COLS * cellSize.value
    canvasRef.value.height = ROWS * cellSize.value
    if (store.status !== 'idle' && store.status !== 'modeselect') {
      game.recalcPositions()
    }
  }
}

onMounted(() => {
  if (canvasRef.value) {
    canvasRef.value.width = COLS * cellSize.value
    canvasRef.value.height = ROWS * cellSize.value
  }
  lastRenderTime = performance.now()
  renderAnimId = requestAnimationFrame(renderLoop)
  window.addEventListener('keydown', game.handleKeyDown)
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  game.destroy()
  cancelAnimationFrame(renderAnimId)
  window.removeEventListener('keydown', game.handleKeyDown)
  window.removeEventListener('resize', handleResize)
})

function handleStart() {
  game.startGame()
}

function handlePause() {
  game.togglePause()
}

function handleDirection(dir: string) {
  game.setDirection(dir as 'up' | 'down' | 'left' | 'right')
}

function selectMode(mode: GameMode, maze: MazeType) {
  store.setGameMode(mode)
  store.setMazeType(maze)
  game.startGame()
}

function showModeSelect() {
  store.setStatus('modeselect')
}

const canvasWidth = computed(() => COLS * cellSize.value)
const canvasHeight = computed(() => ROWS * cellSize.value)
const showLeaderboard = ref(false)
</script>

<template>
  <div class="game-wrapper">
    <StatusBar />

    <div class="canvas-container" :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }">
      <canvas ref="canvasRef" :width="canvasWidth" :height="canvasHeight" />
      
      <ModeSelect
        v-if="store.status === 'idle' || store.status === 'modeselect'"
        @select="selectMode"
        @showLeaderboard="showLeaderboard = true"
      />
      
      <div v-if="store.status === 'paused'" class="overlay pause-overlay">
        <div class="overlay-content">
          <h2 class="pause-title">暂停</h2>
          <button class="neon-btn" @click="handlePause">继续游戏</button>
        </div>
      </div>
      
      <GameOver 
        v-if="store.status === 'gameover'" 
        :score="store.score"
        :mode="store.gameMode"
        @restart="handleStart"
        @modeSelect="showModeSelect"
      />
    </div>

    <ControlPanel
      :status="store.status"
      @start="handleStart"
      @pause="handlePause"
    />

    <MobileControls @direction="handleDirection" />

    <Leaderboard
      v-if="showLeaderboard"
      @close="showLeaderboard = false"
    />
  </div>
</template>

<style scoped>
.game-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px;
  min-height: 100vh;
}

.canvas-container {
  position: relative;
  border: 3px solid #4444ff;
  border-radius: 4px;
  box-shadow: 0 0 20px rgba(68, 68, 255, 0.4), inset 0 0 20px rgba(68, 68, 255, 0.1);
}

canvas {
  display: block;
  background: #0a0a2e;
}

.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.pause-overlay {
  background: rgba(10, 10, 46, 0.8);
  backdrop-filter: blur(4px);
}

.overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.pause-title {
  font-family: 'Press Start 2P', monospace;
  font-size: 24px;
  color: #00ffff;
  text-shadow: 0 0 15px #00ffff;
}

.neon-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 12px;
  color: #ffe600;
  background: transparent;
  border: 2px solid #ffe600;
  border-radius: 6px;
  padding: 12px 24px;
  cursor: pointer;
  text-shadow: 0 0 8px #ffe600;
  box-shadow: 0 0 10px rgba(255, 230, 0, 0.3), inset 0 0 10px rgba(255, 230, 0, 0.1);
  transition: all 0.2s;
}

.neon-btn:hover {
  background: rgba(255, 230, 0, 0.1);
  box-shadow: 0 0 20px rgba(255, 230, 0, 0.5), inset 0 0 20px rgba(255, 230, 0, 0.2);
}
</style>
