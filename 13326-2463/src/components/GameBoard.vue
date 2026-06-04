<script setup lang="ts">
import { computed, watch } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { useMapGenerator } from '@/composables/useMapGenerator';
import {
  GRID_SIZE,
  CELL_SIZE,
  CellType,
  getOreConfig,
  getHazardConfig,
  Direction,
  MAX_DEPTH,
} from '@/constants/gameConfig';

const gameStore = useGameStore();
const { generateMap } = useMapGenerator();

watch(() => gameStore.currentDepth, (newDepth, oldDepth) => {
  if (gameStore.storedMaps[newDepth]) {
    gameStore.setGrid(JSON.parse(JSON.stringify(gameStore.storedMaps[newDepth])));
  } else {
    const { grid } = generateMap(newDepth);
    gameStore.setGrid(grid);
    gameStore.storedMaps[newDepth] = JSON.parse(JSON.stringify(grid));
  }
}, { immediate: false });

const getCellContent = (type: CellType): { emoji: string; color?: string; glow?: boolean } => {
  switch (type) {
    case CellType.WALL:
      return { emoji: '' };
    case CellType.PATH:
      return { emoji: '' };
    case CellType.ENTRANCE:
      return { emoji: '🚪', glow: true };
    case CellType.STAIRS_DOWN:
      return { emoji: '⬇️', glow: true };
    case CellType.STAIRS_UP:
      return { emoji: '⬆️', glow: true };
    default: {
      const oreConfig = getOreConfig(type);
      if (oreConfig) {
        return { emoji: oreConfig.emoji, color: oreConfig.color, glow: true };
      }
      const hazardConfig = getHazardConfig(type);
      if (hazardConfig) {
        return { emoji: hazardConfig.emoji, glow: true };
      }
      return { emoji: '' };
    }
  }
};

const getCellClass = (type: CellType): string => {
  switch (type) {
    case CellType.WALL:
      return 'cell wall';
    case CellType.PATH:
      return 'cell path';
    case CellType.ENTRANCE:
      return 'cell entrance';
    case CellType.STAIRS_DOWN:
      return 'cell stairs-down';
    case CellType.STAIRS_UP:
      return 'cell stairs-up';
    default:
      if (getOreConfig(type)) return 'cell ore';
      if (getHazardConfig(type)) return 'cell hazard';
      return 'cell path';
  }
};

const playerStyle = computed(() => {
  const x = gameStore.playerX * CELL_SIZE;
  const y = gameStore.playerY * CELL_SIZE;
  return {
    transform: `translate(${x}px, ${y}px)`,
  };
});

const playerEmoji = computed(() => {
  switch (gameStore.playerDirection) {
    case Direction.UP:
      return '⛏️';
    case Direction.DOWN:
      return '👷';
    case Direction.LEFT:
      return '👷';
    case Direction.RIGHT:
      return '👷';
    default:
      return '👷';
  }
});

const gridSize = computed(() => GRID_SIZE * CELL_SIZE);

const getFloatingScoreStyle = (fs: { x: number; y: number; color: string }) => {
  return {
    left: `${fs.x * CELL_SIZE + CELL_SIZE / 2}px`,
    top: `${fs.y * CELL_SIZE}px`,
    color: fs.color,
  };
};

const canGoDown = computed(() => gameStore.currentDepth < MAX_DEPTH);
const canGoUp = computed(() => gameStore.currentDepth > 1);
</script>

<template>
  <div
    class="game-board-wrapper"
    :class="{ 'shake': gameStore.showShake, 'hazard-border': gameStore.showShake }"
  >
    <div class="depth-indicator">
      <span v-if="canGoUp" class="depth-arrow up" @click="gameStore.goUp()">⬆️ 上层</span>
      <span class="depth-label">第 {{ gameStore.currentDepth }} 层</span>
      <span v-if="canGoDown" class="depth-arrow down" @click="gameStore.goDeeper()">⬇️ 下层</span>
    </div>

    <div
      class="game-board"
      :class="{ 'depth-changing': gameStore.depthChanging }"
      :style="{ width: gridSize + 'px', height: gridSize + 'px' }"
    >
      <div
        v-for="(row, y) in gameStore.grid"
        :key="`${gameStore.currentDepth}-${y}`"
        class="row"
      >
        <div
          v-for="(cell, x) in row"
          :key="`${gameStore.currentDepth}-${x}-${y}`"
          :class="getCellClass(cell)"
          :style="{ width: CELL_SIZE + 'px', height: CELL_SIZE + 'px' }"
        >
          <span
            v-if="getCellContent(cell).emoji"
            class="cell-content"
            :class="{ 'glow': getCellContent(cell).glow }"
            :style="{ color: getCellContent(cell).color }"
          >
            {{ getCellContent(cell).emoji }}
          </span>
        </div>
      </div>

      <div
        class="player"
        :style="playerStyle"
      >
        <span class="player-emoji">{{ playerEmoji }}</span>
      </div>

      <div
        v-for="fs in gameStore.floatingScores"
        :key="fs.id"
        class="floating-score"
        :style="getFloatingScoreStyle(fs)"
      >
        +{{ fs.value }}
      </div>

      <div v-if="gameStore.leaveConfirm" class="leave-confirm-overlay">
        <div class="leave-confirm-box">
          <p class="confirm-text">确定要离开矿井吗？</p>
          <p class="confirm-hint">当前收益: {{ gameStore.sessionEarnings }} 金币</p>
          <div class="confirm-buttons">
            <button class="btn btn-yes" @click="gameStore.confirmLeave(true)">
              离开 (Enter)
            </button>
            <button class="btn btn-no" @click="gameStore.confirmLeave(false)">
              继续探索 (Esc)
            </button>
          </div>
        </div>
      </div>
    </div>

    <Transition name="event">
      <div v-if="gameStore.currentEvent" class="event-banner">
        <span class="event-icon">{{ gameStore.currentEvent.emoji }}</span>
        <span class="event-name">{{ gameStore.currentEvent.name }}</span>
        <span class="event-desc">{{ gameStore.currentEvent.description }}</span>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.game-board-wrapper {
  position: relative;
  border: 4px solid #5D4037;
  border-radius: 8px;
  background: #1A120B;
  padding: 4px;
  box-shadow:
    inset 0 0 30px rgba(0,0,0,0.5),
    0 10px 30px rgba(0,0,0,0.5);
  transition: border-color 0.2s;
}

.game-board-wrapper.hazard-border {
  border-color: #EF4444;
  box-shadow:
    inset 0 0 30px rgba(239,68,68,0.3),
    0 10px 30px rgba(239,68,68,0.3);
}

.shake {
  animation: shake 0.3s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-5px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
}

.depth-indicator {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  margin-bottom: 4px;
  background: rgba(0,0,0,0.3);
  border-radius: 6px;
}

.depth-label {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #81D4FA;
}

.depth-arrow {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #FFB74D;
  cursor: pointer;
  padding: 6px 10px;
  background: rgba(255,183,77,0.1);
  border-radius: 4px;
  transition: all 0.15s;
}

.depth-arrow:hover {
  background: rgba(255,183,77,0.2);
  transform: scale(1.05);
}

.game-board {
  position: relative;
  background: #2D1B0E;
  transition: opacity 0.3s, transform 0.3s;
}

.game-board.depth-changing {
  opacity: 0;
  transform: scale(0.95);
}

.row {
  display: flex;
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1px solid rgba(0,0,0,0.2);
  transition: background-color 0.15s;
}

.cell.wall {
  background: linear-gradient(135deg, #4A4A4A 0%, #2D2D2D 100%);
  box-shadow: inset 2px 2px 4px rgba(255,255,255,0.1), inset -2px -2px 4px rgba(0,0,0,0.3);
}

.cell.path {
  background: linear-gradient(135deg, #6D4C41 0%, #5D4037 100%);
}

.cell.entrance {
  background: linear-gradient(135deg, #8D6E63 0%, #6D4C41 100%);
}

.cell.stairs-down {
  background: linear-gradient(135deg, #5D4037 0%, #3E2723 100%);
  border: 2px solid #FF8F00;
}

.cell.stairs-up {
  background: linear-gradient(135deg, #6D4C41 0%, #5D4037 100%);
  border: 2px solid #81D4FA;
}

.cell.ore {
  background: linear-gradient(135deg, #6D4C41 0%, #5D4037 100%);
}

.cell.hazard {
  background: linear-gradient(135deg, #6D4C41 0%, #5D4037 100%);
}

.cell-content {
  font-size: 20px;
  line-height: 1;
}

.cell-content.glow {
  animation: glow 1.5s ease-in-out infinite alternate;
}

@keyframes glow {
  from {
    filter: drop-shadow(0 0 2px currentColor);
    transform: scale(1);
  }
  to {
    filter: drop-shadow(0 0 8px currentColor);
    transform: scale(1.1);
  }
}

.player {
  position: absolute;
  width: v-bind('CELL_SIZE + "px"');
  height: v-bind('CELL_SIZE + "px"');
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease-out;
  z-index: 10;
}

.player-emoji {
  font-size: 24px;
  line-height: 1;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));
  animation: playerBounce 0.5s ease-in-out infinite alternate;
}

@keyframes playerBounce {
  from { transform: translateY(0); }
  to { transform: translateY(-3px); }
}

.floating-score {
  position: absolute;
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  font-weight: bold;
  text-shadow: 2px 2px 0 rgba(0,0,0,0.8);
  pointer-events: none;
  z-index: 20;
  animation: floatUp 1s ease-out forwards;
  transform: translateX(-50%);
}

@keyframes floatUp {
  0% {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateX(-50%) translateY(-40px);
  }
}

.leave-confirm-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.leave-confirm-box {
  background: linear-gradient(180deg, #4E342E 0%, #3E2723 100%);
  border: 3px solid #8D6E63;
  border-radius: 8px;
  padding: 24px 32px;
  text-align: center;
  animation: scaleIn 0.3s ease-out;
}

@keyframes scaleIn {
  from { transform: scale(0.8); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.confirm-text {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFB74D;
  margin: 0 0 12px 0;
}

.confirm-hint {
  font-family: 'VT323', monospace;
  font-size: 20px;
  color: #A1887F;
  margin: 0 0 20px 0;
}

.confirm-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 9px;
  padding: 10px 14px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  text-transform: uppercase;
}

.btn-yes {
  background: linear-gradient(180deg, #EF4444 0%, #B91C1C 100%);
  color: white;
  box-shadow: 0 4px 0 #7F1D1D;
}

.btn-yes:hover {
  transform: translateY(2px);
  box-shadow: 0 2px 0 #7F1D1D;
}

.btn-no {
  background: linear-gradient(180deg, #22C55E 0%, #15803D 100%);
  color: white;
  box-shadow: 0 4px 0 #14532D;
}

.btn-no:hover {
  transform: translateY(2px);
  box-shadow: 0 2px 0 #14532D;
}

.event-banner {
  position: absolute;
  top: -50px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: linear-gradient(90deg, #4E342E, #5D4037, #4E342E);
  border: 2px solid #FFD54F;
  border-radius: 8px;
  white-space: nowrap;
}

.event-enter-active,
.event-leave-active {
  transition: all 0.3s ease;
}

.event-enter-from,
.event-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-10px);
}

.event-icon {
  font-size: 20px;
}

.event-name {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #FFD54F;
}

.event-desc {
  font-family: 'VT323', monospace;
  font-size: 16px;
  color: #EFEBE9;
}

@media (max-width: 600px) {
  .cell-content {
    font-size: 16px;
  }

  .player-emoji {
    font-size: 20px;
  }

  .floating-score {
    font-size: 10px;
  }

  .confirm-text {
    font-size: 10px;
  }

  .btn {
    font-size: 8px;
    padding: 8px 10px;
  }

  .depth-label {
    font-size: 10px;
  }

  .depth-arrow {
    font-size: 8px;
    padding: 4px 6px;
  }

  .event-banner {
    flex-wrap: wrap;
    justify-content: center;
    text-align: center;
    padding: 6px 10px;
  }

  .event-name {
    font-size: 8px;
  }

  .event-desc {
    font-size: 14px;
  }
}
</style>
