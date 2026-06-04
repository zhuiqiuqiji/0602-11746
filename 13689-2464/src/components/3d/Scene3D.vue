<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as THREE from 'three'
import { useThreeScene } from '../../composables/useThreeScene'
import { useSettingsStore } from '../../stores/settingsStore'
import type { WeatherState } from '../../../shared/types'

const props = defineProps<{
  sceneId: string
  weather: WeatherState
  bowType: string
}>()

const emit = defineEmits<{
  drawStart: [x: number, y: number]
  drawMove: [x: number, y: number]
  drawEnd: []
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const containerRef = ref<HTMLDivElement | null>(null)
const settingsStore = useSettingsStore()

const threeScene = useThreeScene()
const { init, dispose, loadScene, scene, camera, renderer, startAnimationLoop, stopAnimationLoop, update } = threeScene

let rainParticles: THREE.Points | null = null
let clock: THREE.Clock | null = null
let fpsFrames = 0
let fpsTime = 0
const fpsDisplay = ref(0)
let customAnimId: number | null = null

const createRainParticles = () => {
  if (rainParticles && scene.value) {
    scene.value.remove(rainParticles)
    rainParticles.geometry.dispose()
    ;(rainParticles.material as THREE.Material).dispose()
    rainParticles = null
  }

  if (props.weather.type !== 'rain' || !scene.value) return

  const count = Math.floor(3000 * props.weather.intensity)
  const geometry = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  const velocities = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 100
    positions[i * 3 + 1] = Math.random() * 50
    positions[i * 3 + 2] = (Math.random() - 0.5) * 100
    velocities[i] = 0.5 + Math.random() * 1.5
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 1))

  const material = new THREE.PointsMaterial({
    color: 0xaaaacc,
    size: 0.15,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })

  rainParticles = new THREE.Points(geometry, material)
  scene.value.add(rainParticles)
}

const updateRainParticles = (dt: number) => {
  if (!rainParticles) return

  const positions = rainParticles.geometry.attributes.position as THREE.BufferAttribute
  const velocities = rainParticles.geometry.attributes.velocity as THREE.BufferAttribute
  const windX = props.weather.windDirection * props.weather.windStrength * 0.5

  for (let i = 0; i < positions.count; i++) {
    const newY = positions.getY(i) - velocities.getX(i) * dt * 30
    const newX = positions.getX(i) + windX * dt

    if (newY < 0) {
      positions.setY(i, 50)
      positions.setX(i, (Math.random() - 0.5) * 100)
      positions.setZ(i, (Math.random() - 0.5) * 100)
    } else {
      positions.setY(i, newY)
      positions.setX(i, newX)
    }
  }

  positions.needsUpdate = true
}

const customAnimate = () => {
  customAnimId = requestAnimationFrame(customAnimate)
  const dt = clock?.getDelta() ?? 0

  updateRainParticles(dt)
  update(dt)

  fpsFrames++
  fpsTime += dt
  if (fpsTime >= 1) {
    fpsDisplay.value = fpsFrames
    fpsFrames = 0
    fpsTime = 0
  }
}

const handleMouseDown = (e: MouseEvent) => {
  emit('drawStart', e.clientX, e.clientY)
}

const handleMouseMove = (e: MouseEvent) => {
  emit('drawMove', e.clientX, e.clientY)
}

const handleMouseUp = () => {
  emit('drawEnd')
}

const handleTouchStart = (e: TouchEvent) => {
  const touch = e.touches[0]
  emit('drawStart', touch.clientX, touch.clientY)
}

const handleTouchMove = (e: TouchEvent) => {
  const touch = e.touches[0]
  emit('drawMove', touch.clientX, touch.clientY)
}

const handleTouchEnd = () => {
  emit('drawEnd')
}

watch(() => props.sceneId, (newId) => {
  loadScene(newId)
})

watch(() => props.weather.type, () => {
  createRainParticles()
})

watch(() => props.weather.intensity, () => {
  createRainParticles()
})

onMounted(async () => {
  clock = new THREE.Clock()
  await nextTick()
  if (canvasRef.value) {
    init(canvasRef.value)
    loadScene(props.sceneId)
    createRainParticles()
    customAnimate()
  }
})

onUnmounted(() => {
  if (customAnimId) cancelAnimationFrame(customAnimId)
  dispose()
})
</script>

<template>
  <div ref="containerRef" class="relative w-full h-full overflow-hidden select-none">
    <canvas
      ref="canvasRef"
      class="block w-full h-full"
      @mousedown="handleMouseDown"
      @mousemove="handleMouseMove"
      @mouseup="handleMouseUp"
      @touchstart.prevent="handleTouchStart"
      @touchmove.prevent="handleTouchMove"
      @touchend.prevent="handleTouchEnd"
    />
    <slot />
    <div
      v-if="settingsStore.showFPS"
      class="absolute top-2 right-2 bg-black/60 text-green-400 text-xs font-mono px-2 py-1 rounded"
    >
      FPS: {{ fpsDisplay }}
    </div>
  </div>
</template>
