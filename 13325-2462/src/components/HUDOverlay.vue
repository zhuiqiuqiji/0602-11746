<template>
  <div class="absolute inset-0 pointer-events-none" :style="{ zIndex: 10 }">
    <div class="flex items-start justify-between px-6 pt-4">
      <div class="flex-1 mr-2">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs font-bold tracking-wider" style="font-family: 'Press Start 2P', monospace; color: #FF6644;">
            {{ p1Name }}
          </span>
        </div>
        <div class="relative h-5 rounded-sm overflow-hidden" style="background: #1a0a0a; border: 1px solid #553322;">
          <div
            class="absolute inset-y-0 left-0 transition-all duration-100"
            :style="{
              width: p1Health + '%',
              background: healthGradient(p1Health),
            }"
          />
          <div class="absolute inset-0" style="background: linear-gradient(to bottom, rgba(255,255,255,0.15) 0%, transparent 50%, rgba(0,0,0,0.2) 100%);" />
        </div>
        <div class="relative h-2 mt-1 rounded-sm overflow-hidden" style="background: #0a0a2a; border: 1px solid #223355;">
          <div
            class="absolute inset-y-0 left-0 transition-all duration-100"
            :style="p1EnergyStyle"
          />
          <div v-if="p1Energy >= 100" class="absolute inset-0 animate-pulse" style="background: linear-gradient(to right, transparent, rgba(255,215,0,0.3), transparent);" />
        </div>
        <span v-if="p1Energy >= 100" class="text-[8px] font-bold tracking-widest mt-0.5 inline-block animate-pulse" style="font-family: 'Press Start 2P', monospace; color: #FFD700; text-shadow: 0 0 10px #FFD700;">
          MAX
        </span>
      </div>

      <div class="flex flex-col items-center mx-3 min-w-[60px]">
        <div class="relative w-14 h-14 rounded-full flex items-center justify-center" style="background: radial-gradient(circle, #2a1a3a, #0a0a1a); border: 2px solid #5a3a6a;">
          <span class="text-xl font-bold" :style="timerStyle">
            {{ timer }}
          </span>
        </div>
      </div>

      <div class="flex-1 ml-2">
        <div class="flex items-center justify-end gap-2 mb-1">
          <span class="text-xs font-bold tracking-wider" style="font-family: 'Press Start 2P', monospace; color: #6644FF;">
            {{ p2Name }}
          </span>
        </div>
        <div class="relative h-5 rounded-sm overflow-hidden" style="background: #0a0a1a; border: 1px solid #334455;">
          <div
            class="absolute inset-y-0 right-0 transition-all duration-100"
            :style="{
              width: p2Health + '%',
              background: healthGradient(p2Health),
            }"
          />
          <div class="absolute inset-0" style="background: linear-gradient(to bottom, rgba(255,255,255,0.15) 0%, transparent 50%, rgba(0,0,0,0.2) 100%);" />
        </div>
        <div class="relative h-2 mt-1 rounded-sm overflow-hidden" style="background: #0a0a2a; border: 1px solid #223355;">
          <div
            class="absolute inset-y-0 right-0 transition-all duration-100"
            :style="p2EnergyStyle"
          />
          <div v-if="p2Energy >= 100" class="absolute inset-0 animate-pulse" style="background: linear-gradient(to left, transparent, rgba(255,215,0,0.3), transparent);" />
        </div>
        <div class="flex justify-end">
          <span v-if="p2Energy >= 100" class="text-[8px] font-bold tracking-widest mt-0.5 inline-block animate-pulse" style="font-family: 'Press Start 2P', monospace; color: #FFD700; text-shadow: 0 0 10px #FFD700;">
            MAX
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  p1Health: number
  p2Health: number
  p1Energy: number
  p2Energy: number
  timer: number
  p1MaxHealth?: number
  p2MaxHealth?: number
  p1Name: string
  p2Name: string
}>()

function healthGradient(percent: number): string {
  if (percent > 60) return 'linear-gradient(to right, #22CC44, #44FF66, #22CC44)'
  if (percent > 30) return 'linear-gradient(to right, #CCAA22, #FFDD44, #CCAA22)'
  return 'linear-gradient(to right, #CC2222, #FF4444, #CC2222)'
}

const p1EnergyStyle = computed(() => ({
  width: props.p1Energy + '%',
  background: props.p1Energy >= 100
    ? 'linear-gradient(to right, #FFD700, #FF8800, #FFD700)'
    : 'linear-gradient(to right, #2244AA, #4488FF, #2244AA)',
}))

const p2EnergyStyle = computed(() => ({
  width: props.p2Energy + '%',
  background: props.p2Energy >= 100
    ? 'linear-gradient(to left, #FFD700, #FF8800, #FFD700)'
    : 'linear-gradient(to left, #2244AA, #4488FF, #2244AA)',
}))

const timerStyle = computed(() => {
  const urgent = props.timer <= 10 && props.timer > 0
  return {
    fontFamily: '"Press Start 2P", monospace',
    color: urgent ? '#FF4444' : '#FFD700',
    textShadow: urgent ? '0 0 10px #FF4444' : '0 0 10px #FFD700',
    animation: urgent ? 'pulse 1s infinite' : 'none',
  }
})
</script>
