<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '../../stores/gameStore'
import { useCharacterStore } from '../../stores/characterStore'
import { BOW_TYPES, SCENE_TYPES, WEATHER_CONFIGS, GAME_MODE_CONFIGS } from '../../../shared/types'
import type { GameMode, WeatherType } from '../../../shared/types'

const emit = defineEmits<{
  startGame: []
  openMultiplayer: []
  openVR: []
}>()

const gameStore = useGameStore()
const characterStore = useCharacterStore()

const selectedMode = ref<GameMode>('olympic')
const selectedScene = ref(SCENE_TYPES[0].id)
const selectedWeather = ref<WeatherType>('sunny')
const selectedBow = ref(BOW_TYPES[0].id)

const character = computed(() => characterStore.characterData)
const expPercent = computed(() => {
  if (!character.value) return 0
  return Math.round((character.value.experience / character.value.experienceToNext) * 100)
})

const modeCards = computed(() =>
  Object.entries(GAME_MODE_CONFIGS).map(([key, config]) => ({
    key: key as GameMode,
    ...config
  }))
)

const unlockedBows = computed(() =>
  BOW_TYPES.filter(b => !character.value || character.value.level >= b.unlockLevel)
)

const selectMode = (mode: GameMode) => {
  selectedMode.value = mode
  gameStore.setMode(mode)
}

const selectScene = (sceneId: string) => {
  selectedScene.value = sceneId
  gameStore.setScene(sceneId)
}

const selectWeather = (weather: WeatherType) => {
  selectedWeather.value = weather
  gameStore.setWeather(weather)
}

const selectBow = (bowId: string) => {
  selectedBow.value = bowId
  gameStore.setBow(bowId)
}

const handleStartGame = () => {
  gameStore.startGame()
  emit('startGame')
}
</script>

<template>
  <div class="w-full h-full flex flex-col bg-gradient-to-b from-green-900/80 to-black/90 text-white overflow-auto">
    <div class="flex flex-1 min-h-0 gap-4 p-4">
      <div class="w-56 flex-shrink-0 flex flex-col gap-3">
        <div class="bg-black/40 backdrop-blur-md rounded-xl p-4 border border-white/10">
          <div class="flex items-center gap-3 mb-3">
            <div class="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-2xl">
              🏹
            </div>
            <div>
              <div class="font-bold text-lg">{{ character?.username ?? 'Guest' }}</div>
              <div class="flex items-center gap-1 text-sm text-yellow-400">
                <span>Lv.{{ character?.level ?? 1 }}</span>
              </div>
            </div>
          </div>
          <div class="mb-2">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-400">EXP</span>
              <span class="text-yellow-400">{{ expPercent }}%</span>
            </div>
            <div class="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                class="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full transition-all duration-500"
                :style="{ width: expPercent + '%' }"
              />
            </div>
          </div>
        </div>

        <div class="bg-black/40 backdrop-blur-md rounded-xl p-4 border border-white/10">
          <div class="text-sm font-bold mb-2 text-yellow-400">Attributes</div>
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs">💪 STR</span>
              <div class="flex items-center gap-1">
                <div class="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div class="h-full bg-red-500 rounded-full" :style="{ width: ((character?.attributes.strength ?? 10) / 100 * 100) + '%' }" />
                </div>
                <span class="text-xs w-6 text-right">{{ character?.attributes.strength ?? 10 }}</span>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs">🎯 STA</span>
              <div class="flex items-center gap-1">
                <div class="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div class="h-full bg-blue-500 rounded-full" :style="{ width: ((character?.attributes.stability ?? 10) / 100 * 100) + '%' }" />
                </div>
                <span class="text-xs w-6 text-right">{{ character?.attributes.stability ?? 10 }}</span>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-xs">🧘 FOC</span>
              <div class="flex items-center gap-1">
                <div class="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div class="h-full bg-green-500 rounded-full" :style="{ width: ((character?.attributes.focus ?? 10) / 100 * 100) + '%' }" />
                </div>
                <span class="text-xs w-6 text-right">{{ character?.attributes.focus ?? 10 }}</span>
              </div>
            </div>
          </div>
        </div>

        <div v-if="character && character.attributePoints > 0" class="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-2 text-center text-xs text-yellow-400">
          + {{ character.attributePoints }} attribute points available
        </div>
      </div>

      <div class="flex-1 flex flex-col gap-3 min-w-0">
        <div class="h-48 bg-black/40 backdrop-blur-md rounded-xl border border-white/10 flex items-center justify-center overflow-hidden relative">
          <div class="absolute inset-0 bg-gradient-to-br from-green-800/30 to-blue-900/30" />
          <div class="relative text-center">
            <div class="text-4xl mb-2">🏔️</div>
            <div class="text-sm text-gray-400">Scene Preview</div>
            <div class="text-lg font-bold">{{ SCENE_TYPES.find(s => s.id === selectedScene)?.name }}</div>
          </div>
        </div>

        <div class="grid grid-cols-4 gap-2">
          <button
            v-for="mode in modeCards"
            :key="mode.key"
            class="bg-black/40 backdrop-blur-md rounded-lg p-3 border transition-all cursor-pointer"
            :class="selectedMode === mode.key ? 'border-yellow-500 ring-1 ring-yellow-500/50' : 'border-white/10 hover:border-white/30'"
            @click="selectMode(mode.key)"
          >
            <div class="text-sm font-bold mb-1" :class="selectedMode === mode.key ? 'text-yellow-400' : ''">
              {{ mode.name }}
            </div>
            <div class="text-xs text-gray-400 line-clamp-2">{{ mode.description }}</div>
          </button>
        </div>

        <div class="bg-black/40 backdrop-blur-md rounded-xl p-3 border border-white/10">
          <div class="text-xs text-gray-400 mb-2">Select Scene</div>
          <div class="flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="scene in SCENE_TYPES"
              :key="scene.id"
              class="flex-shrink-0 px-3 py-2 rounded-lg text-xs transition-all cursor-pointer"
              :class="selectedScene === scene.id
                ? 'bg-yellow-500/30 border border-yellow-500 text-yellow-400'
                : 'bg-white/5 border border-white/10 hover:border-white/30'"
              @click="selectScene(scene.id)"
            >
              {{ scene.name }}
            </button>
          </div>
        </div>

        <div class="bg-black/40 backdrop-blur-md rounded-xl p-3 border border-white/10">
          <div class="text-xs text-gray-400 mb-2">Weather</div>
          <div class="flex gap-2">
            <button
              v-for="(config, type) in WEATHER_CONFIGS"
              :key="type"
              class="px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer"
              :class="selectedWeather === type
                ? 'bg-blue-500/30 border border-blue-500 text-blue-300'
                : 'bg-white/5 border border-white/10 hover:border-white/30'"
              @click="selectWeather(type as WeatherType)"
            >
              {{ config.description }}
            </button>
          </div>
        </div>
      </div>

      <div class="w-64 flex-shrink-0 flex flex-col gap-2">
        <div class="text-sm font-bold text-yellow-400 mb-1">Bow Arsenal</div>
        <div
          v-for="bow in BOW_TYPES"
          :key="bow.id"
          class="bg-black/40 backdrop-blur-md rounded-lg p-3 border transition-all cursor-pointer"
          :class="[
            selectedBow === bow.id ? 'border-yellow-500 ring-1 ring-yellow-500/50' : 'border-white/10 hover:border-white/30',
            character && character.level < bow.unlockLevel ? 'opacity-50 cursor-not-allowed' : ''
          ]"
          @click="character && character.level >= bow.unlockLevel && selectBow(bow.id)"
        >
          <div class="flex items-center gap-2 mb-2">
            <span class="text-2xl">{{ bow.icon }}</span>
            <div>
              <div class="text-sm font-bold" :class="selectedBow === bow.id ? 'text-yellow-400' : ''">{{ bow.name }}</div>
              <div class="text-xs text-gray-500" v-if="character && character.level < bow.unlockLevel">
                🔒 Lv.{{ bow.unlockLevel }}
              </div>
            </div>
          </div>
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-400 w-12">DMG</span>
              <div class="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div class="h-full bg-red-500 rounded-full" :style="{ width: (bow.baseDamage / 120 * 100) + '%' }" />
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-400 w-12">STA</span>
              <div class="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div class="h-full bg-blue-500 rounded-full" :style="{ width: (bow.stability / 100 * 100) + '%' }" />
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-400 w-12">ACC</span>
              <div class="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div class="h-full bg-green-500 rounded-full" :style="{ width: (bow.accuracy / 100 * 100) + '%' }" />
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-xs text-gray-400 w-12">SPD</span>
              <div class="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div class="h-full bg-yellow-500 rounded-full" :style="{ width: (bow.drawSpeed / 130 * 100) + '%' }" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="flex-shrink-0 p-4 flex items-center justify-center gap-4">
      <button
        @click="handleStartGame"
        class="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white text-xl font-bold py-3 px-10 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer"
      >
        Start Game
      </button>
      <button
        @click="emit('openMultiplayer')"
        class="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-lg font-bold py-3 px-8 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer"
      >
        Multiplayer
      </button>
      <button
        @click="emit('openVR')"
        class="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-lg font-bold py-3 px-8 rounded-full transition-all duration-200 shadow-lg hover:shadow-xl hover:scale-105 cursor-pointer"
      >
        VR Mode
      </button>
    </div>
  </div>
</template>
