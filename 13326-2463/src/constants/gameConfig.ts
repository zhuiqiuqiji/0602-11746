export const GRID_SIZE = 15;
export const CELL_SIZE = 40;

export const BASE_STAMINA = 100;
export const MOVE_STAMINA_COST = 1;
export const BASE_DIG_COST = 5;

export enum CellType {
  WALL = 0,
  PATH = 1,
  ENTRANCE = 2,
  COPPER = 3,
  SILVER = 4,
  GOLD = 5,
  DIAMOND = 6,
  CAVE_IN = 7,
  POISON = 8,
  COAL = 9,
  IRON = 10,
  RUBY = 11,
  EMERALD = 12,
  STAIRS_DOWN = 13,
  STAIRS_UP = 14,
  WATER = 15,
  VEIN = 16,
}

export enum GameStatus {
  IDLE = 'idle',
  PLAYING = 'playing',
  MARKET = 'market',
  UPGRADE = 'upgrade',
  MANAGEMENT = 'management',
  ENDED = 'ended',
}

export enum Direction {
  UP = 'up',
  DOWN = 'down',
  LEFT = 'left',
  RIGHT = 'right',
}

export enum UpgradeType {
  STAMINA = 'stamina',
  PICKAXE = 'pickaxe',
  BACKPACK = 'backpack',
  LUCK = 'luck',
}

export enum RandomEventType {
  VEIN_DISCOVERY = 'vein_discovery',
  EARTHQUAKE = 'earthquake',
  FLOOD = 'flood',
  TREASURE = 'treasure',
  CAVE_IN_RISK = 'cave_in_risk',
}

export interface OreConfig {
  type: CellType;
  name: string;
  emoji: string;
  baseValue: number;
  color: string;
  minDepth: number;
  rarity: number;
}

export interface HazardConfig {
  type: CellType;
  name: string;
  emoji: string;
  staminaDamage: number;
  minDepth: number;
}

export interface UpgradeLevel {
  level: number;
  name: string;
  cost: number;
  effect: number;
}

export interface RandomEventConfig {
  type: RandomEventType;
  name: string;
  emoji: string;
  description: string;
  probability: number;
  minDepth: number;
}

export interface DepthConfig {
  depth: number;
  name: string;
  hazardMultiplier: number;
  valueMultiplier: number;
}

export interface HireMiner {
  id: number;
  name: string;
  cost: number;
  efficiency: number;
  salary: number;
}

export const ORE_TYPES: OreConfig[] = [
  { type: CellType.COPPER, name: '铜矿', emoji: '🟤', baseValue: 10, color: '#B87333', minDepth: 1, rarity: 0.35 },
  { type: CellType.COAL, name: '煤矿', emoji: '⬛', baseValue: 5, color: '#2D2D2D', minDepth: 1, rarity: 0.25 },
  { type: CellType.IRON, name: '铁矿', emoji: '🔩', baseValue: 15, color: '#A0A0A0', minDepth: 1, rarity: 0.20 },
  { type: CellType.SILVER, name: '银矿', emoji: '⚪', baseValue: 30, color: '#C0C0C0', minDepth: 2, rarity: 0.12 },
  { type: CellType.GOLD, name: '金矿', emoji: '🟡', baseValue: 60, color: '#FFD700', minDepth: 3, rarity: 0.05 },
  { type: CellType.RUBY, name: '红宝石', emoji: '🔴', baseValue: 120, color: '#E74C3C', minDepth: 5, rarity: 0.02 },
  { type: CellType.EMERALD, name: '祖母绿', emoji: '💚', baseValue: 150, color: '#2ECC71', minDepth: 6, rarity: 0.01 },
  { type: CellType.DIAMOND, name: '钻石', emoji: '💎', baseValue: 200, color: '#B9F2FF', minDepth: 7, rarity: 0.005 },
];

export const HAZARD_TYPES: HazardConfig[] = [
  { type: CellType.CAVE_IN, name: '塌方', emoji: '🪨', staminaDamage: 15, minDepth: 1 },
  { type: CellType.POISON, name: '毒气', emoji: '☠️', staminaDamage: 12, minDepth: 2 },
  { type: CellType.WATER, name: '地下水', emoji: '💧', staminaDamage: 20, minDepth: 4 },
];

export const DEPTH_CONFIGS: DepthConfig[] = [
  { depth: 1, name: '浅层矿洞', hazardMultiplier: 0.8, valueMultiplier: 1.0 },
  { depth: 2, name: '中层矿脉', hazardMultiplier: 1.0, valueMultiplier: 1.2 },
  { depth: 3, name: '深层隧道', hazardMultiplier: 1.2, valueMultiplier: 1.5 },
  { depth: 4, name: '黑暗深渊', hazardMultiplier: 1.4, valueMultiplier: 2.0 },
  { depth: 5, name: '熔岩边缘', hazardMultiplier: 1.7, valueMultiplier: 2.5 },
  { depth: 6, name: '水晶洞穴', hazardMultiplier: 2.0, valueMultiplier: 3.0 },
  { depth: 7, name: '远古遗迹', hazardMultiplier: 2.3, valueMultiplier: 4.0 },
  { depth: 8, name: '地心秘境', hazardMultiplier: 2.6, valueMultiplier: 5.0 },
  { depth: 9, name: '虚空裂缝', hazardMultiplier: 3.0, valueMultiplier: 7.0 },
  { depth: 10, name: '传说矿脉', hazardMultiplier: 3.5, valueMultiplier: 10.0 },
];

export const UPGRADE_CONFIGS: Record<UpgradeType, UpgradeLevel[]> = {
  [UpgradeType.STAMINA]: [
    { level: 1, name: '基础体力', cost: 0, effect: 100 },
    { level: 2, name: '强健体魄I', cost: 200, effect: 130 },
    { level: 3, name: '强健体魄II', cost: 500, effect: 160 },
    { level: 4, name: '强健体魄III', cost: 1000, effect: 200 },
    { level: 5, name: '钢筋铁骨', cost: 2000, effect: 250 },
  ],
  [UpgradeType.PICKAXE]: [
    { level: 1, name: '木镐', cost: 0, effect: 1.0 },
    { level: 2, name: '石镐', cost: 150, effect: 0.9 },
    { level: 3, name: '铁镐', cost: 400, effect: 0.8 },
    { level: 4, name: '金镐', cost: 800, effect: 0.7 },
    { level: 5, name: '钻石镐', cost: 1500, effect: 0.6 },
  ],
  [UpgradeType.BACKPACK]: [
    { level: 1, name: '小布袋', cost: 0, effect: 20 },
    { level: 2, name: '皮革背包I', cost: 100, effect: 35 },
    { level: 3, name: '皮革背包II', cost: 300, effect: 50 },
    { level: 4, name: '探险背包', cost: 700, effect: 75 },
    { level: 5, name: '矿工行囊', cost: 1500, effect: 100 },
  ],
  [UpgradeType.LUCK]: [
    { level: 1, name: '普通运气', cost: 0, effect: 1.0 },
    { level: 2, name: '幸运星I', cost: 250, effect: 1.15 },
    { level: 3, name: '幸运星II', cost: 600, effect: 1.3 },
    { level: 4, name: '幸运星III', cost: 1200, effect: 1.5 },
    { level: 5, name: '天佑之人', cost: 2500, effect: 2.0 },
  ],
};

export const RANDOM_EVENTS: RandomEventConfig[] = [
  {
    type: RandomEventType.VEIN_DISCOVERY,
    name: '矿脉发现',
    emoji: '⛏️',
    description: '发现了一条富矿脉！周围矿石价值翻倍！',
    probability: 0.08,
    minDepth: 1,
  },
  {
    type: RandomEventType.EARTHQUAKE,
    name: '地震塌方',
    emoji: '🌋',
    description: '地震来袭！部分通道被堵塞！',
    probability: 0.05,
    minDepth: 3,
  },
  {
    type: RandomEventType.FLOOD,
    name: '地下水涌入',
    emoji: '🌊',
    description: '地下水涌入！损失部分体力！',
    probability: 0.04,
    minDepth: 4,
  },
  {
    type: RandomEventType.TREASURE,
    name: '宝箱发现',
    emoji: '📦',
    description: '发现了一个神秘宝箱！',
    probability: 0.03,
    minDepth: 2,
  },
];

export const HIRE_MINERS: HireMiner[] = [
  { id: 1, name: '新手矿工', cost: 500, efficiency: 0.3, salary: 10 },
  { id: 2, name: '熟练矿工', cost: 1500, efficiency: 0.6, salary: 25 },
  { id: 3, name: '资深矿工', cost: 3500, efficiency: 1.0, salary: 50 },
  { id: 4, name: '大师矿工', cost: 8000, efficiency: 1.5, salary: 100 },
];

export const EQUIPMENT_ITEMS = [
  { id: 1, name: '矿灯', cost: 200, description: '增加视野范围' },
  { id: 2, name: '防毒面具', cost: 500, description: '减少毒气伤害50%' },
  { id: 3, name: '防滑靴', cost: 300, description: '减少塌方伤害30%' },
  { id: 4, name: '生命药水', cost: 150, description: '恢复30点体力' },
];

export const GENERATION_RATES = {
  oreRate: 0.28,
  hazardRate: 0.1,
  stairsRate: 0.03,
};

export const getOreConfig = (type: CellType): OreConfig | undefined => {
  return ORE_TYPES.find(ore => ore.type === type);
};

export const getHazardConfig = (type: CellType): HazardConfig | undefined => {
  return HAZARD_TYPES.find(hazard => hazard.type === type);
};

export const isOre = (type: CellType): boolean => {
  return ORE_TYPES.some(ore => ore.type === type);
};

export const isHazard = (type: CellType): boolean => {
  return HAZARD_TYPES.some(hazard => hazard.type === type);
};

export const getDepthConfig = (depth: number): DepthConfig => {
  const index = Math.min(depth - 1, DEPTH_CONFIGS.length - 1);
  return DEPTH_CONFIGS[index];
};

export const getUpgradeConfig = (type: UpgradeType, level: number): UpgradeLevel => {
  const configs = UPGRADE_CONFIGS[type];
  const index = Math.min(level - 1, configs.length - 1);
  return configs[Math.max(0, index)];
};

export const MAX_DEPTH = DEPTH_CONFIGS.length;

export interface MarketPrice {
  [CellType.COPPER]: number;
  [CellType.COAL]: number;
  [CellType.IRON]: number;
  [CellType.SILVER]: number;
  [CellType.GOLD]: number;
  [CellType.RUBY]: number;
  [CellType.EMERALD]: number;
  [CellType.DIAMOND]: number;
}

export interface Inventory {
  [CellType.COPPER]: number;
  [CellType.COAL]: number;
  [CellType.IRON]: number;
  [CellType.SILVER]: number;
  [CellType.GOLD]: number;
  [CellType.RUBY]: number;
  [CellType.EMERALD]: number;
  [CellType.DIAMOND]: number;
}

export interface PlayerStats {
  staminaUpgrade: number;
  pickaxeUpgrade: number;
  backpackUpgrade: number;
  luckUpgrade: number;
}

export interface OwnedEquipment {
  headlamp: boolean;
  gasMask: boolean;
  nonSlipBoots: boolean;
}
