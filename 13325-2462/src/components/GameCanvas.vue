<template>
  <canvas ref="canvasRef" class="w-full h-full" style="image-rendering: pixelated;" />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{
  (e: 'canvasReady', canvas: HTMLCanvasElement): void
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (canvasRef.value) {
    emit('canvasReady', canvasRef.value)
  }
})
</script>
