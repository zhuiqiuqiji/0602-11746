<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { ShotRecord } from '../../types/game'
import type { CharacterData, GameMode } from '../../../shared/types'
import { GAME_MODE_CONFIGS, calculateExperienceToNext } from '../../../shared/types'

const props = defineProps<{
  shots: ShotRecord[]
  totalScore: number
  mode: GameMode
  characterData: CharacterData
}>()

const emit = defineEmits<{
  playAgain: []
  backToMenu: []
}>()

const showAnimation = ref(false)
const animatedScore = ref(0)

const config = computed(() => GAME_MODE_CONFIGS[props.mode])
const maxPossibleScore = computed(() => config.value.rounds * config.value.arrowsPerRound * 10)

const averageScore = computed(() => {
  if (props.shots.length === 0) return 0
  return props.totalScore / props.shots.length
})

const bestArrow = computed(() => {
  if (props.shots.length === 0) return 0
  return Math.max(...props.shots.map(s => s.score))
})

const worstArrow = computed(() => {
  if (props.shots.length === 0) return 0
  return Math.min(...props.shots.map(s => s.score))
})

const tenRingCount = computed(() => props.shots.filter(s => s.score >= 10).length)

const experienceGained = computed(() => {
  const base = props.totalScore * 10
  const multiplier = config.value.experienceMultiplier
  return Math.floor(base * multiplier)
})

const leveledUp = computed(() => {
  const nextExp = calculateExperienceToNext(props.characterData.level)
  return props.characterData.experience + experienceGained.value >= nextExp
})

const roundBreakdown = computed(() => {
  const rounds: { round: number; shots: ShotRecord[]; total: number }[] = []
  const maxRound = props.shots.length > 0 ? Math.max(...props.shots.map(s => s.round)) : 0
  for (let r = 1; r <= maxRound; r++) {
    const roundShots = props.shots.filter(s => s.round === r)
    rounds.push({
      round: r,
      shots: roundShots,
      total: roundShots.reduce((sum, s) => sum + s.score, 0)
    })
  }
  return rounds
})

const getScoreColorClass = (score: number) => {
  if (score >= 10) return 'bg-yellow-500'
  if (score >= 8) return 'bg-orange-500'
  if (score >= 5) return 'bg-blue-500'
  return 'bg-gray-500'
}

onMounted(() => {
  showAnimation.value = true
  const target = props.totalScore
  const duration = 1500
  const startTime = performance.now()

  const animate = (now: number) => {
    const elapsed = now - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    animatedScore.value = Math.floor(target * eased)
    if (progress < 1) requestAnimationFrame(animate)
  }

  requestAnimationFrame(animate)
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
    <div class="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 w-[600px] max-h-[90vh] overflow-y-auto shadow-2xl">
      <div class="p-8 space-y-6">
        <div class="text-center">
          <h2 class="text-4xl font-bold text-yellow-400 mb-2" style="font-family: 'Orbitron', sans-serif;">
            {{ animatedScore }}
          </h2>
          <div class="text-gray-400">Total Score</div>
          <div class="text-xs text-gray-500 mt-1">
            {{ config.name }} · Max {{ maxPossibleScore }}
          </div>
        </div>

        <div
          v-if="leveledUp"
          class="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-xl p-4 text-center animate-pulse"
        >
          <div class="text-2xl mb-1">🎉</div>
          <div class="text-lg font-bold text-yellow-400">Level Up!</div>
          <div class="text-sm text-gray-300">Lv.{{ characterData.level }} → Lv.{{ characterData.level + 1 }}</div>
        </div>

        <div class="space-y-3">
          <div class="text-sm font-bold text-gray-300">Round Breakdown</div>
          <div
            v-for="round in roundBreakdown"
            :key="round.round"
            class="bg-black/40 rounded-xl p-3 border border-white/10"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-gray-400">Round {{ round.round }}</span>
              <span class="text-sm font-bold text-yellow-400">{{ round.total }}</span>
            </div>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="shot in round.shots"
                :key="shot.arrowNumber"
                class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                :class="getScoreColorClass(shot.score)"
              >
                {{ shot.score }}
              </span>
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="text-sm font-bold text-gray-300 mb-3">Statistics</div>
          <div class="grid grid-cols-2 gap-3">
            <div class="bg-white/5 rounded-lg p-3 text-center">
              <div class="text-lg font-bold text-green-400">{{ averageScore.toFixed(1) }}</div>
              <div class="text-xs text-gray-400">Average</div>
            </div>
            <div class="bg-white/5 rounded-lg p-3 text-center">
              <div class="text-lg font-bold text-yellow-400">{{ bestArrow }}</div>
              <div class="text-xs text-gray-400">Best Arrow</div>
            </div>
            <div class="bg-white/5 rounded-lg p-3 text-center">
              <div class="text-lg font-bold text-red-400">{{ worstArrow }}</div>
              <div class="text-xs text-gray-400">Worst Arrow</div>
            </div>
            <div class="bg-white/5 rounded-lg p-3 text-center">
              <div class="text-lg font-bold text-purple-400">{{ tenRingCount }}</div>
              <div class="text-xs text-gray-400">10-Ring Count</div>
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-r from-green-500/10 to-blue-500/10 rounded-xl p-4 border border-white/10 text-center">
          <div class="text-sm text-gray-400 mb-1">Experience Gained</div>
          <div class="text-2xl font-bold text-green-400" style="font-family: 'Orbitron', sans-serif;">
            +{{ experienceGained }}
          </div>
          <div class="text-xs text-gray-500 mt-1">
            Multiplier: x{{ config.experienceMultiplier }}
          </div>
        </div>

        <div class="flex gap-4 pt-2">
          <button
            @click="emit('playAgain')"
            class="flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 text-white text-lg font-bold py-3 rounded-xl transition-all hover:scale-105 cursor-pointer"
          >
            Play Again
          </button>
          <button
            @click="emit('backToMenu')"
            class="flex-1 bg-white/10 hover:bg-white/20 text-white text-lg font-bold py-3 rounded-xl transition-all hover:scale-105 cursor-pointer"
          >
            Back to Menu
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
