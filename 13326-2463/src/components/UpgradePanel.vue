<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from '@/stores/gameStore';
import { UpgradeType, UPGRADE_CONFIGS, getUpgradeConfig } from '@/constants/gameConfig';

const gameStore = useGameStore();

const upgradeTypes = [
  { type: UpgradeType.STAMINA, name: '体力上限', icon: '💪', description: '增加最大体力值' },
  { type: UpgradeType.PICKAXE, name: '镐子等级', icon: '⛏️', description: '减少挖矿体力消耗' },
  { type: UpgradeType.BACKPACK, name: '背包容量', icon: '🎒', description: '增加背包容量' },
  { type: UpgradeType.LUCK, name: '幸运值', icon: '🍀', description: '增加矿石价值' },
];

const getUpgradeInfo = (type: UpgradeType) => {
  const currentLevel = gameStore.playerStats[`${type}Upgrade` as keyof typeof gameStore.playerStats];
  const currentConfig = getUpgradeConfig(type, currentLevel);
  const nextConfig = currentLevel < 5 ? getUpgradeConfig(type, currentLevel + 1) : null;
  const canUpgrade = nextConfig && gameStore.gold >= nextConfig.cost && currentLevel < 5;
  
  return {
    currentLevel,
    currentConfig,
    nextConfig,
    canUpgrade,
    isMaxLevel: currentLevel >= 5,
  };
};

const handleUpgrade = (type: UpgradeType) => {
  gameStore.purchaseUpgrade(type);
};

const canRestoreStamina = computed(() => {
  return gameStore.gold >= 150 && gameStore.stamina < gameStore.maxStamina;
});
</script>

<template>
  <div class="upgrade-overlay">
    <div class="upgrade-panel">
      <div class="upgrade-header">
        <h2 class="upgrade-title">⬆️ 升级工坊</h2>
        <button class="close-btn" @click="gameStore.closeUpgrade()">✕</button>
      </div>

      <div class="gold-display">
        💰 {{ gameStore.gold }} 金币
      </div>

      <div class="upgrade-list">
        <div
          v-for="upgrade in upgradeTypes"
          :key="upgrade.type"
          class="upgrade-item"
        >
          <div class="upgrade-icon">{{ upgrade.icon }}</div>
          <div class="upgrade-info">
            <div class="upgrade-name">{{ upgrade.name }}</div>
            <div class="upgrade-desc">{{ upgrade.description }}</div>
            <div class="upgrade-level">
              Lv.{{ getUpgradeInfo(upgrade.type).currentLevel }}
              {{ getUpgradeInfo(upgrade.type).currentConfig.name }}
            </div>
            <div class="upgrade-effect">
              当前效果: {{ getUpgradeInfo(upgrade.type).currentConfig.effect }}
              <span v-if="!getUpgradeInfo(upgrade.type).isMaxLevel">
                → {{ getUpgradeInfo(upgrade.type).nextConfig?.effect }}
              </span>
            </div>
          </div>
          <button
            class="upgrade-btn"
            :disabled="!getUpgradeInfo(upgrade.type).canUpgrade"
            @click="handleUpgrade(upgrade.type)"
          >
            <template v-if="getUpgradeInfo(upgrade.type).isMaxLevel">
              已满级
            </template>
            <template v-else>
              升级 ({{ getUpgradeInfo(upgrade.type).nextConfig?.cost }}💰)
            </template>
          </button>
        </div>
      </div>

      <div class="equipment-section">
        <h3 class="section-title">🛡️ 装备</h3>
        <div class="equipment-list">
          <div class="equipment-item">
            <span class="equip-icon">🔦</span>
            <span class="equip-name">矿灯</span>
            <span class="equip-desc">增加视野范围</span>
            <button
              class="equip-btn"
              :disabled="gameStore.ownedEquipment.headlamp"
              @click="gameStore.purchaseEquipment(1)"
            >
              {{ gameStore.ownedEquipment.headlamp ? '已拥有' : '200💰' }}
            </button>
          </div>
          <div class="equipment-item">
            <span class="equip-icon">😷</span>
            <span class="equip-name">防毒面具</span>
            <span class="equip-desc">减少毒气伤害50%</span>
            <button
              class="equip-btn"
              :disabled="gameStore.ownedEquipment.gasMask"
              @click="gameStore.purchaseEquipment(2)"
            >
              {{ gameStore.ownedEquipment.gasMask ? '已拥有' : '500💰' }}
            </button>
          </div>
          <div class="equipment-item">
            <span class="equip-icon">🥾</span>
            <span class="equip-name">防滑靴</span>
            <span class="equip-desc">减少塌方伤害30%</span>
            <button
              class="equip-btn"
              :disabled="gameStore.ownedEquipment.nonSlipBoots"
              @click="gameStore.purchaseEquipment(3)"
            >
              {{ gameStore.ownedEquipment.nonSlipBoots ? '已拥有' : '300💰' }}
            </button>
          </div>
        </div>
      </div>

      <button
        class="potion-btn"
        :disabled="!canRestoreStamina"
        @click="gameStore.restoreStamina()"
      >
        🧪 {{ gameStore.stamina >= gameStore.maxStamina ? '体力已满' : '恢复体力 (150💰)' }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.upgrade-overlay {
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

.upgrade-panel {
  background: linear-gradient(180deg, #4E342E 0%, #2D1B0E 100%);
  border: 4px solid #8D6E63;
  border-radius: 12px;
  padding: 24px;
  max-width: 500px;
  width: 100%;
  max-height: 85vh;
  overflow-y: auto;
  animation: scaleIn 0.3s ease;
}

@keyframes scaleIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.upgrade-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.upgrade-title {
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

.gold-display {
  font-family: 'Press Start 2P', cursive;
  font-size: 14px;
  color: #FFD54F;
  text-align: center;
  padding: 12px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
  margin-bottom: 16px;
}

.upgrade-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.upgrade-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
}

.upgrade-icon {
  font-size: 32px;
  min-width: 40px;
}

.upgrade-info {
  flex: 1;
  text-align: left;
}

.upgrade-name {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFB74D;
  margin-bottom: 4px;
}

.upgrade-desc {
  font-family: 'VT323', monospace;
  font-size: 16px;
  color: #A1887F;
  margin-bottom: 4px;
}

.upgrade-level {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #EFEBE9;
}

.upgrade-effect {
  font-family: 'VT323', monospace;
  font-size: 16px;
  color: #4CAF50;
}

.upgrade-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 10px;
  padding: 10px 14px;
  background: linear-gradient(180deg, #FF8F00 0%, #E65100 100%);
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.upgrade-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.upgrade-btn:not(:disabled):hover {
  transform: translateY(1px);
}

.equipment-section {
  margin-bottom: 16px;
}

.section-title {
  font-family: 'Press Start 2P', cursive;
  font-size: 12px;
  color: #FFB74D;
  margin: 0 0 12px 0;
}

.equipment-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.equipment-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: rgba(0,0,0,0.2);
  border-radius: 8px;
}

.equip-icon {
  font-size: 20px;
}

.equip-name {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #EFEBE9;
  flex: 1;
  text-align: left;
}

.equip-desc {
  font-family: 'VT323', monospace;
  font-size: 14px;
  color: #A1887F;
  margin-right: 12px;
}

.equip-btn {
  font-family: 'Press Start 2P', cursive;
  font-size: 9px;
  padding: 8px 12px;
  background: linear-gradient(180deg, #5D4037 0%, #3E2723 100%);
  color: #FFB74D;
  border: 2px solid #8D6E63;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.equip-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.equip-btn:not(:disabled):hover {
  background: linear-gradient(180deg, #6D4C41 0%, #4E342E 100%);
}

.potion-btn {
  width: 100%;
  font-family: 'Press Start 2P', cursive;
  font-size: 11px;
  padding: 14px;
  background: linear-gradient(180deg, #7B1FA2 0%, #4A148C 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.potion-btn:hover:not(:disabled) {
  transform: translateY(1px);
}

.potion-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
