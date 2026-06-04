<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { ORE_TYPES, HAZARD_TYPES, DEPTH_CONFIGS } from '@/constants/gameConfig';

const emit = defineEmits<{
  (e: 'start'): void;
}>();

const gameStore = useGameStore();

const playerStatsDisplay = computed(() => {
  return {
    staminaLevel: gameStore.playerStats?.staminaUpgrade || 1,
    pickaxeLevel: gameStore.playerStats?.pickaxeUpgrade || 1,
    backpackLevel: gameStore.playerStats?.backpackUpgrade || 1,
    luckLevel: gameStore.playerStats?.luckUpgrade || 1,
  };
});
</script>

<template>
  <div class="start-screen">
    <div class="start-content">
      <div class="title-wrapper">
        <h1 class="game-title">
          <span class="title-icon">⛏️</span>
          矿井探宝
          <span class="title-icon">💎</span>
        </h1>
        <p class="subtitle">探索10层神秘矿井，挖掘传说宝藏</p>
      </div>

      <div class="stats-row" v-if="gameStore.gold > 0">
        <div class="mini-stat">
          <span class="mini-icon">💰</span>
          <span class="mini-value">{{ gameStore.gold }}</span>
        </div>
        <div class="mini-stat">
          <span class="mini-icon">⬇️</span>
          <span class="mini-value">{{ gameStore.maxReachedDepth }}层</span>
        </div>
        <div class="mini-stat">
          <span class="mini-icon">🏆</span>
          <span class="mini-value">{{ gameStore.maxSingleEarnings }}</span>
        </div>
      </div>

      <div class="player-stats" v-if="gameStore.playerStats">
        <div class="stat-tag">Lv.{{ playerStatsDisplay.staminaLevel }} 体力</div>
        <div class="stat-tag">Lv.{{ playerStatsDisplay.pickaxeLevel }} 镐子</div>
        <div class="stat-tag">Lv.{{ playerStatsDisplay.backpackLevel }} 背包</div>
        <div class="stat-tag">Lv.{{ playerStatsDisplay.luckLevel }} 幸运</div>
      </div>

      <button class="start-btn" @click="emit('start')">
        开始探险
      </button>

      <div class="instructions">
        <h3 class="instructions-title">操作说明</h3>
        <div class="instructions-grid">
          <div class="instruction-item">
            <span class="key">↑ W</span>
            <span class="desc">向上移动</span>
          </div>
          <div class="instruction-item">
            <span class="key">↓ S</span>
            <span class="desc">向下移动</span>
          </div>
          <div class="instruction-item">
            <span class="key">← A</span>
            <span class="desc">向左移动</span>
          </div>
          <div class="instruction-item">
            <span class="key">→ D</span>
            <span class="desc">向右移动</span>
          </div>
        </div>
      </div>

      <div class="legend">
        <h3 class="legend-title">矿石图鉴 (8种)</h3>
        <div class="legend-grid">
          <div
            v-for="ore in ORE_TYPES"
            :key="ore.type"
            class="legend-item ore-item"
            :style="{ '--item-color': ore.color }"
          >
            <span class="legend-emoji">{{ ore.emoji }}</span>
            <span class="legend-name">{{ ore.name }}</span>
            <span class="legend-depth">{{ ore.minDepth }}层+</span>
            <span class="legend-value">{{ ore.baseValue }}💰</span>
          </div>
        </div>

        <h3 class="legend-title danger-title">危险区域</h3>
        <div class="legend-grid">
          <div
            v-for="hazard in HAZARD_TYPES"
            :key="hazard.type"
            class="legend-item hazard-item"
          >
            <span class="legend-emoji">{{ hazard.emoji }}</span>
            <span class="legend-name">{{ hazard.name }}</span>
            <span class="legend-depth">{{ hazard.minDepth }}层+</span>
            <span class="legend-value">-{{ hazard.staminaDamage }}</span>
          </div>
        </div>
      </div>

      <div class="tips">
        <p>⬇️ 找到楼梯可前往更深层，矿物价值翻倍！</p>
        <p>🏪 挖到矿石后可在市场出售获得金币</p>
        <p>⬆️ 使用金币升级矿工，挑战更深层！</p>
        <p>⚠️ 深层危险更多，做好准备再下探！</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-screen {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background:
    radial-gradient(ellipse at top, rgba(255,143,0,0.1) 0%, transparent 50%),
    linear-gradient(180deg, #1A120B 0%, #0D0D0D 100%);
}

.start-content {
  max-width: 550px;
  width: 100%;
  text-align: center;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.title-wrapper {
  margin-bottom: 16px;
}

.game-title {
  font-family: 'Press Start 2P', cursive;
  font-size: 26px;
  color: #FFB74D;
  margin: 0 0 8px 0;
  text-shadow:
    0 0 10px rgba(255,183,77,0.5),
    4px 4px 0 #5D4037;
  line-height: 1.4;
}

.title-icon {
  display: inline-block;
  animation: bounce 1s ease-in-out infinite alternate;
}

.title-icon:last-child {
  animation-delay: 0.5s;
}

@keyframes bounce {
  from { transform: translateY(0); }
  to { transform: translateY(-8px); }
}

.subtitle {
  font-family: 'VT323', monospace;
  font-size: 22px;
  color: #A1887F;
  margin: 0;
}

.stats-row {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 12px;
}

.mini-stat {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(0,0,0,0.3);
  border-radius: 20px;
}

.mini-icon {
  font-size: 18px;
}

.mini-value {
  font-family: 'Press Start 2P', cursive;
  font-size: 11px;
  color: #FFD54F;
}

.player-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
  margin-bottom: 16px;
}

.stat-tag {
  font-family: 'VT323', monospace;
  font-size: 16px;
  padding: 4px 12px;
  background: rgba(255,183,77,0.15);
  border: 1px solid #FFB74D;
  border-radius: 12px;
  color: #FFB74D;
}

.start-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 16px;
  color: white;
  background: linear-gradient(180deg, #FF8F00 0%, #E65100 100%);
  border: none;
  border-radius: 8px;
  padding: 18px 48px;
  cursor: pointer;
  box-shadow:
    0 6px 0 #BF360C,
    0 10px 30px rgba(255,143,0,0.3);
  transition: all 0.15s;
  margin-bottom: 24px;
  animation: breathe 2s ease-in-out infinite;
}

@keyframes breathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.start-btn:hover {
  transform: translateY(3px) scale(1.02);
  box-shadow:
    0 3px 0 #BF360C,
    0 5px 15px rgba(255,143,0,0.3);
}

.start-btn:active {
  transform: translateY(6px);
  box-shadow: 0 0 0 #BF360C;
}

.instructions {
  background: rgba(30,20,10,0.8);
  border: 2px solid #5D4037;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 16px;
}

.instructions-title,
.legend-title {
  font-family: 'Press Start 2P', cursive;
  font-size: 11px;
  color: #FFB74D;
  margin: 0 0 12px 0;
}

.instructions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.instruction-item {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: center;
}

.key {
  font-family: 'Press Start 2P', cursive;
  font-size: 9px;
  background: #5D4037;
  color: #FFB74D;
  padding: 6px 10px;
  border-radius: 4px;
  box-shadow: 0 2px 0 #3E2723;
}

.desc {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #A1887F;
}

.legend {
  background: rgba(30,20,10,0.8);
  border: 2px solid #5D4037;
  border-radius: 8px;
  padding: 14px;
  margin-bottom: 16px;
}

.legend-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 14px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px;
  background: rgba(0,0,0,0.3);
  border-radius: 6px;
  border: 1px solid var(--item-color, transparent);
}

.legend-item:last-child {
  margin-bottom: 0;
}

.legend-emoji {
  font-size: 18px;
}

.legend-name {
  font-family: 'VT323', monospace;
  font-size: 16px;
  color: #EFEBE9;
  flex: 1;
  text-align: left;
}

.legend-depth {
  font-family: 'VT323', monospace;
  font-size: 14px;
  color: #81D4FA;
  margin-right: 4px;
}

.legend-value {
  font-family: 'Press Start 2P', cursive;
  font-size: 9px;
}

.ore-item .legend-value {
  color: #4CAF50;
}

.hazard-item .legend-value {
  color: #EF4444;
}

.danger-title {
  color: #EF4444;
}

.tips {
  text-align: left;
}

.tips p {
  font-family: 'VT323', monospace;
  font-size: 17px;
  color: #A1887F;
  margin: 6px 0;
  padding-left: 8px;
  border-left: 3px solid #5D4037;
}

@media (max-width: 600px) {
  .game-title {
    font-size: 20px;
  }

  .start-btn {
    font-size: 14px;
    padding: 16px 32px;
  }

  .instructions-grid,
  .legend-grid {
    grid-template-columns: 1fr;
  }

  .legend-name {
    font-size: 16px;
  }

  .stats-row {
    flex-wrap: wrap;
  }
}
</style>
