<script setup lang="ts">
const emit = defineEmits<{
  direction: [dir: string]
}>()

function handleTouch(dir: string, e: TouchEvent | MouseEvent) {
  e.preventDefault()
  emit('direction', dir)
}
</script>

<template>
  <div class="mobile-controls">
    <div class="dpad">
      <button class="dpad-btn up" @touchstart="handleTouch('up', $event)" @mousedown="handleTouch('up', $event)">▲</button>
      <div class="dpad-middle">
        <button class="dpad-btn left" @touchstart="handleTouch('left', $event)" @mousedown="handleTouch('left', $event)">◄</button>
        <div class="dpad-center"></div>
        <button class="dpad-btn right" @touchstart="handleTouch('right', $event)" @mousedown="handleTouch('right', $event)">►</button>
      </div>
      <button class="dpad-btn down" @touchstart="handleTouch('down', $event)" @mousedown="handleTouch('down', $event)">▼</button>
    </div>
  </div>
</template>

<style scoped>
.mobile-controls {
  display: none;
  margin-top: 12px;
}

@media (max-width: 768px) {
  .mobile-controls {
    display: flex;
    justify-content: center;
  }
}

.dpad {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.dpad-middle {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dpad-btn {
  width: 52px;
  height: 52px;
  border: 2px solid #4444ff;
  border-radius: 8px;
  background: rgba(68, 68, 255, 0.15);
  color: #00ffff;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}

.dpad-btn:active {
  background: rgba(68, 68, 255, 0.3);
  box-shadow: 0 0 12px rgba(68, 68, 255, 0.5);
}

.dpad-center {
  width: 52px;
  height: 52px;
  border: 2px solid rgba(68, 68, 255, 0.3);
  border-radius: 50%;
  background: rgba(68, 68, 255, 0.05);
}
</style>
