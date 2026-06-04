<script setup lang="ts">
import { useGameStore } from '@/stores/gameStore'

const store = useGameStore()
</script>

<template>
  <div class="status-bar">
    <div class="status-item">
      <span class="label">SCORE</span>
      <span class="value score-value">{{ store.displayScore }}</span>
    </div>
    <div class="status-item">
      <span class="label">HIGH</span>
      <span class="value high-value">{{ store.displayHighScore }}</span>
    </div>
    <div class="status-item">
      <span class="label">LEVEL</span>
      <span class="value level-value">{{ store.level }}</span>
    </div>
    <div class="status-item" v-if="store.gameMode === 'survival'">
      <span class="label">TIME</span>
      <span class="value survival-value">{{ store.displaySurvivalTime }}</span>
    </div>
    <div class="status-item" v-else>
      <span class="label">TIME</span>
      <span class="value" :class="{ 'time-warning': store.timeLeft <= 15 }">{{ store.displayTime }}</span>
    </div>
    <div class="status-item lives-item">
      <span class="label">LIVES</span>
      <span class="lives-display">
        <span v-for="i in store.lives" :key="i" class="life-icon">●</span>
        <span v-for="i in (3 - store.lives)" :key="'e' + i" class="life-icon empty">○</span>
      </span>
    </div>
  </div>
</template>

<style scoped>
.status-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 8px 16px;
  background: rgba(26, 26, 94, 0.6);
  border: 1px solid rgba(68, 68, 255, 0.3);
  border-radius: 8px;
  font-family: 'Press Start 2P', monospace;
  flex-wrap: wrap;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.label {
  font-size: 8px;
  color: #8888cc;
  letter-spacing: 1px;
}

.value {
  font-size: 12px;
  color: #ffffff;
  text-shadow: 0 0 6px rgba(255, 255, 255, 0.5);
}

.score-value {
  color: #ffe600;
  text-shadow: 0 0 8px rgba(255, 230, 0, 0.6);
}

.high-value {
  color: #00ffff;
  text-shadow: 0 0 8px rgba(0, 255, 255, 0.6);
}

.level-value {
  color: #ff8c00;
  text-shadow: 0 0 8px rgba(255, 140, 0, 0.6);
}

.time-warning {
  color: #ff4444;
  text-shadow: 0 0 10px rgba(255, 68, 68, 0.8);
  animation: timePulse 0.5s ease-in-out infinite alternate;
}

@keyframes timePulse {
  from { opacity: 1; }
  to { opacity: 0.5; }
}

.lives-display {
  display: flex;
  gap: 4px;
}

.life-icon {
  font-size: 14px;
  color: #ffe600;
  text-shadow: 0 0 6px rgba(255, 230, 0, 0.6);
}

.life-icon.empty {
  color: #333;
  text-shadow: none;
}
</style>
