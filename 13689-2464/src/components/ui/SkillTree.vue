<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCharacterStore } from '../../stores/characterStore'
import { SKILLS } from '../../../shared/types'

const emit = defineEmits<{
  close: []
}>()

const characterStore = useCharacterStore()
const character = computed(() => characterStore.characterData)

const confirmSkillId = ref<string | null>(null)

const treeColumns = computed(() => [
  {
    key: 'strength' as const,
    label: '💪 力量',
    color: 'red',
    skills: SKILLS.filter(s => s.tree === 'strength')
  },
  {
    key: 'stability' as const,
    label: '🎯 稳定度',
    color: 'blue',
    skills: SKILLS.filter(s => s.tree === 'stability')
  },
  {
    key: 'focus' as const,
    label: '🧘 专注度',
    color: 'green',
    skills: SKILLS.filter(s => s.tree === 'focus')
  }
])

const isUnlocked = (skillId: string) =>
  character.value?.skills.some(s => s.id === skillId && s.unlocked) ?? false

const getState = (skill: typeof SKILLS[0]): 'unlocked' | 'available' | 'locked' => {
  if (isUnlocked(skill.id)) return 'unlocked'
  if ((character.value?.attributePoints ?? 0) < skill.cost) return 'locked'
  if (skill.prerequisite && !isUnlocked(skill.prerequisite)) return 'locked'
  return 'available'
}

const handleSkillClick = (skill: typeof SKILLS[0]) => {
  if (getState(skill) !== 'available') return
  confirmSkillId.value = skill.id
}

const confirmUnlock = (skillId: string) => {
  characterStore.unlockSkill(skillId)
  confirmSkillId.value = null
}

const cancelConfirm = () => {
  confirmSkillId.value = null
}

const getSkillById = (id: string) => SKILLS.find(s => s.id === id)
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-gray-900/95 backdrop-blur-xl rounded-2xl border border-white/10 w-[800px] max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">
      <div class="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <h2 class="text-xl font-bold text-white">Skill Tree</h2>
        <div class="flex items-center gap-3">
          <span class="text-sm text-yellow-400 font-bold">
            Points: {{ character?.attributePoints ?? 0 }}
          </span>
          <button
            @click="emit('close')"
            class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto p-6">
        <div class="grid grid-cols-3 gap-6">
          <div v-for="column in treeColumns" :key="column.key" class="flex flex-col items-center">
            <div class="text-lg font-bold mb-4" :class="{
              'text-red-400': column.color === 'red',
              'text-blue-400': column.color === 'blue',
              'text-green-400': column.color === 'green'
            }">
              {{ column.label }}
            </div>

            <div class="w-full space-y-3">
              <template v-for="(skill, idx) in column.skills" :key="skill.id">
                <div
                  class="relative rounded-xl p-4 border transition-all"
                  :class="{
                    'bg-green-500/15 border-green-500/50 shadow-lg shadow-green-500/10': getState(skill) === 'unlocked',
                    'bg-yellow-500/15 border-yellow-500/50 shadow-lg shadow-yellow-500/10 animate-pulse': getState(skill) === 'available',
                    'bg-white/5 border-white/10 opacity-40': getState(skill) === 'locked'
                  }"
                >
                  <div
                    class="font-bold text-sm mb-1"
                    :class="{
                      'text-green-400': getState(skill) === 'unlocked',
                      'text-yellow-300': getState(skill) === 'available',
                      'text-gray-500': getState(skill) === 'locked'
                    }"
                  >
                    <span v-if="getState(skill) === 'unlocked'" class="mr-1">✓</span>
                    <span v-else-if="getState(skill) === 'locked'" class="mr-1">🔒</span>
                    {{ skill.name }}
                  </div>
                  <div class="text-xs text-gray-400 mb-2">{{ skill.description }}</div>
                  <div class="text-xs" :class="{
                    'text-green-400': getState(skill) === 'unlocked',
                    'text-yellow-400': getState(skill) === 'available',
                    'text-gray-600': getState(skill) === 'locked'
                  }">
                    <template v-if="getState(skill) === 'unlocked'">Unlocked</template>
                    <template v-else>Cost: {{ skill.cost }} pt{{ skill.cost > 1 ? 's' : '' }}</template>
                  </div>

                  <button
                    v-if="getState(skill) === 'available'"
                    @click="handleSkillClick(skill)"
                    class="absolute top-2 right-2 w-6 h-6 rounded-full bg-yellow-500/30 hover:bg-yellow-500/50 text-yellow-400 text-xs flex items-center justify-center cursor-pointer transition-all"
                  >
                    +
                  </button>
                </div>

                <div v-if="idx < column.skills.length - 1" class="flex justify-center">
                  <div class="w-0.5 h-4" :class="{
                    'bg-green-500/40': isUnlocked(skill.id),
                    'bg-white/10': !isUnlocked(skill.id)
                  }" />
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>

      <Teleport to="body">
        <div
          v-if="confirmSkillId"
          class="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm"
        >
          <div class="bg-gray-800 rounded-2xl p-6 border border-white/10 w-80 text-center shadow-2xl">
            <div class="text-lg font-bold text-white mb-2">Unlock Skill?</div>
            <div class="text-sm text-gray-300 mb-1">{{ getSkillById(confirmSkillId)?.name }}</div>
            <div class="text-xs text-gray-400 mb-4">{{ getSkillById(confirmSkillId)?.description }}</div>
            <div class="text-sm text-yellow-400 mb-4">
              Costs {{ getSkillById(confirmSkillId)?.cost }} attribute point{{ (getSkillById(confirmSkillId)?.cost ?? 0) > 1 ? 's' : '' }}
            </div>
            <div class="flex gap-3">
              <button
                @click="cancelConfirm"
                class="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                @click="confirmUnlock(confirmSkillId!)"
                class="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-2 rounded-lg cursor-pointer transition-all"
              >
                Unlock
              </button>
            </div>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>
