import { reactive, ref } from 'vue'
import type { Wind } from '../types/game'
import { clamp, lerp, randomRange } from '../utils/math'

const WIND_CHANGE_INTERVAL = 15
const MAX_WIND_STRENGTH = 5

export function useWind() {
  const wind = reactive<Wind>({
    direction: 0,
    strength: 0
  })

  const windChangeTimer = ref(0)
  let targetDirection = 0
  let targetStrength = 0

  const generateWind = () => {
    wind.direction = Math.random() > 0.5 ? 1 : -1
    wind.strength = Math.round(Math.random() * MAX_WIND_STRENGTH * 10) / 10
    targetDirection = wind.direction
    targetStrength = wind.strength
    windChangeTimer.value = 0
  }

  const updateWind = (dt: number, weatherModifier: number = 1.0, sceneWindModifier: number = 1.0) => {
    windChangeTimer.value += dt

    if (windChangeTimer.value >= WIND_CHANGE_INTERVAL) {
      windChangeTimer.value = 0
      targetDirection = Math.random() > 0.5 ? 1 : -1
      targetStrength = randomRange(0, MAX_WIND_STRENGTH) * weatherModifier * sceneWindModifier
    }

    wind.direction = lerp(wind.direction, targetDirection, dt * 0.3)
    wind.strength = lerp(wind.strength, targetStrength, dt * 0.2)
    wind.strength = clamp(wind.strength, 0, MAX_WIND_STRENGTH)

    const gustChance = 0.002 * weatherModifier
    if (Math.random() < gustChance) {
      wind.strength = clamp(wind.strength + randomRange(0.5, 1.5) * sceneWindModifier, 0, MAX_WIND_STRENGTH)
    }
  }

  const getWindAcceleration = (baseStrength: number, sceneWindModifier: number = 1.0) => {
    return wind.strength * wind.direction * baseStrength * sceneWindModifier
  }

  const resetWind = () => {
    generateWind()
  }

  return {
    wind,
    windChangeTimer,
    generateWind,
    updateWind,
    getWindAcceleration,
    resetWind
  }
}
