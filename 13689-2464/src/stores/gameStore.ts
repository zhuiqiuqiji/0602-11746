import { defineStore } from 'pinia'
import type { GameMode, WeatherType, WeatherState } from '../../shared/types'

interface GameState {
  selectedScene: string
  selectedBow: string
  selectedMode: GameMode
  selectedWeather: WeatherType
  isVRMode: boolean
  isInGame: boolean
}

export const useGameStore = defineStore('game', {
  state: (): GameState => ({
    selectedScene: 'range',
    selectedBow: 'recurve',
    selectedMode: 'olympic',
    selectedWeather: 'sunny',
    isVRMode: false,
    isInGame: false
  }),

  getters: {
    weatherState(state): WeatherState {
      const configs: Record<WeatherType, { visibility: number; windModifier: number }> = {
        sunny: { visibility: 1.0, windModifier: 0.8 },
        cloudy: { visibility: 0.9, windModifier: 1.2 },
        rain: { visibility: 0.5, windModifier: 1.5 },
        fog: { visibility: 0.3, windModifier: 0.5 },
        night: { visibility: 0.4, windModifier: 1.0 }
      }
      const config = configs[state.selectedWeather]
      return {
        type: state.selectedWeather,
        windDirection: 0,
        windStrength: 0,
        visibility: config.visibility,
        timeOfDay: state.selectedWeather === 'night' ? 22 : 12,
        particlesEnabled: state.selectedWeather === 'rain',
        intensity: state.selectedWeather === 'rain' ? 0.7 : 0
      }
    }
  },

  actions: {
    setScene(sceneId: string) {
      this.selectedScene = sceneId
    },
    setBow(bowId: string) {
      this.selectedBow = bowId
    },
    setMode(mode: GameMode) {
      this.selectedMode = mode
    },
    setWeather(weather: WeatherType) {
      this.selectedWeather = weather
    },
    toggleVR() {
      this.isVRMode = !this.isVRMode
    },
    startGame() {
      this.isInGame = true
    },
    endGame() {
      this.isInGame = false
    }
  }
})
