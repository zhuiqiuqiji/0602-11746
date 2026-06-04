<script setup lang="ts">
import { computed } from 'vue'
import { useCharacterStore } from '../../stores/characterStore'
import { SKILLS } from '../../../shared/types'

const emit = defineEmits<{
  close: []
}>()

const characterStore = useCharacterStore()
const character = computed(() => characterStore.characterData)
const expPercent = computed(() => {
  if (!character.value) return 0
  return Math.round((character.value.experience / character.value.experienceToNext) * 100)
})

const canAddAttribute = computed(() => (character.value?.attributePoints ?? 0) > 0)

const skillTree = computed(() => ({
  strength: SKILLS.filter(s => s.tree === 'strength'),
  stability: SKILLS.filter(s => s.tree === 'stability'),
  focus: SKILLS.filter(s => s.tree === 'focus')
}))

const isSkillUnlocked = (skillId: string) =>
  character.value?.skills.some(s => s.id === skillId && s.unlocked) ?? false

const isSkillAvailable = (skill: typeof SKILLS[0]) => {
  if (isSkillUnlocked(skill.id)) return false
  if ((character.value?.attributePoints ?? 0) < skill.cost) return false
  if (skill.prerequisite && !isSkillUnlocked(skill.prerequisite)) return false
  return true
}

const getSkillState = (skill: typeof SKILLS[0]): 'unlocked' | 'available' | 'locked' => {
  if (isSkillUnlocked(skill.id)) return 'unlocked'
  if (isSkillAvailable(skill)) return 'available'
  return 'locked'
}

const addAttribute = (attr: 'strength' | 'stability' | 'focus') => {
  characterStore.addAttribute(attr)
}

const unlockSkill = (skillId: string) => {
  characterStore.unlockSkill(skillId)
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 w-[700px] max-h-[90vh] overflow-y-auto shadow-2xl">
      <div class="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <h2 class="text-xl font-bold text-white">Character</h2>
        <button
          @click="emit('close')"
          class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div class="p-6 space-y-6">
        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="flex items-center gap-4 mb-3">
            <div class="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-3xl">
              🏹
            </div>
            <div class="flex-1">
              <div class="text-xl font-bold text-white">{{ character?.username ?? 'Guest' }}</div>
              <div class="flex items-center gap-2 mt-1">
                <span class="text-sm text-yellow-400 font-bold">Lv.{{ character?.level ?? 1 }}</span>
                <div class="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full" :style="{ width: expPercent + '%' }" />
                </div>
                <span class="text-xs text-gray-400">{{ expPercent }}%</span>
              </div>
            </div>
            <div v-if="canAddAttribute" class="text-yellow-400 text-sm font-bold">
              +{{ character?.attributePoints }} pts
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="text-sm font-bold text-yellow-400 mb-3">Attributes</div>
          <div class="space-y-3">
            <div class="flex items-center gap-3" v-for="attr in (['strength', 'stability', 'focus'] as const)" :key="attr">
              <span class="w-20 text-sm">
                {{ attr === 'strength' ? '💪 STR' : attr === 'stability' ? '🎯 STA' : '🧘 FOC' }}
              </span>
              <div class="flex-1 h-3 bg-gray-700 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="{
                    'bg-red-500': attr === 'strength',
                    'bg-blue-500': attr === 'stability',
                    'bg-green-500': attr === 'focus'
                  }"
                  :style="{ width: ((character?.attributes[attr] ?? 10) / 100 * 100) + '%' }"
                />
              </div>
              <span class="text-sm w-8 text-right font-mono">{{ character?.attributes[attr] ?? 10 }}</span>
              <button
                v-if="canAddAttribute"
                @click="addAttribute(attr)"
                class="w-6 h-6 rounded bg-yellow-500/30 hover:bg-yellow-500/50 text-yellow-400 text-sm flex items-center justify-center cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="text-sm font-bold text-yellow-400 mb-3">Skill Tree</div>
          <div class="grid grid-cols-3 gap-3">
            <div v-for="(skills, tree) in skillTree" :key="tree" class="space-y-2">
              <div class="text-center text-sm font-bold" :class="{
                'text-red-400': tree === 'strength',
                'text-blue-400': tree === 'stability',
                'text-green-400': tree === 'focus'
              }">
                {{ tree === 'strength' ? '💪' : tree === 'stability' ? '🎯' : '🧘' }}
                {{ tree.charAt(0).toUpperCase() + tree.slice(1) }}
              </div>
              <div
                v-for="skill in skills"
                :key="skill.id"
                class="rounded-lg p-2 text-center transition-all cursor-pointer"
                :class="{
                  'bg-yellow-500/20 border border-yellow-500/50': getSkillState(skill) === 'available',
                  'bg-green-500/20 border border-green-500/50': getSkillState(skill) === 'unlocked',
                  'bg-white/5 border border-white/10 opacity-50': getSkillState(skill) === 'locked'
                }"
                @click="getSkillState(skill) === 'available' && unlockSkill(skill.id)"
              >
                <div class="text-xs font-bold" :class="{
                  'text-green-400': getSkillState(skill) === 'unlocked',
                  'text-yellow-400': getSkillState(skill) === 'available',
                  'text-gray-500': getSkillState(skill) === 'locked'
                }">
                  {{ skill.name }}
                </div>
                <div class="text-xs text-gray-400 mt-0.5">{{ skill.description }}</div>
                <div v-if="getSkillState(skill) !== 'unlocked'" class="text-xs mt-1" :class="{
                  'text-yellow-400': getSkillState(skill) === 'available',
                  'text-gray-600': getSkillState(skill) === 'locked'
                }">
                  Cost: {{ skill.cost }} pt{{ skill.cost > 1 ? 's' : '' }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10">
          <div class="text-sm font-bold text-yellow-400 mb-3">Stats</div>
          <div class="grid grid-cols-3 gap-3 text-center">
            <div class="bg-white/5 rounded-lg p-2">
              <div class="text-lg font-bold text-white">{{ character?.stats.totalShots ?? 0 }}</div>
              <div class="text-xs text-gray-400">Total Shots</div>
            </div>
            <div class="bg-white/5 rounded-lg p-2">
              <div class="text-lg font-bold text-white">{{ character?.stats.totalHits ?? 0 }}</div>
              <div class="text-xs text-gray-400">Total Hits</div>
            </div>
            <div class="bg-white/5 rounded-lg p-2">
              <div class="text-lg font-bold text-white">{{ character?.stats.perfectShots ?? 0 }}</div>
              <div class="text-xs text-gray-400">Perfect Shots</div>
            </div>
            <div class="bg-white/5 rounded-lg p-2">
              <div class="text-lg font-bold text-yellow-400">{{ character?.stats.highestScore ?? 0 }}</div>
              <div class="text-xs text-gray-400">Highest Score</div>
            </div>
            <div class="bg-white/5 rounded-lg p-2">
              <div class="text-lg font-bold text-green-400">{{ character?.stats.averageScore.toFixed(1) ?? '0.0' }}</div>
              <div class="text-xs text-gray-400">Average Score</div>
            </div>
            <div class="bg-white/5 rounded-lg p-2">
              <div class="text-lg font-bold text-blue-400">{{ ((character?.stats.winRate ?? 0) * 100).toFixed(0) }}%</div>
              <div class="text-xs text-gray-400">Win Rate</div>
            </div>
          </div>
        </div>

        <div class="bg-black/40 rounded-xl p-4 border border-white/10 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-xl">💰</span>
            <span class="text-sm text-gray-400">Currency</span>
          </div>
          <span class="text-lg font-bold text-yellow-400">{{ character?.currency ?? 0 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
