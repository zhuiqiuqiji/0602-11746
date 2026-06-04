import { defineStore } from 'pinia'
import { reactive, computed } from 'vue'
import type { CharacterData, Skill } from '../../shared/types'
import { SKILLS, BOW_TYPES, SCENE_TYPES, calculateExperienceToNext } from '../../shared/types'

export const useCharacterStore = defineStore('character', () => {
  const character = reactive<CharacterData>({
    userId: '',
    username: '',
    level: 1,
    experience: 0,
    experienceToNext: calculateExperienceToNext(1),
    attributes: {
      strength: 10,
      stability: 10,
      focus: 10
    },
    attributePoints: 0,
    skills: SKILLS.map(s => ({ ...s })),
    unlockedBows: ['recurve'],
    unlockedScenes: ['range'],
    equippedBow: 'recurve',
    stats: {
      totalShots: 0,
      totalHits: 0,
      perfectShots: 0,
      highestScore: 0,
      averageScore: 0,
      winRate: 0,
      gamesPlayed: 0
    },
    currency: 0
  })

  const characterData = computed(() => character)

  const currentLevel = computed(() => character.level)
  const experienceProgress = computed(() =>
    character.experienceToNext > 0 ? character.experience / character.experienceToNext : 0
  )

  const canUnlockBow = (bowId: string) => {
    if (character.unlockedBows.includes(bowId)) return false
    const bow = BOW_TYPES.find(b => b.id === bowId)
    if (!bow) return false
    return character.level >= bow.unlockLevel
  }

  const canUnlockScene = (sceneId: string) => {
    if (character.unlockedScenes.includes(sceneId)) return false
    const scene = SCENE_TYPES.find(s => s.id === sceneId)
    if (!scene) return false
    return character.level >= scene.unlockLevel
  }

  const addExperience = (amount: number) => {
    character.experience += amount
    while (character.experience >= character.experienceToNext) {
      character.experience -= character.experienceToNext
      character.level++
      character.attributePoints += 2
      character.experienceToNext = calculateExperienceToNext(character.level)
    }
  }

  const addAttribute = (attr: keyof CharacterData['attributes'], points: number = 1) => {
    if (character.attributePoints < points) return false
    character.attributes[attr] += points
    character.attributePoints -= points
    return true
  }

  const unlockSkill = (skillId: string) => {
    const skill = character.skills.find(s => s.id === skillId)
    if (!skill || skill.unlocked) return false
    if (skill.prerequisite) {
      const prereq = character.skills.find(s => s.id === skill.prerequisite)
      if (!prereq || !prereq.unlocked) return false
    }
    if (character.attributePoints < skill.cost) return false
    character.attributePoints -= skill.cost
    skill.unlocked = true
    return true
  }

  const equipBow = (bowId: string) => {
    if (!character.unlockedBows.includes(bowId)) return false
    character.equippedBow = bowId
    return true
  }

  const unlockBow = (bowId: string) => {
    if (!character.unlockedBows.includes(bowId)) {
      character.unlockedBows.push(bowId)
    }
  }

  const unlockScene = (sceneId: string) => {
    if (!character.unlockedScenes.includes(sceneId)) {
      character.unlockedScenes.push(sceneId)
    }
  }

  const updateStats = (stats: Partial<CharacterData['stats']>) => {
    Object.assign(character.stats, stats)
  }

  const addCurrency = (amount: number) => {
    character.currency += amount
  }

  const loadFromStorage = () => {
    try {
      const stored = localStorage.getItem('archery-character')
      if (stored) {
        const data = JSON.parse(stored)
        Object.assign(character, data)
        character.skills = data.skills ?? SKILLS.map(s => ({ ...s }))
      }
    } catch {
      // ignore
    }
  }

  const saveToStorage = () => {
    try {
      localStorage.setItem('archery-character', JSON.stringify(character))
    } catch {
      // ignore
    }
  }

  return {
    character,
    characterData,
    currentLevel,
    experienceProgress,
    canUnlockBow,
    canUnlockScene,
    addExperience,
    addAttribute,
    unlockSkill,
    equipBow,
    unlockBow,
    unlockScene,
    updateStats,
    addCurrency,
    loadFromStorage,
    saveToStorage
  }
})
