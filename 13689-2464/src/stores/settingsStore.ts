import { defineStore } from 'pinia'

type RenderQuality = 'low' | 'medium' | 'high'

interface SettingsState {
  renderQuality: RenderQuality
  volume: number
  musicVolume: number
  showFPS: boolean
  vrComfortMode: boolean
  controlSensitivity: number
}

function loadFromStorage(): Partial<SettingsState> {
  try {
    const stored = localStorage.getItem('archery-settings')
    if (stored) {
      return JSON.parse(stored)
    }
  } catch {
    // ignore parse errors
  }
  return {}
}

const defaults: SettingsState = {
  renderQuality: 'medium',
  volume: 0.7,
  musicVolume: 0.5,
  showFPS: false,
  vrComfortMode: true,
  controlSensitivity: 1
}

export const useSettingsStore = defineStore('settings', {
  state: (): SettingsState => ({
    ...defaults,
    ...loadFromStorage()
  }),

  actions: {
    setRenderQuality(quality: RenderQuality) {
      this.renderQuality = quality
      this.persist()
    },
    setVolume(volume: number) {
      this.volume = Math.max(0, Math.min(1, volume))
      this.persist()
    },
    setMusicVolume(volume: number) {
      this.musicVolume = Math.max(0, Math.min(1, volume))
      this.persist()
    },
    toggleFPS() {
      this.showFPS = !this.showFPS
      this.persist()
    },
    toggleVRComfort() {
      this.vrComfortMode = !this.vrComfortMode
      this.persist()
    },
    setSensitivity(value: number) {
      this.controlSensitivity = Math.max(0.1, Math.min(2, value))
      this.persist()
    },
    persist() {
      localStorage.setItem('archery-settings', JSON.stringify({
        renderQuality: this.renderQuality,
        volume: this.volume,
        musicVolume: this.musicVolume,
        showFPS: this.showFPS,
        vrComfortMode: this.vrComfortMode,
        controlSensitivity: this.controlSensitivity
      }))
    }
  }
})
