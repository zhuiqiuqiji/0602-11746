<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { getDepthConfig } from '@/constants/gameConfig';

const gameStore = useGameStore();

const staminaPercent = computed(() => (gameStore.stamina / gameStore.maxStamina) * 100);

const staminaBarColor = computed(() => {
  if (staminaPercent.value <= 30) return '#EF4444';
  if (staminaPercent.value <= 60) return '#F59E0B';
  return '#22C55E';
});

const depthConfig = computed(() => getDepthConfig(gameStore.currentDepth));
</script>

<template>
  <div class="status-bar">
    <div class="status-row">
      <div class="status-item depth">
        <span class="label">深度</span>
        <span class="value">{{ gameStore.currentDepth }}层</span>
        <span class="depth-name">{{ depthConfig.name }}</span>
      </div>

      <div class="status-item gold">
        <span class="label">金币</span>
        <span class="value">💰 {{ gameStore.gold }}</span>
      </div>

      <div class="status-item backpack">
        <span class="label">背包</span>
        <span class="value" :class="{ full: gameStore.isInventoryFull }">
          🎒 {{ gameStore.currentInventoryCount }}/{{ gameStore.backpackCapacity }}
        </span>
      </div>
    </div>

    <div class="status-row">
      <div class="status-item stamina">
        <span class="label">体力</span>
        <div class="stamina-bar-wrapper">
          <div
            class="stamina-bar"
            :class="{ 'low': gameStore.isLowStamina }"
            :style="{ width: staminaPercent + '%', backgroundColor: staminaBarColor }"
          ></div>
          <span class="stamina-text">{{ gameStore.stamina }}/{{ gameStore.maxStamina }}</span>
        </div>
      </div>

      <div class="status-item earnings">
        <span class="label">本次收益</span>
        <span class="value">{{ gameStore.sessionEarnings }}</span>
      </div>
    </div>

    <div class="action-buttons">
      <button class="action-btn market-btn" @click="gameStore.openMarket()">
        🏪 市场
      </button>
      <button class="action-btn upgrade-btn" @click="gameStore.openUpgrade()">
        ⬆️ 升级
      </button>
    </div>
  </div>
</template>

<style scoped>
.status-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: rgba(30, 20, 10, 0.95);
  border: 3px solid #5D4037;
  border-radius: 8px;
  margin-bottom: 16px;
  min-width: 320px;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #A1887F;
}

.value {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFB74D;
}

.depth {
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.depth .value {
  font-size: 14px;
  color: #81D4FA;
}

.depth-name {
  font-family: 'VT323', monospace;
  font-size: 16px;
  color: #A1887F;
}

.gold .value {
  color: #FFD54F;
}

.backpack .value.full {
  color: #EF4444;
  animation: pulse 0.5s infinite alternate;
}

@keyframes pulse {
  from { opacity: 1; }
  to { opacity: 0.5; }
}

.stamina-bar-wrapper {
  position: relative;
  width: 180px;
  height: 22px;
  background: #3E2723;
  border: 2px solid #5D4037;
  border-radius: 4px;
  overflow: hidden;
}

.stamina-bar {
  height: 100%;
  transition: width 0.2s ease, background-color 0.3s ease;
}

.stamina-bar.low {
  animation: pulse 0.5s infinite alternate;
}

.stamina-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: 'Press Start 2P', cursive;
  font-size: 9px;
  color: #FFF;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
}

.earnings .value {
  color: #4CAF50;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.action-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.market-btn {
  background: linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%);
  color: white;
  box-shadow: 0 3px 0 #1B5E20;
}

.market-btn:hover {
  transform: translateY(1px);
  box-shadow: 0 2px 0 #1B5E20;
}

.upgrade-btn {
  background: linear-gradient(180deg, #7B1FA2 0%, #4A148C 100%);
  color: white;
  box-shadow: 0 3px 0 #311B92;
}

.upgrade-btn:hover {
  transform: translateY(1px);
  box-shadow: 0 2px 0 #311B92;
}

@media (max-width: 600px) {
  .status-bar {
    padding: 12px;
    gap: 10px;
  }

  .status-row {
    gap: 10px;
  }

  .stamina-bar-wrapper {
    width: 120px;
  }

  .value {
    font-size: 10px;
  }

  .action-btn {
    font-size: 9px;
    padding: 8px 12px;
  }
}
</style>
