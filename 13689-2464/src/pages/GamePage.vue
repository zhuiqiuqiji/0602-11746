<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import Scene3D from '../components/3d/Scene3D.vue'
import GameHUD from '../components/ui/GameHUD.vue'
import ResultScreen from '../components/ui/ResultScreen.vue'
import MainMenu from '../components/ui/MainMenu.vue'
import CharacterPanel from '../components/ui/CharacterPanel.vue'
import SkillTree from '../components/ui/SkillTree.vue'
import MultiplayerLobby from '../components/ui/MultiplayerLobby.vue'
import VRSetup from '../components/ui/VRSetup.vue'
import { useGameStore } from '../stores/gameStore'
import { useCharacterStore } from '../stores/characterStore'
import { useGameState } from '../composables/useGameState'
import { useWind } from '../composables/useWind'
import { usePhysics } from '../composables/usePhysics'
import { useShooting } from '../composables/useShooting'
import { BOW_TYPES, GAME_MODE_CONFIGS } from '../../shared/types'
import type { GameMode, WeatherState } from '../../shared/types'
import type { ShotRecord, Wind } from '../types/game'

type PagePhase = 'menu' | 'playing' | 'roundEnd' | 'gameEnd'

const router = useRouter()
const gameStore = useGameStore()
const characterStore = useCharacterStore()

const { config, state, averageScore, currentRoundShots, remainingArrowsInRound,
  startGame, addShot, nextRound, resetGame, setDrawStart, setDrawCurrent,
  releaseDraw, updateDrawStrength, updateAimAngle } = useGameState()
const { wind, generateWind, updateWind, getWindAcceleration, resetWind } = useWind()
const physics = usePhysics(config)
const shooting = useShooting(config)

const phase = ref<PagePhase>('menu')
const showCharacterPanel = ref(false)
const showSkillTree = ref(false)
const showMultiplayer = ref(false)
const showVRSetup = ref(false)

const currentBow = computed(() =>
  BOW_TYPES.find(b => b.id === gameStore.selectedBow) ?? BOW_TYPES[0]
)

const currentMode = computed<GameMode>(() => gameStore.selectedMode)

const weatherState = computed<WeatherState>(() => gameStore.weatherState)

const characterData = computed(() => characterStore.character)

const shots = computed<ShotRecord[]>(() => state.shots)

const handleStartGame = () => {
  const modeConfig = GAME_MODE_CONFIGS[gameStore.selectedMode]
  config.TOTAL_ROUNDS = modeConfig.rounds
  config.ARROWS_PER_ROUND = modeConfig.arrowsPerRound
  startGame(gameStore.selectedMode)
  generateWind()
  shooting.clearAll()
  phase.value = 'playing'
}

const handleDrawStart = (x: number, y: number) => {
  if (state.phase !== 'playing') return
  if (shooting.arrows.value.length > 0) return
  if (remainingArrowsInRound.value <= 0) return
  setDrawStart(x, y)
}

const handleDrawMove = (x: number, y: number) => {
  if (!state.isDrawing) return
  setDrawCurrent(x, y)
  const strength = shooting.calculateDrawStrength(
    state.drawStartX, state.drawStartY,
    state.drawCurrentX, state.drawCurrentY
  )
  const aimAngle = shooting.calculateAimAngle(
    config.BOW_POSITION_X, config.BOW_POSITION_Y,
    state.drawCurrentX, state.drawCurrentY
  )
  updateDrawStrength(strength)
  updateAimAngle(aimAngle)
}

const handleDrawEnd = () => {
  if (!state.isDrawing) return
  const strength = releaseDraw()
  if (strength >= 0.1) {
    shooting.shoot(strength, state.aimAngle, config.BOW_POSITION_X, config.BOW_POSITION_Y)
  }
}

watch(() => state.phase, (newPhase) => {
  if (newPhase === 'roundEnd') {
    phase.value = 'roundEnd'
    setTimeout(() => {
      if (state.phase === 'roundEnd') {
        nextRound()
        generateWind()
        shooting.clearAll()
        phase.value = 'playing'
      }
    }, 2000)
  } else if (newPhase === 'gameEnd') {
    phase.value = 'gameEnd'
  }
})

const handlePlayAgain = () => {
  resetGame()
  shooting.clearAll()
  startGame(gameStore.selectedMode)
  generateWind()
  phase.value = 'playing'
}

const handleBackToMenu = () => {
  resetGame()
  shooting.clearAll()
  gameStore.endGame()
  router.push('/')
}

const handleOpenMultiplayer = () => {
  showMultiplayer.value = true
}

const handleOpenVR = () => {
  showVRSetup.value = true
}

const handleMultiplayerStartGame = () => {
  showMultiplayer.value = false
  handleStartGame()
}

const handleEnterVR = () => {
  showVRSetup.value = false
}
</script>

<template>
  <div class="w-full h-screen bg-black overflow-hidden relative">
    <MainMenu
      v-if="phase === 'menu'"
      @start-game="handleStartGame"
      @open-multiplayer="handleOpenMultiplayer"
      @open-v-r="handleOpenVR"
    />

    <template v-if="phase === 'playing' || phase === 'roundEnd'">
      <Scene3D
        :scene-id="gameStore.selectedScene"
        :weather="weatherState"
        :bow-type="gameStore.selectedBow"
        @draw-start="handleDrawStart"
        @draw-move="handleDrawMove"
        @draw-end="handleDrawEnd"
      />

      <GameHUD
        :game-state="state"
        :wind="wind"
        :weather="weatherState"
        :character-data="characterData"
        :bow-type="currentBow"
        :mode="currentMode"
        :scores="shots"
      />

      <div
        v-if="phase === 'roundEnd'"
        class="absolute inset-0 bg-black/50 flex items-center justify-center pointer-events-none z-20"
      >
        <div class="text-center text-white animate-pulse">
          <div class="text-4xl font-bold mb-2">第 {{ state.currentRound }} 轮结束</div>
          <div class="text-xl opacity-80">即将进入下一轮...</div>
        </div>
      </div>

      <div
        class="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex gap-2"
      >
        <button
          @click="showCharacterPanel = true"
          class="bg-black/40 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs border border-white/10 hover:border-white/30 cursor-pointer transition-all"
        >
          角色
        </button>
        <button
          @click="showSkillTree = true"
          class="bg-black/40 backdrop-blur-md text-white px-3 py-1.5 rounded-lg text-xs border border-white/10 hover:border-white/30 cursor-pointer transition-all"
        >
          技能
        </button>
        <button
          @click="handleBackToMenu"
          class="bg-black/40 backdrop-blur-md text-red-400 px-3 py-1.5 rounded-lg text-xs border border-white/10 hover:border-white/30 cursor-pointer transition-all"
        >
          退出
        </button>
      </div>
    </template>

    <ResultScreen
      v-if="phase === 'gameEnd'"
      :shots="shots"
      :total-score="state.totalScore"
      :mode="currentMode"
      :character-data="characterData"
      @play-again="handlePlayAgain"
      @back-to-menu="handleBackToMenu"
    />

    <CharacterPanel
      v-if="showCharacterPanel"
      @close="showCharacterPanel = false"
    />

    <SkillTree
      v-if="showSkillTree"
      @close="showSkillTree = false"
    />

    <MultiplayerLobby
      v-if="showMultiplayer"
      @close="showMultiplayer = false"
      @start-game="handleMultiplayerStartGame"
    />

    <VRSetup
      v-if="showVRSetup"
      @enter-v-r="handleEnterVR"
      @close="showVRSetup = false"
    />
  </div>
</template>
