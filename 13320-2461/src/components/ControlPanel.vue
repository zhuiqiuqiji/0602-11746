<script setup lang="ts">
defineProps<{
  status: string
}>()

const emit = defineEmits<{
  start: []
  pause: []
}>()
</script>

<template>
  <div class="control-panel">
    <button
      v-if="status === 'idle' || status === 'gameover'"
      class="ctrl-btn start-btn"
      @click="emit('start')"
    >
      ▶ 开始
    </button>
    <button
      v-if="status === 'playing' || status === 'paused'"
      class="ctrl-btn pause-btn"
      @click="emit('pause')"
    >
      {{ status === 'playing' ? '⏸ 暂停' : '▶ 继续' }}
    </button>
    <span class="controls-hint">方向键/WASD移动 · 空格暂停</span>
  </div>
</template>

<style scoped>
.control-panel {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ctrl-btn {
  font-family: 'Press Start 2P', monospace;
  font-size: 10px;
  padding: 8px 16px;
  border: 2px solid #4444ff;
  border-radius: 6px;
  background: rgba(68, 68, 255, 0.1);
  color: #00ffff;
  cursor: pointer;
  text-shadow: 0 0 6px #00ffff;
  box-shadow: 0 0 8px rgba(68, 68, 255, 0.3);
  transition: all 0.2s;
}

.ctrl-btn:hover {
  background: rgba(68, 68, 255, 0.2);
  box-shadow: 0 0 16px rgba(68, 68, 255, 0.5);
}

.controls-hint {
  font-family: 'Press Start 2P', monospace;
  font-size: 7px;
  color: #666;
}
</style>
