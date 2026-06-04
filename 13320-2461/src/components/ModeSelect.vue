<script setup lang="ts">
import { ref } from 'vue'
import type { GameMode, MazeType } from '@/types'

const emit = defineEmits<{
  select: [mode: GameMode, maze: MazeType]
  showLeaderboard: []
}>()

const selectedMode = ref<GameMode>('classic')
const selectedMaze = ref<MazeType>('classic')

const modes = [
  { id: 'classic' as GameMode, name: '经典模式', desc: '吃完所有豆子通关，限时挑战', icon: '🎮' },
  { id: 'timed' as GameMode, name: '限时模式', desc: '在时间内尽可能获得高分', icon: '⏱️' },
  { id: 'survival' as GameMode, name: '无限生存', desc: '幽灵速度持续加快，坚持越久分越高', icon: '💀' },
]

const mazes = [
  { id: 'classic' as MazeType, name: '经典迷宫', icon: '🏛️' },
  { id: 'random' as MazeType, name: '随机迷宫', icon: '🎲' },
  { id: 'spiral' as MazeType, name: '螺旋迷宫', icon: '🌀' },
]

function startGame() {
  emit('select', selectedMode.value, selectedMaze.value)
}
</script>

<template>
  <div class="mode-select-overlay">
    <div class="mode-select-content">
      <h1 class="title">PAC-MAN</h1>
      <p class="subtitle">贪吃豆迷宫</p>

      <div class="section">
        <h3 class="section-title">游戏模式</h3>
        <div class="mode-grid">
          <div
            v-for="mode in modes"
            :key="mode.id"
            class="mode-card"
            :class="{ active: selectedMode === mode.id }"
            @click="selectedMode = mode.id"
          >
            <div class="mode-icon">{{ mode.icon }}</div>
            <div class="mode-name">{{ mode.name }}</div>
            <div class="mode-desc">{{ mode.desc }}</div>
          </div>
        </div>
      </div>

      <div class="section">
        <h3 class="section-title">迷宫类型</h3>
        <div class="maze-buttons">
          <button
            v-for="maze in mazes"
            :key="maze.id"
            class="maze-btn"
            :class="{ active: selectedMaze === maze.id }"
            @click="selectedMaze = maze.id"
          >
            <span class="maze-icon">{{ maze.icon }}</span>
            <span class="maze-name">{{ maze.name }}</span>
          </button>
        </div>
      </div>

      <div class="button-group">
        <button class="start-btn" @click="startGame">
          🎯 开始游戏
        </button>
        <button class="leaderboard-btn" @click="emit('showLeaderboard')">
          🏆 排行榜
        </button>
      </div>

      <p class="hint">方向键/WASD 移动 · 空格暂停</p>
    </div>
  </div>
</template>

<style scoped>
.mode-select-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10, 10, 46, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
  overflow-y: auto;
  padding: 10px;
}

.mode-select-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  max-width: 500px;
  width: 100%;
}

.title {
  font-family: 'Press Start 2P', monospace;
  font-size: 28px;
  color: #ffe600;
  text-shadow: 0 0 20px #ffe600, 0 0 40px #ff8c00;
  margin: 0;
  letter-spacing: 2px;
}

.subtitle {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #00ffff;
  text-shadow: 0 0 10px #00ffff;
  margin: 0;
}

.section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-title {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #ff69b4;
  text-align: center;
  margin: 0;
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  width: 100%;
}

.mode-card {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 10px 6px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.mode-card:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 230, 0, 0.5);
}

.mode-card.active {
  background: rgba(255, 230, 0, 0.15);
  border-color: #ffe600;
  box-shadow: 0 0 15px rgba(255, 230, 0, 0.3);
}

.mode-icon {
  font-size: 24px;
}

.mode-name {
  font-family: 'Press Start 2P', monospace;
  font-size: 8px;
  color: #ffffff;
  text-align: center;
}

.mode-desc {
  font-size: 9px;
  color: #888;
  text-align: center;
  line-height: 1.3;
}

.maze-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.maze-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 2px solid transparent;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.maze-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(0, 255, 255, 0.5);
}

.maze-btn.active {
  background: rgba(0, 255, 255, 0.15);
  border-color: #00ffff;
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.3);
}

.maze-icon {
  font-size: 16px;
}

.maze-name {
  font-family: 'Press Start 2P', monospace;
  font-size: 8px;
  color: #ffffff;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 240px;
}

.start-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 12px;
  color: #000;
  background: linear-gradient(135deg, #ffe600, #ff8c00);
  border: none;
  border-radius: 6px;
  padding: 14px 24px;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(255, 230, 0, 0.5);
  transition: all 0.2s;
  width: 100%;
}

.start-btn:hover {
  transform: scale(1.05);
  box-shadow: 0 0 30px rgba(255, 230, 0, 0.7);
}

.leaderboard-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #ffd700;
  background: transparent;
  border: 2px solid #ffd700;
  border-radius: 6px;
  padding: 10px 20px;
  cursor: pointer;
  text-shadow: 0 0 8px #ffd700;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.3);
  transition: all 0.2s;
  width: 100%;
}

.leaderboard-btn:hover {
  background: rgba(255, 215, 0, 0.1);
  box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
}

.hint {
  font-family: 'Press Start 2P', monospace;
  font-size: 7px;
  color: #666;
  margin: 0;
}
</style>
