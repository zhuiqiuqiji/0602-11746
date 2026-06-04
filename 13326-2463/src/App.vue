<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { useMapGenerator } from '@/composables/useMapGenerator';
import { useKeyboardControl } from '@/composables/usePlayerControl';
import { GameStatus, CELL_SIZE, GRID_SIZE, CellType } from '@/constants/gameConfig';
import StartScreen from '@/components/StartScreen.vue';
import StatusBar from '@/components/StatusBar.vue';
import GameBoard from '@/components/GameBoard.vue';
import EndScreen from '@/components/EndScreen.vue';
import Controls from '@/components/Controls.vue';
import MarketPanel from '@/components/MarketPanel.vue';
import UpgradePanel from '@/components/UpgradePanel.vue';

const gameStore = useGameStore();
const { generateMap } = useMapGenerator();
useKeyboardControl();

const boardScale = ref(1);

const updateScale = () => {
  const maxWidth = Math.min(window.innerWidth - 40, 640);
  const maxHeight = window.innerHeight - 380;
  const boardPixels = GRID_SIZE * CELL_SIZE + 60;
  const scaleX = maxWidth / boardPixels;
  const scaleY = maxHeight / boardPixels;
  boardScale.value = Math.min(scaleX, scaleY, 1);
};

onMounted(() => {
  updateScale();
  window.addEventListener('resize', updateScale);
  gameStore.loadSavedData();
});

onUnmounted(() => {
  window.removeEventListener('resize', updateScale);
});

const startGame = () => {
  gameStore.currentDepth = 1;
  gameStore.storedMaps = {};
  const { grid, startX, startY } = generateMap(1);
  gameStore.initGame(grid, startX, startY);
};

watch(() => gameStore.currentDepth, (newDepth, oldDepth) => {
  if (oldDepth === undefined || oldDepth === newDepth) return;

  const storedMap = gameStore.storedMaps[newDepth];
  if (storedMap) {
    gameStore.setGrid(storedMap);
    const targetStairs = newDepth > oldDepth ? CellType.STAIRS_UP : CellType.STAIRS_DOWN;
    const stairsPos = gameStore.findStairsPosition(targetStairs);
    if (stairsPos) {
      gameStore.playerX = stairsPos.x;
      gameStore.playerY = stairsPos.y;
    } else {
      const { startX, startY } = generateMap(newDepth);
      gameStore.playerX = startX;
      gameStore.playerY = startY;
    }
  } else {
    const { grid, startX, startY } = generateMap(newDepth);
    gameStore.setDepthMap(grid, startX, startY);
  }
});

const isIdle = computed(() => gameStore.status === GameStatus.IDLE);
const isPlaying = computed(() => gameStore.status === GameStatus.PLAYING);
const isEnded = computed(() => gameStore.status === GameStatus.ENDED);
const showMarket = computed(() => gameStore.status === GameStatus.MARKET);
const showUpgrade = computed(() => gameStore.status === GameStatus.UPGRADE);
</script>

<template>
  <div class="game-container">
    <Transition name="fade" mode="out-in">
      <StartScreen v-if="isIdle" key="start" @start="startGame" />
    </Transition>

    <Transition name="fade" mode="out-in">
      <div v-if="isPlaying || showMarket || showUpgrade" key="playing" class="game-playing">
        <StatusBar />
        <div
          class="game-board-container"
          :style="{ transform: `scale(${boardScale})` }"
        >
          <GameBoard />
        </div>
        <Controls />
      </div>
    </Transition>

    <Transition name="fade" mode="out-in">
      <EndScreen v-if="isEnded" key="end" />
    </Transition>

    <MarketPanel v-if="showMarket" />
    <UpgradePanel v-if="showUpgrade" />
  </div>
</template>

<style scoped>
.game-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.game-playing {
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: fadeIn 0.3s ease;
}

.game-board-container {
  transform-origin: top center;
  transition: transform 0.3s ease;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@media (max-width: 600px) {
  .game-container {
    padding: 8px;
  }

  .game-playing {
    width: 100%;
  }
}
</style>
