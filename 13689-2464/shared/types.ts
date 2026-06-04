export interface BowType {
  id: string
  name: string
  type: 'recurve' | 'compound' | 'traditional'
  description: string
  baseDamage: number
  stability: number
  accuracy: number
  drawSpeed: number
  unlockLevel: number
  sightType: 'crosshair' | 'reddot' | 'none'
  recoilModifier: number
  windResistance: number
  icon: string
}

export interface SceneType {
  id: string
  name: string
  description: string
  environment: 'range' | 'forest' | 'mountain' | 'battlefield'
  baseDistance: number
  windModifier: number
  lighting: 'day' | 'sunset' | 'night'
  unlockLevel: number
}

export type WeatherType = 'sunny' | 'cloudy' | 'rain' | 'fog' | 'night'

export interface WeatherState {
  type: WeatherType
  windDirection: number
  windStrength: number
  visibility: number
  timeOfDay: number
  particlesEnabled: boolean
  intensity: number
}

export interface Skill {
  id: string
  name: string
  description: string
  tree: 'strength' | 'stability' | 'focus'
  tier: number
  cost: number
  unlocked: boolean
  prerequisite: string | null
}

export interface CharacterData {
  userId: string
  username: string
  level: number
  experience: number
  experienceToNext: number
  attributes: {
    strength: number
    stability: number
    focus: number
  }
  attributePoints: number
  skills: Skill[]
  unlockedBows: string[]
  unlockedScenes: string[]
  equippedBow: string
  stats: {
    totalShots: number
    totalHits: number
    perfectShots: number
    highestScore: number
    averageScore: number
    winRate: number
    gamesPlayed: number
  }
  currency: number
}

export interface Player {
  id: string
  name: string
  avatar: string
  level: number
  score: number
  currentArrow: number
  isReady: boolean
  isTurn: boolean
}

export type GameMode = 'olympic' | 'moving' | 'animal' | 'tournament'
export type RoomType = '1v1' | '2v2' | 'ffa'

export interface GameRoom {
  id: string
  name: string
  type: RoomType
  mode: GameMode
  maxPlayers: number
  players: Player[]
  status: 'waiting' | 'playing' | 'finished'
  currentRound: number
  hostId: string
  createdAt: Date
}

export interface MatchResult {
  roomId: string
  rankings: {
    playerId: string
    score: number
    rank: number
  }[]
  rewards: {
    experience: number
    currency: number
  }
}

export interface VRControllerState {
  hand: 'left' | 'right'
  position: { x: number; y: number; z: number }
  rotation: { x: number; y: number; z: number; w: number }
  trigger: number
  grip: boolean
  thumbstick: { x: number; y: number }
}

export interface VRInteractionState {
  isBowHeld: boolean
  isStringDrawn: boolean
  drawDistance: number
  drawStrength: number
  aimDirection: { x: number; y: number; z: number }
}

export interface AnimalTarget {
  id: string
  name: string
  type: 'deer' | 'bear' | 'boar' | 'rabbit'
  position: { x: number; y: number; z: number }
  rotation: number
  hitZones: {
    name: string
    center: { x: number; y: number }
    radius: number
    score: number
  }[]
}

export interface MovingTargetState {
  x: number
  y: number
  speed: number
  direction: number
  rangeMin: number
  rangeMax: number
}

export const BOW_TYPES: BowType[] = [
  {
    id: 'recurve',
    name: '反曲弓',
    type: 'recurve',
    description: '标准奥林匹克用弓，平衡稳定，适合新手入门',
    baseDamage: 100,
    stability: 75,
    accuracy: 80,
    drawSpeed: 100,
    unlockLevel: 1,
    sightType: 'crosshair',
    recoilModifier: 1.0,
    windResistance: 0.8,
    icon: '🏹'
  },
  {
    id: 'compound',
    name: '复合弓',
    type: 'compound',
    description: '高科技滑轮弓，省力精准，但容错率低',
    baseDamage: 120,
    stability: 90,
    accuracy: 95,
    drawSpeed: 130,
    unlockLevel: 5,
    sightType: 'reddot',
    recoilModifier: 0.7,
    windResistance: 0.6,
    icon: '🎯'
  },
  {
    id: 'traditional',
    name: '传统弓',
    type: 'traditional',
    description: '古老的木制弓，无瞄准器，高容错率，高分加成',
    baseDamage: 90,
    stability: 60,
    accuracy: 65,
    drawSpeed: 90,
    unlockLevel: 10,
    sightType: 'none',
    recoilModifier: 1.3,
    windResistance: 1.0,
    icon: '🏹'
  }
]

export const SCENE_TYPES: SceneType[] = [
  {
    id: 'range',
    name: '奥林匹克射箭场',
    description: '标准70米射箭场，专业竞技场地',
    environment: 'range',
    baseDistance: 70,
    windModifier: 1.0,
    lighting: 'day',
    unlockLevel: 1
  },
  {
    id: 'forest',
    name: '神秘森林',
    description: '茂密森林中的射箭场地，光影斑驳',
    environment: 'forest',
    baseDistance: 50,
    windModifier: 0.7,
    lighting: 'day',
    unlockLevel: 3
  },
  {
    id: 'mountain',
    name: '雪山之巅',
    description: '海拔3000米的山顶平台，风力强劲',
    environment: 'mountain',
    baseDistance: 60,
    windModifier: 1.5,
    lighting: 'day',
    unlockLevel: 7
  },
  {
    id: 'battlefield',
    name: '古战场遗迹',
    description: '黄昏下的古代战场，神秘而庄严',
    environment: 'battlefield',
    baseDistance: 55,
    windModifier: 1.2,
    lighting: 'sunset',
    unlockLevel: 12
  }
]

export const SKILLS: Skill[] = [
  { id: 'strength_1', name: '大力射击', description: '箭矢威力+10%', tree: 'strength', tier: 1, cost: 1, unlocked: false, prerequisite: null },
  { id: 'strength_2', name: '穿透箭', description: '箭矢可穿透物体', tree: 'strength', tier: 2, cost: 2, unlocked: false, prerequisite: 'strength_1' },
  { id: 'strength_3', name: '远射大师', description: '远距离伤害不衰减', tree: 'strength', tier: 3, cost: 3, unlocked: false, prerequisite: 'strength_2' },
  { id: 'stability_1', name: '铁手', description: '瞄准晃动-50%', tree: 'stability', tier: 1, cost: 1, unlocked: false, prerequisite: null },
  { id: 'stability_2', name: '快速瞄准', description: '拉弓速度+30%', tree: 'stability', tier: 2, cost: 2, unlocked: false, prerequisite: 'stability_1' },
  { id: 'stability_3', name: '完美射击', description: '10环范围扩大', tree: 'stability', tier: 3, cost: 3, unlocked: false, prerequisite: 'stability_2' },
  { id: 'focus_1', name: '风之感知', description: '显示精确风力值', tree: 'focus', tier: 1, cost: 1, unlocked: false, prerequisite: null },
  { id: 'focus_2', name: '猎人直觉', description: '高亮显示靶心区域', tree: 'focus', tier: 2, cost: 2, unlocked: false, prerequisite: 'focus_1' },
  { id: 'focus_3', name: '时间减缓', description: '完美射击时时间减缓', tree: 'focus', tier: 3, cost: 3, unlocked: false, prerequisite: 'focus_2' }
]

export const WEATHER_CONFIGS: Record<WeatherType, { visibility: number; windModifier: number; description: string; probability: number }> = {
  sunny: { visibility: 1.0, windModifier: 0.8, description: '晴天', probability: 0.4 },
  cloudy: { visibility: 0.9, windModifier: 1.2, description: '多云', probability: 0.25 },
  rain: { visibility: 0.5, windModifier: 1.5, description: '雨天', probability: 0.15 },
  fog: { visibility: 0.3, windModifier: 0.5, description: '雾天', probability: 0.1 },
  night: { visibility: 0.4, windModifier: 1.0, description: '夜间', probability: 0.1 }
}

export const ANIMAL_TARGETS: AnimalTarget[] = [
  {
    id: 'deer',
    name: '鹿',
    type: 'deer',
    position: { x: 0, y: 0, z: -30 },
    rotation: 0,
    hitZones: [
      { name: '心脏', center: { x: 0, y: 0.3 }, radius: 0.15, score: 10 },
      { name: '肺部', center: { x: 0, y: 0.2 }, radius: 0.25, score: 8 },
      { name: '躯干', center: { x: 0, y: 0.1 }, radius: 0.4, score: 5 },
      { name: '外圈', center: { x: 0, y: 0 }, radius: 0.6, score: 3 }
    ]
  },
  {
    id: 'bear',
    name: '熊',
    type: 'bear',
    position: { x: 5, y: 0, z: -25 },
    rotation: 0,
    hitZones: [
      { name: '心脏', center: { x: 0, y: 0.4 }, radius: 0.2, score: 10 },
      { name: '肺部', center: { x: 0, y: 0.3 }, radius: 0.35, score: 8 },
      { name: '躯干', center: { x: 0, y: 0.1 }, radius: 0.5, score: 5 },
      { name: '外圈', center: { x: 0, y: 0 }, radius: 0.7, score: 3 }
    ]
  },
  {
    id: 'boar',
    name: '野猪',
    type: 'boar',
    position: { x: -3, y: 0, z: -20 },
    rotation: 0,
    hitZones: [
      { name: '心脏', center: { x: 0, y: 0.25 }, radius: 0.12, score: 10 },
      { name: '肺部', center: { x: 0, y: 0.15 }, radius: 0.2, score: 8 },
      { name: '躯干', center: { x: 0, y: 0.05 }, radius: 0.35, score: 5 },
      { name: '外圈', center: { x: 0, y: 0 }, radius: 0.5, score: 3 }
    ]
  },
  {
    id: 'rabbit',
    name: '兔子',
    type: 'rabbit',
    position: { x: 2, y: 0, z: -15 },
    rotation: 0,
    hitZones: [
      { name: '心脏', center: { x: 0, y: 0.1 }, radius: 0.08, score: 10 },
      { name: '躯干', center: { x: 0, y: 0.05 }, radius: 0.15, score: 6 },
      { name: '外圈', center: { x: 0, y: 0 }, radius: 0.25, score: 3 }
    ]
  }
]

export const GAME_MODE_CONFIGS: Record<GameMode, { name: string; rounds: number; arrowsPerRound: number; description: string; experienceMultiplier: number }> = {
  olympic: { name: '奥林匹克轮', rounds: 12, arrowsPerRound: 6, description: '标准70米射程，国际箭联规则', experienceMultiplier: 1.0 },
  moving: { name: '移动靶', rounds: 6, arrowsPerRound: 10, description: '靶子左右移动，速度递增', experienceMultiplier: 1.3 },
  animal: { name: '3D动物靶', rounds: 4, arrowsPerRound: 5, description: '按命中部位计分', experienceMultiplier: 1.5 },
  tournament: { name: '世界锦标赛', rounds: 8, arrowsPerRound: 6, description: '64人单败淘汰赛', experienceMultiplier: 2.0 }
}

export const calculateExperienceToNext = (level: number): number => {
  return Math.floor(level * 1000 * Math.pow(1.2, level - 1))
}

export const calculateLevelFromExperience = (experience: number): number => {
  let level = 1
  let cumulative = 0
  while (true) {
    const next = calculateExperienceToNext(level)
    if (experience < cumulative + next) break
    cumulative += next
    level++
  }
  return level
}
