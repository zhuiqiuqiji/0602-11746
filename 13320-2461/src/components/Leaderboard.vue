<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import type { GameMode, LeaderboardEntry } from '@/types'
import { saveToLeaderboard, getLeaderboard } from '@/composables/useMaze'

const props = defineProps<{
  score?: number
  mode?: GameMode
  showSave?: boolean
}>()

const emit = defineEmits<{
  close: []
  saved: []
}>()

const store = useGameStore()
const selectedMode = ref<GameMode>(props.mode || 'classic')
const playerName = ref('')
const saved = ref(false)

const modes: { id: GameMode; name: string }[] = [
  { id: 'classic', name: '经典' },
  { id: 'timed', name: '限时' },
  { id: 'survival', name: '生存' },
]

const leaderboard = computed(() => {
  return getLeaderboard(selectedMode.value) as LeaderboardEntry[]
})

function saveScore() {
  if (!playerName.value.trim() || saved.value) return
  const saveMode = props.mode || selectedMode.value
  saveToLeaderboard(saveMode, playerName.value.trim(), props.score || store.score)
  if (props.mode) {
    selectedMode.value = props.mode
  }
  saved.value = true
  emit('saved')
}

function getRankEmoji(index: number): string {
  if (index === 0) return '🥇'
  if (index === 1) return '🥈'
  if (index === 2) return '🥉'
  return `${index + 1}.`
}
</script>

<template>
  <div class="leaderboard-overlay" @click.self="emit('close')">
    <div class="leaderboard-content">
      <button class="close-btn" @click="emit('close')">×</button>
      
      <h2 class="title">🏆 排行榜</h2>

      <div class="mode-tabs">
        <button
          v-for="m in modes"
          :key="m.id"
          class="mode-tab"
          :class="{ active: selectedMode === m.id }"
          @click="selectedMode = m.id"
        >
          {{ m.name }}
        </button>
      </div>

      <div v-if="props.showSave && !saved" class="save-section">
        <p class="current-score">当前得分: <span class="score-value">{{ props.score?.toLocaleString() || store.score.toLocaleString() }}</span></p>
        <div class="name-input-row">
          <input
            v-model="playerName"
            type="text"
            maxlength="10"
            placeholder="输入你的名字"
            class="name-input"
            @keyup.enter="saveScore"
          />
          <button class="save-btn" @click="saveScore" :disabled="!playerName.trim()">
            保存
          </button>
        </div>
      </div>

      <div v-else-if="props.showSave && saved" class="saved-notice">
        ✅ 得分已保存！
      </div>

      <div class="leaderboard-list">
        <div v-if="leaderboard.length === 0" class="empty-state">
          <p>暂无记录</p>
          <p class="hint">成为第一个上榜的玩家吧！</p>
        </div>
        <div v-else class="entries">
          <div
            v-for="(entry, index) in leaderboard"
            :key="index"
            class="entry"
            :class="{ 'top-3': index < 3 }"
          >
            <span class="rank">{{ getRankEmoji(index) }}</span>
            <span class="name">{{ entry.name }}</span>
            <span class="score">{{ entry.score.toLocaleString() }}</span>
          </div>
        </div>
      </div>

      <button v-if="!props.showSave" class="back-btn" @click="emit('close')">
        返回
      </button>
    </div>
  </div>
</template>

<style scoped>
.leaderboard-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}

.leaderboard-content {
  background: linear-gradient(180deg, #1a1a3e 0%, #0a0a1e 100%);
  border: 2px solid #4444ff;
  border-radius: 12px;
  padding: 24px;
  max-width: 400px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 0 30px rgba(68, 68, 255, 0.3);
  position: relative;
}

.close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  background: transparent;
  border: none;
  color: #888;
  font-size: 24px;
  cursor: pointer;
  padding: 4px 8px;
}

.close-btn:hover {
  color: #fff;
}

.title {
  font-family: 'Press Start 2P', monospace;
  font-size: 18px;
  color: #ffd700;
  text-align: center;
  margin: 0 0 20px 0;
  text-shadow: 0 0 15px rgba(255, 215, 0, 0.5);
}

.mode-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
  justify-content: center;
}

.mode-tab {
  font-family: 'Press Start 2P', monospace;
  font-size: 9px;
  color: #888;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid transparent;
  border-radius: 4px;
  padding: 8px 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-tab:hover {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.mode-tab.active {
  color: #00ffff;
  background: rgba(0, 255, 255, 0.15);
  border-color: #00ffff;
}

.save-section {
  background: rgba(255, 215, 0, 0.1);
  border: 1px solid rgba(255, 215, 0, 0.3);
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 16px;
}

.current-score {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #fff;
  text-align: center;
  margin: 0 0 10px 0;
}

.score-value {
  color: #ffe600;
  font-size: 14px;
}

.name-input-row {
  display: flex;
  gap: 8px;
}

.name-input {
  flex: 1;
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #fff;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid #444;
  border-radius: 4px;
  padding: 10px 12px;
}

.name-input:focus {
  outline: none;
  border-color: #ffe600;
}

.save-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #000;
  background: linear-gradient(135deg, #ffe600, #ff8c00);
  border: none;
  border-radius: 4px;
  padding: 10px 16px;
  cursor: pointer;
}

.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.saved-notice {
  background: rgba(0, 255, 100, 0.15);
  border: 1px solid rgba(0, 255, 100, 0.4);
  border-radius: 8px;
  padding: 12px;
  color: #00ff64;
  text-align: center;
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  margin-bottom: 16px;
}

.leaderboard-list {
  min-height: 200px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.empty-state p {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.empty-state .hint {
  font-size: 12px;
  color: #444;
}

.entries {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.entry {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 6px;
}

.entry.top-3 {
  background: rgba(255, 215, 0, 0.08);
}

.rank {
  width: 30px;
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #ffd700;
}

.name {
  flex: 1;
  font-size: 14px;
  color: #fff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.score {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #00ffff;
}

.back-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  color: #888;
  background: transparent;
  border: 1px solid #444;
  border-radius: 4px;
  padding: 10px 20px;
  cursor: pointer;
  margin-top: 16px;
  width: 100%;
}

.back-btn:hover {
  color: #fff;
  border-color: #666;
}
</style>
