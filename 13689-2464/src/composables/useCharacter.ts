import type { BowType, GameMode, Skill, CharacterData } from '../../shared/types'
import { BOW_TYPES, SKILLS, GAME_MODE_CONFIGS, calculateExperienceToNext } from '../../shared/types'
import { useCharacterStore } from '../stores/characterStore'

const BASE_ATTRIBUTE = 10

export function useCharacter() {
  const characterStore = useCharacterStore()

  const getAttributeEffect = (attr: keyof CharacterData['attributes']): number => {
    const character = characterStore.character
    if (!character) return 0
    const value = character.attributes[attr]
    const diff = value - BASE_ATTRIBUTE

    switch (attr) {
      case 'strength':
        return diff * 0.005
      case 'stability':
        return diff * 0.01
      case 'focus':
        return diff * 0.01
      default:
        return 0
    }
  }

  const getEffectiveBowStats = (): BowType | null => {
    const character = characterStore.character
    if (!character) return null

    const bow = BOW_TYPES.find(b => b.id === character.equippedBow)
    if (!bow) return null

    const strengthBonus = getAttributeEffect('strength')
    const stabilityBonus = getAttributeEffect('stability')
    const focusBonus = getAttributeEffect('focus')

    return {
      ...bow,
      baseDamage: Math.round(bow.baseDamage * (1 + strengthBonus)),
      stability: Math.round(bow.stability * (1 + stabilityBonus)),
      accuracy: Math.round(bow.accuracy * (1 + stabilityBonus)),
      windResistance: Math.round(bow.windResistance * (1 + focusBonus))
    }
  }

  const gainModeExperience = (mode: GameMode, score: number) => {
    const character = characterStore.character
    if (!character) return

    const modeConfig = GAME_MODE_CONFIGS[mode]
    if (!modeConfig) return

    const baseExperience = Math.floor(score * 10)
    const experience = Math.floor(baseExperience * modeConfig.experienceMultiplier)

    characterStore.addExperience(experience)
  }

  const canUnlockSkill = (skillId: string): boolean => {
    const character = characterStore.character
    if (!character) return false

    const skill = SKILLS.find(s => s.id === skillId)
    if (!skill) return false

    if (skill.unlocked) return false

    if (character.attributePoints < skill.cost) return false

    if (skill.prerequisite) {
      const prereq = character.skills.find(s => s.id === skill.prerequisite)
      if (!prereq || !prereq.unlocked) return false
    }

    const tierLevelRequirement = skill.tier * 5
    if (character.level < tierLevelRequirement) return false

    const treeAttribute = skill.tree as keyof CharacterData['attributes']
    const attrValue = character.attributes[treeAttribute]
    if (attrValue < BASE_ATTRIBUTE + skill.tier * 2) return false

    return true
  }

  return {
    getAttributeEffect,
    getEffectiveBowStats,
    gainModeExperience,
    canUnlockSkill
  }
}
