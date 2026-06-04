<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{
  enterVR: []
  close: []
}>()

const webxrAvailable = ref(false)
const deviceConnected = ref(false)
const comfortMode = ref(true)
const sensitivity = ref(50)
const checking = ref(true)

onMounted(async () => {
  if (navigator.xr) {
    try {
      webxrAvailable.value = await navigator.xr.isSessionSupported('immersive-vr')
    } catch {
      webxrAvailable.value = false
    }
  }
  checking.value = false

  if (navigator.xr) {
    try {
      const device = await (navigator.xr as any).getDevice?.()
      deviceConnected.value = !!device
    } catch {
      deviceConnected.value = false
    }
  }
})

const calibrate = async () => {
  if (!webxrAvailable.value) return
  try {
    const session = await navigator.xr!.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor', 'bounded-floor']
    })
    session.end()
  } catch {
    // calibration attempt failed silently
  }
}

const handleEnterVR = async () => {
  if (!webxrAvailable.value) return
  emit('enterVR')
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 w-[450px] max-h-[85vh] overflow-y-auto shadow-2xl">
      <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <h2 class="text-xl font-bold text-white">VR Setup</h2>
        <button
          @click="emit('close')"
          class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div class="p-6 space-y-5">
        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-2xl">🥽</span>
              <div>
                <div class="text-sm font-bold text-white">WebXR Status</div>
                <div class="text-xs text-gray-400">Browser VR support</div>
              </div>
            </div>
            <div v-if="checking" class="text-sm text-yellow-400">Checking...</div>
            <div v-else class="flex items-center gap-1.5">
              <div class="w-2.5 h-2.5 rounded-full" :class="webxrAvailable ? 'bg-green-500' : 'bg-red-500'" />
              <span class="text-sm" :class="webxrAvailable ? 'text-green-400' : 'text-red-400'">
                {{ webxrAvailable ? 'Available' : 'Not Available' }}
              </span>
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-2xl">📱</span>
              <div>
                <div class="text-sm font-bold text-white">Device Connection</div>
                <div class="text-xs text-gray-400">VR headset status</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5">
              <div class="w-2.5 h-2.5 rounded-full" :class="deviceConnected ? 'bg-green-500' : 'bg-gray-500'" />
              <span class="text-sm" :class="deviceConnected ? 'text-green-400' : 'text-gray-400'">
                {{ deviceConnected ? 'Connected' : 'Not Connected' }}
              </span>
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10 space-y-4">
          <button
            @click="calibrate"
            :disabled="!webxrAvailable"
            class="w-full bg-blue-500/30 hover:bg-blue-500/50 disabled:bg-white/5 disabled:text-gray-600 text-blue-400 font-bold py-2.5 rounded-lg transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            Calibrate Device
          </button>

          <div class="flex items-center justify-between">
            <div>
              <div class="text-sm font-bold text-white">Comfort Mode</div>
              <div class="text-xs text-gray-400">Reduce motion sickness</div>
            </div>
            <button
              @click="comfortMode = !comfortMode"
              class="w-12 h-6 rounded-full transition-all cursor-pointer relative"
              :class="comfortMode ? 'bg-green-500' : 'bg-gray-600'"
            >
              <div
                class="w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all"
                :class="comfortMode ? 'left-6' : 'left-0.5'"
              />
            </button>
          </div>

          <div>
            <div class="flex items-center justify-between mb-2">
              <div>
                <div class="text-sm font-bold text-white">Control Sensitivity</div>
                <div class="text-xs text-gray-400">Adjust aiming responsiveness</div>
              </div>
              <span class="text-sm text-yellow-400 font-mono">{{ sensitivity }}%</span>
            </div>
            <input
              v-model.number="sensitivity"
              type="range"
              min="10"
              max="100"
              step="5"
              class="w-full h-1.5 bg-gray-700 rounded-full appearance-none cursor-pointer accent-yellow-500"
            />
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="text-sm font-bold text-white mb-2">VR Controls</div>
          <div class="space-y-2 text-xs text-gray-400">
            <div class="flex items-start gap-2">
              <span class="text-yellow-400 font-bold w-20">Left Hand</span>
              <span>Hold controller grip to hold the bow</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="text-yellow-400 font-bold w-20">Right Hand</span>
              <span>Pull back to draw string, release trigger to shoot</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="text-yellow-400 font-bold w-20">Head Turn</span>
              <span>Look around to aim naturally</span>
            </div>
            <div class="flex items-start gap-2">
              <span class="text-yellow-400 font-bold w-20">Thumbstick</span>
              <span>Navigate menus and adjust stance</span>
            </div>
          </div>
        </div>

        <button
          @click="handleEnterVR"
          :disabled="!webxrAvailable"
          class="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-500 text-white text-lg font-bold py-3 rounded-xl transition-all hover:scale-105 cursor-pointer disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          Enter VR
        </button>
      </div>
    </div>
  </div>
</template>
