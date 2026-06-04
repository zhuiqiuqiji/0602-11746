<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { GAME_MODE_CONFIGS } from '../../../shared/types'
import type { GameState, Wind, ShotRecord } from '../../types/game'
import type { WeatherState, BowType, CharacterData, GameMode } from '../../../shared/types'

const props = defineProps<{
  gameState: GameState
  wind: Wind
  weather: WeatherState
  characterData: CharacterData
  bowType: BowType
  mode: GameMode
  scores: ShotRecord[]
}>()

const wobbleX = ref(0)
const wobbleY = ref(0)
const scorePopup = ref<{ score: number; x: number; y: number; id: number } | null>(null)
let wobbleAnimId: number | null = null
let popupTimeout: ReturnType<typeof setTimeout> | null = null

const totalScore = computed(() => props.scores.reduce((sum, s) => sum + s.score, 0))
const averageScore = computed(() => {
  if (props.scores.length === 0) return 0
  return (totalScore.value / props.scores.length).toFixed(1)
})
const remainingArrows = computed(() => {
  const totalArrowsPerRound = GAME_MODE_CONFIGS[props.mode]?.arrowsPerRound ?? 6
  const shotInCurrentRound = props.scores.filter(s => s.round === props.gameState.currentRound).length
  return Math.max(0, totalArrowsPerRound - shotInCurrentRound)
})

const weatherIcon = computed(() => {
  const icons: Record<string, string> = {
    sunny: '☀️', cloudy: '🌤️', rain: '🌧️', fog: '🌫️', night: '🌙'
  }
  return icons[props.weather.type] ?? '☀️'
})

const modeLabel = computed(() => {
  const labels: Record<GameMode, string> = {
    olympic: 'Olympic', moving: 'Moving Target', animal: '3D Animal', tournament: 'Tournament'
  }
  return labels[props.mode]
})

const activeSkills = computed(() =>
  props.characterData.skills.filter(s => s.unlocked)
)

const startWobble = () => {
  const amplitude = props.gameState.isDrawing ? 8 : 2
  let t = 0
  const animate = () => {
    t += 0.05
    wobbleX.value = Math.sin(t * 2.3) * amplitude + Math.sin(t * 5.1) * (amplitude * 0.3)
    wobbleY.value = Math.cos(t * 1.7) * amplitude + Math.cos(t * 4.3) * (amplitude * 0.3)
    wobbleAnimId = requestAnimationFrame(animate)
  }
  animate()
}

const showScorePopup = (score: number) => {
  scorePopup.value = { score, x: 0, y: 0, id: Date.now() }
  if (popupTimeout) clearTimeout(popupTimeout)
  popupTimeout = setTimeout(() => { scorePopup.value = null }, 1500)
}

onMounted(() => {
  startWobble()
})

onUnmounted(() => {
  if (wobbleAnimId) cancelAnimationFrame(wobbleAnimId)
  if (popupTimeout) clearTimeout(popupTimeout)
})
</script>

<template>
  <div class="absolute inset-0 pointer-events-none select-none">
    <div class="absolute top-4 left-4 bg-black/40 backdrop-blur-md rounded-xl px-4 py-3 border border-white/10">
      <div class="flex items-center gap-3">
        <div class="text-2xl">{{ weatherIcon }}</div>
        <div>
          <div class="text-xs text-gray-400">Wind</div>
          <div class="flex items-center gap-1">
            <span
              class="text-lg font-bold transition-transform duration-300"
              :style="{ transform: `rotate(${wind.direction * 90}deg)` }"
            >
              ➤
            </span>
            <span
              class="font-bold"
              :class="{
                'text-green-400': wind.strength < 2,
                'text-yellow-400': wind.strength >= 2 && wind.strength < 4,
                'text-red-400': wind.strength >= 4
              }"
            >
              {{ wind.strength.toFixed(1) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="absolute top-4 right-4 bg-black/40 backdrop-blur-md rounded-xl px-4 py-3 border border-white/10 text-right">
      <div class="text-sm text-gray-300">{{ modeLabel }}</div>
      <div class="text-xs text-gray-400">
        Round {{ gameState.currentRound }} / Arrow {{ gameState.currentArrow }}
      </div>
    </div>

    <div class="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-md rounded-2xl px-8 py-4 flex items-center gap-6 border border-white/10">
      <div class="text-center">
        <div class="text-xs text-gray-400">Score</div>
        <div class="text-3xl font-bold text-yellow-400" style="font-family: 'Orbitron', sans-serif;">
          {{ totalScore }}
        </div>
      </div>
      <div class="w-px h-10 bg-white/20" />
      <div class="text-center">
        <div class="text-xs text-gray-400">Avg</div>
        <div class="text-2xl font-bold text-green-400" style="font-family: 'Orbitron', sans-serif;">
          {{ averageScore }}
        </div>
      </div>
      <div class="w-px h-10 bg-white/20" />
      <div class="text-center">
        <div class="text-xs text-gray-400">Arrows</div>
        <div class="text-2xl font-bold text-blue-400" style="font-family: 'Orbitron', sans-serif;">
          {{ remainingArrows }}
        </div>
      </div>
    </div>

    <div class="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2">
      <div
        v-for="skill in activeSkills"
        :key="skill.id"
        class="w-10 h-10 bg-black/40 backdrop-blur rounded-lg border border-yellow-500/50 flex items-center justify-center text-lg"
        :title="skill.name"
      >
        {{ skill.tree === 'strength' ? '💪' : skill.tree === 'stability' ? '🎯' : '🧘' }}
      </div>
    </div>

    <div class="absolute right-4 top-1/2 -translate-y-1/2 bg-black/40 backdrop-blur-md rounded-xl px-3 py-2 border border-white/10">
      <div class="text-xs text-gray-400 mb-1">Bonuses</div>
      <div class="space-y-1 text-xs">
        <div class="flex items-center gap-1">
          <span class="text-red-400">💪</span>
          <span>+{{ Math.floor(characterData.attributes.strength / 10) }}%</span>
        </div>
        <div class="flex items-center gap-1">
          <span class="text-blue-400">🎯</span>
          <span>+{{ Math.floor(characterData.attributes.stability / 10) }}%</span>
        </div>
        <div class="flex items-center gap-1">
          <span class="text-green-400">🧘</span>
          <span>+{{ Math.floor(characterData.attributes.focus / 10) }}%</span>
        </div>
      </div>
    </div>

    <div class="absolute inset-0 flex items-center justify-center">
      <div
        v-if="bowType.sightType === 'crosshair'"
        class="relative"
        :style="{ transform: `translate(${wobbleX}px, ${wobbleY}px)` }"
      >
        <div class="w-8 h-0.5 bg-green-500/80 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div class="w-0.5 h-8 bg-green-500/80 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div class="w-5 h-5 rounded-full border border-green-500/60 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div
        v-else-if="bowType.sightType === 'reddot'"
        class="relative"
        :style="{ transform: `translate(${wobbleX * 0.5}px, ${wobbleY * 0.5}px)` }"
      >
        <div class="w-2 h-2 rounded-full bg-red-500/90" />
        <div class="w-6 h-6 rounded-full border border-red-500/40 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div
        v-else
        class="w-6 h-6 rounded-full border border-white/20 border-dashed"
        :style="{ transform: `translate(${wobbleX * 1.5}px, ${wobbleY * 1.5}px)` }"
      />
    </div>

    <div
      v-if="gameState.isDrawing"
      class="absolute left-8 top-1/2 -translate-y-1/2 w-4 h-48 bg-black/50 backdrop-blur rounded-full border border-white/20 overflow-hidden"
    >
      <div
        class="absolute bottom-0 left-0 right-0 rounded-full transition-all duration-75"
        :class="{
          'bg-green-500': gameState.drawStrength < 0.5,
          'bg-yellow-500': gameState.drawStrength >= 0.5 && gameState.drawStrength < 0.8,
          'bg-red-500': gameState.drawStrength >= 0.8
        }"
        :style="{ height: (gameState.drawStrength * 100) + '%' }"
      />
    </div>

    <Transition name="popup">
      <div
        v-if="scorePopup"
        :key="scorePopup.id"
        class="absolute top-1/3 left-1/2 -translate-x-1/2 text-center"
      >
        <div
          class="text-5xl font-bold animate-bounce"
          :class="{
            'text-yellow-400': scorePopup.score >= 10,
            'text-orange-400': scorePopup.score >= 8 && scorePopup.score < 10,
            'text-blue-400': scorePopup.score >= 5 && scorePopup.score < 8,
            'text-gray-400': scorePopup.score < 5
          }"
          style="font-family: 'Orbitron', sans-serif;"
        >
          {{ scorePopup.score }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.popup-enter-active {
  transition: all 0.3s ease-out;
}
.popup-leave-active {
  transition: all 0.5s ease-in;
}
.popup-enter-from {
  opacity: 0;
  transform: translate(-50%, 20px) scale(0.5);
}
.popup-leave-to {
  opacity: 0;
  transform: translate(-50%, -40px) scale(1.5);
}
</style>
