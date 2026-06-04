import { reactive, ref } from 'vue'
import * as THREE from 'three'
import type { WeatherState, WeatherType } from '../../shared/types'
import { WEATHER_CONFIGS } from '../../shared/types'
import { randomRange, lerp, clamp } from '../utils/math'

const WIND_CHANGE_INTERVAL = 30
const RAIN_PARTICLE_COUNT = 5000
const RAIN_FALL_SPEED = 20
const RAIN_AREA_SIZE = 100

const FOG_CONFIGS: Record<WeatherType, { color: number; near: number; far: number }> = {
  sunny: { color: 0xccddff, near: 100, far: 500 },
  cloudy: { color: 0xaaaaaa, near: 80, far: 400 },
  rain: { color: 0x777788, near: 40, far: 200 },
  fog: { color: 0x999999, near: 10, far: 80 },
  night: { color: 0x111122, near: 30, far: 150 }
}

const VISIBILITY_MULTIPLIERS: Record<WeatherType, number> = {
  sunny: 1.0,
  cloudy: 0.9,
  rain: 0.5,
  fog: 0.3,
  night: 0.4
}

export function useWeather() {
  const weather = reactive<WeatherState>({
    type: 'sunny',
    windDirection: 0,
    windStrength: 0,
    visibility: 1.0,
    timeOfDay: 12,
    particlesEnabled: true,
    intensity: 0
  })

  let windChangeTimer = 0
  let targetWindDirection = 0
  let targetWindStrength = 0
  let rainParticles: THREE.Points | null = null

  const pickWeatherType = (): WeatherType => {
    const rand = Math.random()
    let cumulative = 0
    for (const [type, config] of Object.entries(WEATHER_CONFIGS)) {
      cumulative += config.probability
      if (rand <= cumulative) return type as WeatherType
    }
    return 'sunny'
  }

  const generateWeather = () => {
    const type = pickWeatherType()
    const config = WEATHER_CONFIGS[type]
    weather.type = type
    weather.visibility = config.visibility
    weather.intensity = randomRange(0.3, 1.0)
    weather.windDirection = randomRange(-1, 1)
    weather.windStrength = randomRange(0, 3) * config.windModifier
    targetWindDirection = weather.windDirection
    targetWindStrength = weather.windStrength
    windChangeTimer = 0
  }

  const updateWeather = (dt: number) => {
    windChangeTimer += dt

    if (windChangeTimer >= WIND_CHANGE_INTERVAL) {
      windChangeTimer = 0
      const config = WEATHER_CONFIGS[weather.type]
      targetWindDirection = randomRange(-1, 1)
      targetWindStrength = randomRange(0, 5) * config.windModifier
    }

    weather.windDirection = lerp(weather.windDirection, targetWindDirection, dt * 0.5)
    weather.windStrength = lerp(weather.windStrength, targetWindStrength, dt * 0.3)
    weather.windStrength = clamp(weather.windStrength, 0, 5)

    weather.intensity = clamp(weather.intensity + (Math.random() - 0.5) * dt * 0.1, 0.1, 1.0)
  }

  const getWindEffect = (): { horizontalForce: number; verticalForce: number } => {
    const horizontalForce = weather.windStrength * weather.windDirection
    const verticalForce = weather.windStrength * 0.1 * Math.abs(weather.windDirection)
    return { horizontalForce, verticalForce }
  }

  const getVisibilityMultiplier = (): number => {
    return VISIBILITY_MULTIPLIERS[weather.type] ?? 1.0
  }

  const getFogConfig = (): { color: number; near: number; far: number } => {
    return FOG_CONFIGS[weather.type] ?? FOG_CONFIGS.sunny
  }

  const createRainParticles = (scene: THREE.Scene) => {
    removeRainParticles(scene)
    if (weather.type !== 'rain') return

    const positions = new Float32Array(RAIN_PARTICLE_COUNT * 3)
    const velocities = new Float32Array(RAIN_PARTICLE_COUNT)

    for (let i = 0; i < RAIN_PARTICLE_COUNT; i++) {
      positions[i * 3] = randomRange(-RAIN_AREA_SIZE / 2, RAIN_AREA_SIZE / 2)
      positions[i * 3 + 1] = randomRange(0, RAIN_AREA_SIZE)
      positions[i * 3 + 2] = randomRange(-RAIN_AREA_SIZE / 2, RAIN_AREA_SIZE / 2)
      velocities[i] = randomRange(0.8, 1.2)
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      color: 0xaabbcc,
      size: 0.15,
      transparent: true,
      opacity: 0.6,
      depthWrite: false
    })

    rainParticles = new THREE.Points(geometry, material)
    rainParticles.userData.velocities = velocities
    scene.add(rainParticles)
  }

  const removeRainParticles = (scene: THREE.Scene) => {
    if (rainParticles) {
      scene.remove(rainParticles)
      rainParticles.geometry.dispose()
      ;(rainParticles.material as THREE.Material).dispose()
      rainParticles = null
    }
  }

  const updateRainParticles = (dt: number) => {
    if (!rainParticles || weather.type !== 'rain') return
    const positions = rainParticles.geometry.attributes.position as THREE.BufferAttribute
    const velocities = rainParticles.userData.velocities as Float32Array
    const windEffect = getWindEffect()

    for (let i = 0; i < RAIN_PARTICLE_COUNT; i++) {
      let y = positions.getY(i)
      y -= RAIN_FALL_SPEED * velocities[i] * dt
      let x = positions.getX(i)
      x += windEffect.horizontalForce * dt
      if (y < 0) {
        y = RAIN_AREA_SIZE
        x = randomRange(-RAIN_AREA_SIZE / 2, RAIN_AREA_SIZE / 2)
        positions.setZ(i, randomRange(-RAIN_AREA_SIZE / 2, RAIN_AREA_SIZE / 2))
      }
      positions.setX(i, x)
      positions.setY(i, y)
    }
    positions.needsUpdate = true
  }

  return {
    weather,
    generateWeather,
    updateWeather,
    getWindEffect,
    getVisibilityMultiplier,
    getFogConfig,
    createRainParticles,
    removeRainParticles,
    updateRainParticles
  }
}
