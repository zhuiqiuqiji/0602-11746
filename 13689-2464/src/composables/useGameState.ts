import { reactive, computed, ref } from 'vue'
import type { GameState, ShotRecord, GameConfig } from '../types/game'
import type { GameMode, AnimalTarget, MovingTargetState } from '../../shared/types'
import { GAME_MODE_CONFIGS, ANIMAL_TARGETS } from '../../shared/types'
import { randomRange, clamp } from '../utils/math'

const defaultConfig: GameConfig = {
  TOTAL_ROUNDS: 5,
  ARROWS_PER_ROUND: 6,
  TARGET_RADIUS: 150,
  RING_WIDTH: 15,
  TARGET_DISTANCE: 700,
  GRAVITY: 980,
  WIND_BASE_STRENGTH: 50,
  MAX_DRAW_DISTANCE: 200,
  MIN_ARROW_SPEED: 800,
  MAX_ARROW_SPEED: 1200,
  BOW_POSITION_X: 200,
  BOW_POSITION_Y: 0,
  TARGET_CENTER_X: 0,
  TARGET_CENTER_Y: 0
}

export function useGameState() {
  const config = reactive<GameConfig>({ ...defaultConfig })

  const state = reactive<GameState>({
    phase: 'start',
    currentRound: 1,
    currentArrow: 1,
    totalScore: 0,
    shots: [] as ShotRecord[],
    isDrawing: false,
    drawStrength: 0,
    aimAngle: 0,
    drawStartX: 0,
    drawStartY: 0,
    drawCurrentX: 0,
    drawCurrentY: 0
  })

  const mode = ref<GameMode>('olympic')

  const movingTarget = reactive<MovingTargetState>({
    x: 0,
    y: 0,
    speed: 2,
    direction: 1,
    rangeMin: -100,
    rangeMax: 100
  })

  const currentAnimalTarget = ref<AnimalTarget | null>(null)

  const modeConfig = computed(() => {
    return GAME_MODE_CONFIGS[mode.value]
  })

  const averageScore = computed(() => {
    if (state.shots.length === 0) return 0
    const sum = state.shots.reduce((acc, shot) => acc + shot.score, 0)
    return Math.round((sum / state.shots.length) * 10) / 10
  })

  const currentRoundShots = computed(() => {
    return state.shots.filter(s => s.round === state.currentRound)
  })

  const remainingArrowsInRound = computed(() => {
    return config.ARROWS_PER_ROUND - currentRoundShots.value.length
  })

  const isGameEnd = computed(() => {
    return (
      state.currentRound > config.TOTAL_ROUNDS ||
      (state.currentRound === config.TOTAL_ROUNDS &&
        currentRoundShots.value.length >= config.ARROWS_PER_ROUND)
    )
  })

  const pickAnimalTarget = () => {
    const targets = ANIMAL_TARGETS
    const index = Math.floor(Math.random() * targets.length)
    currentAnimalTarget.value = { ...targets[index] }
  }

  const startGame = (gameMode: GameMode = 'olympic') => {
    mode.value = gameMode
    const mc = GAME_MODE_CONFIGS[gameMode]
    config.TOTAL_ROUNDS = mc.rounds
    config.ARROWS_PER_ROUND = mc.arrowsPerRound

    state.phase = 'playing'
    state.currentRound = 1
    state.currentArrow = 1
    state.totalScore = 0
    state.shots = []
    state.isDrawing = false
    state.drawStrength = 0

    if (gameMode === 'moving') {
      movingTarget.x = 0
      movingTarget.y = 0
      movingTarget.speed = 2
      movingTarget.direction = 1
    }

    if (gameMode === 'animal') {
      pickAnimalTarget()
    }
  }

  const updateMovingTarget = (dt: number) => {
    if (mode.value !== 'moving' || state.phase !== 'playing') return

    movingTarget.x += movingTarget.speed * movingTarget.direction * dt * 60

    if (movingTarget.x >= movingTarget.rangeMax) {
      movingTarget.x = movingTarget.rangeMax
      movingTarget.direction = -1
    } else if (movingTarget.x <= movingTarget.rangeMin) {
      movingTarget.x = movingTarget.rangeMin
      movingTarget.direction = 1
    }

    const roundProgress = currentRoundShots.value.length / config.ARROWS_PER_ROUND
    movingTarget.speed = 2 + roundProgress * 3
  }

  const addShot = (shot: Omit<ShotRecord, 'round' | 'arrowNumber'>) => {
    const newShot: ShotRecord = {
      ...shot,
      round: state.currentRound,
      arrowNumber: currentRoundShots.value.length + 1
    }
    state.shots.push(newShot)
    state.totalScore += newShot.score
    state.currentArrow = currentRoundShots.value.length + 1

    if (currentRoundShots.value.length >= config.ARROWS_PER_ROUND) {
      if (state.currentRound >= config.TOTAL_ROUNDS) {
        state.phase = 'gameEnd'
      } else {
        state.phase = 'roundEnd'
      }
    }
  }

  const nextRound = () => {
    state.currentRound++
    state.currentArrow = 1
    state.phase = 'playing'

    if (mode.value === 'animal') {
      pickAnimalTarget()
    }

    if (mode.value === 'moving') {
      movingTarget.speed = 2 + (state.currentRound - 1) * 0.5
    }
  }

  const resetGame = () => {
    state.phase = 'start'
    state.currentRound = 1
    state.currentArrow = 1
    state.totalScore = 0
    state.shots = []
    state.isDrawing = false
    state.drawStrength = 0
    mode.value = 'olympic'
    movingTarget.x = 0
    movingTarget.y = 0
    movingTarget.speed = 2
    movingTarget.direction = 1
    currentAnimalTarget.value = null
  }

  const setDrawStart = (x: number, y: number) => {
    state.isDrawing = true
    state.drawStartX = x
    state.drawStartY = y
    state.drawCurrentX = x
    state.drawCurrentY = y
    state.drawStrength = 0
  }

  const setDrawCurrent = (x: number, y: number) => {
    if (!state.isDrawing) return
    state.drawCurrentX = x
    state.drawCurrentY = y
  }

  const releaseDraw = () => {
    state.isDrawing = false
    const strength = state.drawStrength
    state.drawStrength = 0
    return strength
  }

  const cancelDraw = () => {
    state.isDrawing = false
    state.drawStrength = 0
  }

  const updateDrawStrength = (strength: number) => {
    state.drawStrength = strength
  }

  const updateAimAngle = (angle: number) => {
    state.aimAngle = angle
  }

  return {
    config,
    state,
    mode,
    modeConfig,
    movingTarget,
    currentAnimalTarget,
    averageScore,
    currentRoundShots,
    remainingArrowsInRound,
    isGameEnd,
    startGame,
    addShot,
    nextRound,
    resetGame,
    setDrawStart,
    setDrawCurrent,
    releaseDraw,
    cancelDraw,
    updateDrawStrength,
    updateAimAngle,
    updateMovingTarget
  }
}
