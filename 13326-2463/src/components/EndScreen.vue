<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { useMapGenerator } from '@/composables/useMapGenerator';
import { ORE_TYPES, getDepthConfig } from '@/constants/gameConfig';

const gameStore = useGameStore();
const { generateMap } = useMapGenerator();

const animatedScore = ref(0);
const isNewRecord = computed(() => gameStore.isNewRecord);

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const collectedOres = computed(() => {
  return ORE_TYPES.map(ore => ({
    ...ore,
    count: gameStore.collected[ore.type as keyof typeof gameStore.collected],
    totalValue: ore.baseValue * gameStore.collected[ore.type as keyof typeof gameStore.collected],
  })).filter(ore => ore.count > 0);
});

const totalOres = computed(() => {
  return ORE_TYPES.reduce((sum, ore) => {
    return sum + gameStore.collected[ore.type as keyof typeof gameStore.collected];
  }, 0);
});

const playAgain = () => {
  gameStore.currentDepth = 1;
  gameStore.storedMaps = {};
  const { grid, startX, startY } = generateMap(1);
  gameStore.initGame(grid, startX, startY);
};

const animateScore = () => {
  const target = gameStore.sessionEarnings;
  const duration = 1500;
  const startTime = Date.now();

  const update = () => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeOut = 1 - Math.pow(1 - progress, 3);
    animatedScore.value = Math.floor(target * easeOut);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      animatedScore.value = target;
    }
  };

  requestAnimationFrame(update);
};

onMounted(() => {
  animatedScore.value = 0;
  setTimeout(animateScore, 300);
});
</script>

<template>
  <div class="end-screen">
    <div class="end-content">
      <div v-if="isNewRecord" class="new-record">
        🎉 新纪录！ 🎉
      </div>

      <h2 class="end-title">
        {{ gameStore.stamina <= 0 ? '体力耗尽！' : '探险结束！' }}
      </h2>

      <div class="score-display">
        <span class="score-label">最终收益</span>
        <span class="score-value">{{ animatedScore }} 💰</span>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <span class="stat-icon">💰</span>
          <span class="stat-value">{{ gameStore.gold }}</span>
          <span class="stat-label">总金币</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">⬇️</span>
          <span class="stat-value">{{ gameStore.maxReachedDepth }}层</span>
          <span class="stat-label">最深深度</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">💎</span>
          <span class="stat-value">{{ totalOres }}</span>
          <span class="stat-label">矿石总数</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">🏆</span>
          <span class="stat-value">{{ gameStore.maxSingleEarnings }}</span>
          <span class="stat-label">最高纪录</span>
        </div>
      </div>

      <div v-if="collectedOres.length > 0" class="ores-summary">
        <h3 class="summary-title">收获明细</h3>
        <div class="ores-list">
          <div
            v-for="ore in collectedOres"
            :key="ore.type"
            class="ore-summary-item"
            :style="{ '--ore-color': ore.color }"
          >
            <span class="ore-emoji">{{ ore.emoji }}</span>
            <span class="ore-name">{{ ore.name }}</span>
            <span class="ore-count">x{{ ore.count }}</span>
            <span class="ore-total">+{{ ore.totalValue }}💰</span>
          </div>
        </div>
      </div>

      <div v-else class="no-ores">
        <p>😅 这次什么都没挖到...</p>
        <p>下次加油！</p>
      </div>

      <div class="action-buttons">
        <button class="play-again-btn" @click="playAgain">
          🔄 再来一局
        </button>
        <button class="upgrade-btn" @click="gameStore.openUpgrade()">
          ⬆️ 升级工坊
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.end-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 1000;
  animation: fadeIn 0.3s ease-out;
  overflow-y: auto;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.end-content {
  background: linear-gradient(180deg, #4E342E 0%, #2D1B0E 100%);
  border: 4px solid #8D6E63;
  border-radius: 16px;
  padding: 28px;
  max-width: 480px;
  width: 100%;
  text-align: center;
  animation: scaleIn 0.5s ease-out;
  box-shadow: 0 20px 60px rgba(0,0,0,0.5);
  margin: auto;
}

@keyframes scaleIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.new-record {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFD54F;
  background: rgba(255,213,79,0.15);
  border: 2px solid #FFD54F;
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 16px;
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.03); }
}

.end-title {
  font-family: 'Press Start 2P', cursive;
  font-size: 18px;
  color: #FFB74D;
  margin: 0 0 20px 0;
  text-shadow: 2px 2px 0 #3E2723;
}

.score-display {
  background: rgba(0,0,0,0.3);
  border-radius: 12px;
  padding: 18px;
  margin-bottom: 20px;
}

.score-label {
  display: block;
  font-family: 'VT323', monospace;
  font-size: 22px;
  color: #A1887F;
  margin-bottom: 6px;
}

.score-value {
  font-family: 'Press Start 2P', cursive;
  font-size: 36px;
  color: #FFD54F;
  text-shadow:
    0 0 20px rgba(255,213,79,0.5),
    4px 4px 0 #5D4037;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin-bottom: 20px;
}

.stat-item {
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
  padding: 12px 8px;
}

.stat-icon {
  font-size: 20px;
  display: block;
  margin-bottom: 6px;
}

.stat-value {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFF;
  display: block;
  margin-bottom: 4px;
}

.stat-label {
  font-family: 'VT323', monospace;
  font-size: 16px;
  color: #A1887F;
}

.summary-title {
  font-family: 'Press Start 2P', cursive;
  font-size: 11px;
  color: #FFB74D;
  margin: 0 0 12px 0;
  text-align: left;
}

.ores-summary {
  margin-bottom: 20px;
}

.ores-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ore-summary-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
  border-left: 4px solid var(--ore-color);
  animation: slideIn 0.3s ease-out backwards;
}

.ore-summary-item:nth-child(1) { animation-delay: 0.6s; }
.ore-summary-item:nth-child(2) { animation-delay: 0.7s; }
.ore-summary-item:nth-child(3) { animation-delay: 0.8s; }
.ore-summary-item:nth-child(4) { animation-delay: 0.9s; }

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.ore-emoji {
  font-size: 20px;
}

.ore-name {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #EFEBE9;
  flex: 1;
  text-align: left;
}

.ore-count {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #A1887F;
}

.ore-total {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #4CAF50;
  min-width: 60px;
  text-align: right;
}

.no-ores {
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
}

.no-ores p {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #A1887F;
  margin: 6px 0;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.play-again-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: white;
  background: linear-gradient(180deg, #FF8F00 0%, #E65100 100%);
  border: none;
  border-radius: 8px;
  padding: 14px 32px;
  cursor: pointer;
  box-shadow:
    0 5px 0 #BF360C,
    0 10px 30px rgba(255,143,0,0.3);
  transition: all 0.15s;
}

.play-again-btn:hover {
  transform: translateY(2px);
  box-shadow:
    0 3px 0 #BF360C,
    0 5px 15px rgba(255,143,0,0.3);
}

.play-again-btn:active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 #BF360C;
}

.upgrade-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 11px;
  color: white;
  background: linear-gradient(180deg, #7B1FA2 0%, #4A148C 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 32px;
  cursor: pointer;
  box-shadow:
    0 4px 0 #311B92,
    0 8px 20px rgba(123,31,162,0.3);
  transition: all 0.15s;
}

.upgrade-btn:hover {
  transform: translateY(2px);
  box-shadow:
    0 2px 0 #311B92,
    0 4px 10px rgba(123,31,162,0.3);
}

@media (max-width: 600px) {
  .end-content {
    padding: 20px;
  }

  .end-title {
    font-size: 14px;
  }

  .score-value {
    font-size: 28px;
  }

  .stat-value {
    font-size: 10px;
  }

  .ore-name {
    font-size: 16px;
  }

  .ore-total {
    min-width: auto;
  }
}
</style>
