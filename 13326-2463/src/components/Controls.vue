<script setup lang="ts">
import { Direction } from '@/constants/gameConfig';
import { usePlayerControl } from '@/composables/usePlayerControl';

const { handleDirectionClick } = usePlayerControl();
</script>

<template>
  <div class="controls-wrapper">
    <div class="d-pad">
      <button
        class="d-pad-btn up"
        @click="handleDirectionClick(Direction.UP)"
        aria-label="向上移动"
      >
        <span class="arrow">↑</span>
      </button>
      <div class="d-pad-middle">
        <button
          class="d-pad-btn left"
          @click="handleDirectionClick(Direction.LEFT)"
          aria-label="向左移动"
        >
          <span class="arrow">←</span>
        </button>
        <div class="d-pad-center"></div>
        <button
          class="d-pad-btn right"
          @click="handleDirectionClick(Direction.RIGHT)"
          aria-label="向右移动"
        >
          <span class="arrow">→</span>
        </button>
      </div>
      <button
        class="d-pad-btn down"
        @click="handleDirectionClick(Direction.DOWN)"
        aria-label="向下移动"
      >
        <span class="arrow">↓</span>
      </button>
    </div>
    <p class="controls-hint">使用方向键或 WASD 控制移动</p>
  </div>
</template>

<style scoped>
.controls-wrapper {
  margin-top: 20px;
  text-align: center;
}

.d-pad {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.d-pad-middle {
  display: flex;
  align-items: center;
  gap: 4px;
}

.d-pad-btn {
  width: 60px;
  height: 60px;
  background: linear-gradient(180deg, #5D4037 0%, #3E2723 100%);
  border: 3px solid #8D6E63;
  border-radius: 8px;
  color: #FFB74D;
  font-size: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 0 #2D1B0E;
  transition: all 0.1s;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.d-pad-btn:hover {
  background: linear-gradient(180deg, #6D4C41 0%, #4E342E 100%);
}

.d-pad-btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #2D1B0E;
}

.arrow {
  font-family: 'Press Start 2P', cursive;
  font-size: 20px;
  text-shadow: 2px 2px 0 #3E2723;
}

.d-pad-center {
  width: 60px;
  height: 60px;
  background: #3E2723;
  border: 3px solid #5D4037;
  border-radius: 8px;
}

.controls-hint {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #A1887F;
  margin: 16px 0 0 0;
}

@media (min-width: 769px) {
  .controls-wrapper {
    display: none;
  }
}

@media (max-width: 600px) {
  .d-pad-btn,
  .d-pad-center {
    width: 50px;
    height: 50px;
  }

  .arrow {
    font-size: 16px;
  }

  .controls-hint {
    font-size: 16px;
  }
}
</style>
