<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { ORE_TYPES, CellType } from '@/constants/gameConfig';

const gameStore = useGameStore();

const oreList = computed(() => {
  return ORE_TYPES.map(ore => ({
    ...ore,
    count: gameStore.inventory[ore.type as keyof typeof gameStore.inventory],
    price: gameStore.marketPrices[ore.type as keyof typeof gameStore.marketPrices],
    totalValue: gameStore.inventory[ore.type as keyof typeof gameStore.inventory] *
      gameStore.marketPrices[ore.type as keyof typeof gameStore.marketPrices],
  }));
});

const totalValue = computed(() => {
  return oreList.value.reduce((sum, ore) => sum + ore.totalValue, 0);
});

const hasItems = computed(() => {
  return oreList.value.some(ore => ore.count > 0);
});

const priceChangeClass = (baseValue: number, currentPrice: number) => {
  const ratio = currentPrice / baseValue;
  if (ratio > 1.1) return 'price-up';
  if (ratio < 0.9) return 'price-down';
  return 'price-stable';
};
</script>

<template>
  <div class="market-overlay">
    <div class="market-panel">
      <div class="market-header">
        <h2 class="market-title">🏪 矿石市场</h2>
        <button class="close-btn" @click="gameStore.closeMarket()">✕</button>
      </div>

      <div class="market-info">
        <span class="gold-display">💰 {{ gameStore.gold }} 金币</span>
        <span class="inventory-display">🎒 {{ gameStore.currentInventoryCount }}/{{ gameStore.backpackCapacity }}</span>
      </div>

      <div class="price-hint">
        <span class="hint-up">↑ 高价</span>
        <span class="hint-stable">— 稳定</span>
        <span class="hint-down">↓ 低价</span>
      </div>

      <div class="market-list">
        <div
          v-for="ore in oreList"
          :key="ore.type"
          class="market-item"
          :class="priceChangeClass(ore.baseValue, ore.price)"
        >
          <span class="ore-emoji">{{ ore.emoji }}</span>
          <span class="ore-name">{{ ore.name }}</span>
          <span class="ore-count">x{{ ore.count }}</span>
          <span class="ore-price">{{ ore.price }}💰</span>
          <span class="ore-total">{{ ore.totalValue }}💰</span>
          <button
            class="sell-btn"
            :disabled="ore.count === 0"
            @click="gameStore.sellOre(ore.type)"
          >
            出售
          </button>
        </div>
      </div>

      <div class="market-footer">
        <span class="total-display">
          总计: {{ totalValue }} 💰
        </span>
        <button
          class="sell-all-btn"
          :disabled="!hasItems"
          @click="gameStore.sellAllOres()"
        >
          一键出售
        </button>
      </div>

      <button class="refresh-btn" @click="gameStore.updateMarketPrices()">
        🔄 刷新行情
      </button>
    </div>
  </div>
</template>

<style scoped>
.market-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.market-panel {
  background: linear-gradient(180deg, #4E342E 0%, #2D1B0E 100%);
  border: 4px solid #8D6E63;
  border-radius: 12px;
  padding: 24px;
  max-width: 550px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  animation: scaleIn 0.3s ease;
}

@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.market-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.market-title {
  font-family: 'Press Start 2P', cursive;
  font-size: 16px;
  color: #FFB74D;
  margin: 0;
}

.close-btn {
  background: #5D4037;
  border: 2px solid #8D6E63;
  color: #FFB74D;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.15s;
}

.close-btn:hover {
  background: #6D4C41;
}

.market-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 12px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
}

.gold-display,
.inventory-display {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFD54F;
}

.price-hint {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 12px;
  font-family: 'VT323', monospace;
  font-size: 16px;
}

.hint-up { color: #4CAF50; }
.hint-stable { color: #A1887F; }
.hint-down { color: #EF4444; }

.market-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.market-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
  border-left: 4px solid transparent;
  transition: all 0.2s;
}

.market-item.price-up {
  border-left-color: #4CAF50;
  background: rgba(76,175,80,0.1);
}

.market-item.price-down {
  border-left-color: #EF4444;
  background: rgba(239,68,68,0.1);
}

.ore-emoji {
  font-size: 22px;
}

.ore-name {
  font-family: 'VT323', monospace;
  font-size: 20px;
  color: #EFEBE9;
  flex: 1;
  text-align: left;
}

.ore-count {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #A1887F;
  min-width: 50px;
}

.ore-price {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #FFD54F;
  min-width: 60px;
}

.ore-total {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  color: #4CAF50;
  min-width: 60px;
}

.sell-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 9px;
  padding: 8px 12px;
  background: linear-gradient(180deg, #4CAF50 0%, #2E7D32 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.sell-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.sell-btn:not(:disabled):hover {
  transform: translateY(1px);
}

.market-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
  margin-bottom: 12px;
}

.total-display {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #4CAF50;
}

.sell-all-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  padding: 10px 16px;
  background: linear-gradient(180deg, #FF8F00 0%, #E65100 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.sell-all-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.sell-all-btn:not(:disabled):hover {
  transform: translateY(1px);
}

.refresh-btn {
  width: 100%;
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  padding: 12px;
  background: linear-gradient(180deg, #5D4037 0%, #3E2723 100%);
  color: #FFB74D;
  border: 2px solid #8D6E63;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.refresh-btn:hover {
  background: linear-gradient(180deg, #6D4C41 0%, #4E342E 100%);
}
</style>
