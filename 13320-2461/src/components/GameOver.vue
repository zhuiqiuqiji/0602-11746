<script setup lang="ts">
import { ref } from 'vue'
import type { GameMode } from '@/types'
import Leaderboard from './Leaderboard.vue'

const props = defineProps<{
  score: number
  mode: GameMode
}>()

const emit = defineEmits<{
  restart: []
  modeSelect: []
}>()

const showLeaderboard = ref(false)
</script>

<template>
  <div class="overlay gameover-overlay">
    <div class="gameover-panel">
      <h2 class="gameover-title">GAME OVER</h2>
      
      <div class="final-score">
        <span class="score-label">最终得分</span>
        <span class="score-value">{{ score.toString().padStart(6, '0') }}</span>
      </div>

      <div class="button-group">
        <button class="neon-btn restart-btn" @click="emit('restart')">
          🔄 再来一局
        </button>
        <button class="neon-btn mode-btn" @click="emit('modeSelect')">
          🎮 选择模式
        </button>
        <button class="neon-btn leaderboard-btn" @click="showLeaderboard = true">
          🏆 保存并查看排行
        </button>
      </div>
    </div>

    <Leaderboard
      v-if="showLeaderboard"
      :score="props.score"
      :mode="props.mode"
      :show-save="true"
      @close="showLeaderboard = false"
    />
  </div>
</template>

<style scoped>
.gameover-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(10, 10, 46, 0.9);
  backdrop-filter: blur(6px);
  z-index: 20;
}

.gameover-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 32px 40px;
  border: 2px solid #ff4444;
  border-radius: 12px;
  background: rgba(20, 20, 60, 0.95);
  box-shadow: 0 0 30px rgba(255, 68, 68, 0.3);
}

.gameover-title {
  font-family: 'Press Start 2P', monospace;
  font-size: 24px;
  color: #ff4444;
  text-shadow: 0 0 20px #ff4444, 0 0 40px #ff0000;
  letter-spacing: 2px;
}

.final-score {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.score-label {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #8888cc;
}

.score-value {
  font-family: 'Press Start 2P', monospace;
  font-size: 20px;
  color: #ffe600;
  text-shadow: 0 0 15px #ffe600;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.neon-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #ffe600;
  background: transparent;
  border: 2px solid #ffe600;
  border-radius: 6px;
  padding: 10px 20px;
  cursor: pointer;
  text-shadow: 0 0 8px #ffe600;
  box-shadow: 0 0 10px rgba(255, 230, 0, 0.3), inset 0 0 10px rgba(255, 230, 0, 0.1);
  transition: all 0.2s;
  width: 100%;
}

.neon-btn:hover {
  background: rgba(255, 230, 0, 0.1);
  box-shadow: 0 0 20px rgba(255, 230, 0, 0.5), inset 0 0 20px rgba(255, 230, 0, 0.2);
}

.mode-btn {
  color: #00ffff;
  border-color: #00ffff;
  text-shadow: 0 0 8px #00ffff;
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.3), inset 0 0 10px rgba(0, 255, 255, 0.1);
}

.mode-btn:hover {
  background: rgba(0, 255, 255, 0.1);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(0, 255, 255, 0.2);
}

.leaderboard-btn {
  color: #ffd700;
  border-color: #ffd700;
  text-shadow: 0 0 8px #ffd700;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.3), inset 0 0 10px rgba(255, 215, 0, 0.1);
}

.leaderboard-btn:hover {
  background: rgba(255, 215, 0, 0.1);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.5), inset 0 0 20px rgba(255, 215, 0, 0.2);
}
</style>
