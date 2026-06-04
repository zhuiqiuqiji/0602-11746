import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  CellType,
  GameStatus,
  Direction,
  UpgradeType,
  RandomEventType,
  ORE_TYPES,
  HAZARD_TYPES,
  RANDOM_EVENTS,
  DEPTH_CONFIGS,
  HIRE_MINERS,
  getOreConfig,
  getHazardConfig,
  getDepthConfig,
  getUpgradeConfig,
  isOre,
  isHazard,
  MOVE_STAMINA_COST,
  BASE_DIG_COST,
  GRID_SIZE,
  MAX_DEPTH,
  type Inventory,
  type MarketPrice,
  type PlayerStats,
  type OwnedEquipment,
} from '@/constants/gameConfig';

export const useGameStore = defineStore('game', () => {
  const status = ref<GameStatus>(GameStatus.IDLE);
  const currentDepth = ref<number>(1);
  const maxReachedDepth = ref<number>(1);
  const stamina = ref<number>(100);
  const gold = ref<number>(0);
  const sessionEarnings = ref<number>(0);
  const maxSingleEarnings = ref<number>(0);
  const grid = ref<CellType[][]>([]);
  const playerX = ref<number>(0);
  const playerY = ref<number>(0);
  const playerDirection = ref<Direction>(Direction.DOWN);
  const showShake = ref<boolean>(false);
  const floatingScores = ref<Array<{ id: number; x: number; y: number; value: number; color: string }>>([]);
  const leaveConfirm = ref<boolean>(false);
  const depthChanging = ref<boolean>(false);

  const inventory = ref<Inventory>({
    [CellType.COPPER]: 0,
    [CellType.COAL]: 0,
    [CellType.IRON]: 0,
    [CellType.SILVER]: 0,
    [CellType.GOLD]: 0,
    [CellType.RUBY]: 0,
    [CellType.EMERALD]: 0,
    [CellType.DIAMOND]: 0,
  });

  const marketPrices = ref<MarketPrice>({
    [CellType.COPPER]: 10,
    [CellType.COAL]: 5,
    [CellType.IRON]: 15,
    [CellType.SILVER]: 30,
    [CellType.GOLD]: 60,
    [CellType.RUBY]: 120,
    [CellType.EMERALD]: 150,
    [CellType.DIAMOND]: 200,
  });

  const playerStats = ref<PlayerStats>({
    staminaUpgrade: 1,
    pickaxeUpgrade: 1,
    backpackUpgrade: 1,
    luckUpgrade: 1,
  });

  const ownedEquipment = ref<OwnedEquipment>({
    headlamp: false,
    gasMask: false,
    nonSlipBoots: false,
  });

  const hiredMiners = ref<number[]>([]);

  const currentEvent = ref<{
    type: RandomEventType;
    name: string;
    emoji: string;
    description: string;
  } | null>(null);

  const storedMaps = ref<Record<number, CellType[][]>>({});
  const isNewSessionRecord = ref<boolean>(false);

  const maxStamina = computed(() => getUpgradeConfig(UpgradeType.STAMINA, playerStats.value.staminaUpgrade).effect);
  const digCostMultiplier = computed(() => getUpgradeConfig(UpgradeType.PICKAXE, playerStats.value.pickaxeUpgrade).effect);
  const backpackCapacity = computed(() => getUpgradeConfig(UpgradeType.BACKPACK, playerStats.value.backpackUpgrade).effect);
  const luckMultiplier = computed(() => getUpgradeConfig(UpgradeType.LUCK, playerStats.value.luckUpgrade).effect);

  const currentInventoryCount = computed(() => {
    return Object.values(inventory.value).reduce((sum, count) => sum + count, 0);
  });

  const isLowStamina = computed(() => stamina.value <= maxStamina.value * 0.3);
  const isInventoryFull = computed(() => currentInventoryCount.value >= backpackCapacity.value);

  const isNewRecord = computed(() => isNewSessionRecord.value);

  const loadSavedData = () => {
    try {
      const savedStats = localStorage.getItem('mineTreasure_stats');
      const savedGold = localStorage.getItem('mineTreasure_gold');
      const savedMaxDepth = localStorage.getItem('mineTreasure_maxDepth');
      const savedMaxEarnings = localStorage.getItem('mineTreasure_maxEarnings');
      const savedEquipment = localStorage.getItem('mineTreasure_equipment');
      const savedMiners = localStorage.getItem('mineTreasure_miners');

      if (savedStats) playerStats.value = JSON.parse(savedStats);
      if (savedGold) gold.value = parseInt(savedGold, 10);
      if (savedMaxDepth) maxReachedDepth.value = parseInt(savedMaxDepth, 10);
      if (savedMaxEarnings) maxSingleEarnings.value = parseInt(savedMaxEarnings, 10);
      if (savedEquipment) ownedEquipment.value = JSON.parse(savedEquipment);
      if (savedMiners) hiredMiners.value = JSON.parse(savedMiners);
    } catch (e) {
      console.log('No saved data found');
    }
  };

  const saveData = () => {
    localStorage.setItem('mineTreasure_stats', JSON.stringify(playerStats.value));
    localStorage.setItem('mineTreasure_gold', gold.value.toString());
    localStorage.setItem('mineTreasure_maxDepth', maxReachedDepth.value.toString());
    localStorage.setItem('mineTreasure_maxEarnings', maxSingleEarnings.value.toString());
    localStorage.setItem('mineTreasure_equipment', JSON.stringify(ownedEquipment.value));
    localStorage.setItem('mineTreasure_miners', JSON.stringify(hiredMiners.value));
  };

  const updateMarketPrices = () => {
    ORE_TYPES.forEach(ore => {
      const basePrice = ore.baseValue;
      const fluctuation = 0.7 + Math.random() * 0.6;
      marketPrices.value[ore.type as keyof MarketPrice] = Math.floor(basePrice * fluctuation);
    });
  };

  const getDigCost = computed(() => Math.floor(BASE_DIG_COST * digCostMultiplier.value));

  const initGame = (newGrid: CellType[][], startX: number, startY: number) => {
    if (Object.keys(storedMaps.value).length === 0) {
      loadSavedData();
    }

    isNewSessionRecord.value = false;
    grid.value = newGrid;
    storedMaps.value[currentDepth.value] = newGrid;
    playerX.value = startX;
    playerY.value = startY;
    stamina.value = maxStamina.value;
    playerDirection.value = Direction.DOWN;
    status.value = GameStatus.PLAYING;
    sessionEarnings.value = 0;
    leaveConfirm.value = false;
    depthChanging.value = false;
    floatingScores.value = [];
    currentEvent.value = null;

    inventory.value = {
      [CellType.COPPER]: 0,
      [CellType.COAL]: 0,
      [CellType.IRON]: 0,
      [CellType.SILVER]: 0,
      [CellType.GOLD]: 0,
      [CellType.RUBY]: 0,
      [CellType.EMERALD]: 0,
      [CellType.DIAMOND]: 0,
    };

    updateMarketPrices();
  };

  const endGame = () => {
    status.value = GameStatus.ENDED;

    isNewSessionRecord.value = sessionEarnings.value > 0 && sessionEarnings.value > maxSingleEarnings.value;
    if (isNewSessionRecord.value) {
      maxSingleEarnings.value = sessionEarnings.value;
    }

    saveData();
  };

  const setGrid = (newGrid: CellType[][]) => {
    grid.value = newGrid;
  };

  const setCell = (x: number, y: number, type: CellType) => {
    if (grid.value[y] && grid.value[y][x] !== undefined) {
      grid.value[y][x] = type;
    }
  };

  const checkRandomEvent = () => {
    if (Math.random() > 0.03) return;

    const availableEvents = RANDOM_EVENTS.filter(e => e.minDepth <= currentDepth.value);
    if (availableEvents.length === 0) return;

    const event = availableEvents[Math.floor(Math.random() * availableEvents.length)];
    if (Math.random() < event.probability) {
      triggerEvent(event.type, event.name, event.emoji, event.description);
    }
  };

  const triggerEvent = (type: RandomEventType, name: string, emoji: string, description: string) => {
    currentEvent.value = { type, name, emoji, description };

    switch (type) {
      case RandomEventType.FLOOD:
        stamina.value = Math.max(0, stamina.value - 25);
        triggerShake();
        break;
      case RandomEventType.TREASURE:
        const bonus = 50 + currentDepth.value * 20;
        gold.value += bonus;
        addFloatingScore(playerX.value, playerY.value, bonus, '#FFD700');
        break;
      case RandomEventType.EARTHQUAKE:
        triggerShake();
        for (let i = 0; i < 5; i++) {
          const rx = Math.floor(Math.random() * GRID_SIZE);
          const ry = Math.floor(Math.random() * GRID_SIZE);
          if (grid.value[ry]?.[rx] === CellType.PATH) {
            grid.value[ry][rx] = CellType.WALL;
          }
        }
        break;
      case RandomEventType.VEIN_DISCOVERY:
        const directions = [
          { dx: -1, dy: 0 }, { dx: 1, dy: 0 },
          { dx: 0, dy: -1 }, { dx: 0, dy: 1 },
          { dx: -1, dy: -1 }, { dx: 1, dy: -1 },
          { dx: -1, dy: 1 }, { dx: 1, dy: 1 },
        ];
        const availableOres = ORE_TYPES.filter(ore => ore.minDepth <= currentDepth.value);
        directions.forEach(({ dx, dy }) => {
          const nx = playerX.value + dx;
          const ny = playerY.value + dy;
          if (grid.value[ny]?.[nx] === CellType.PATH) {
            const ore = availableOres[Math.floor(Math.random() * availableOres.length)];
            if (ore) {
              grid.value[ny][nx] = ore.type;
              addFloatingScore(nx, ny, 0, ore.color);
            }
          }
        });
        break;
    }

    setTimeout(() => {
      currentEvent.value = null;
    }, 3000);
  };

  const movePlayer = (dx: number, dy: number, direction: Direction): boolean => {
    if (status.value !== GameStatus.PLAYING) return false;
    if (leaveConfirm.value || depthChanging.value) return false;

    const newX = playerX.value + dx;
    const newY = playerY.value + dy;

    playerDirection.value = direction;

    if (newX < 0 || newX >= GRID_SIZE || newY < 0 || newY >= GRID_SIZE) {
      return false;
    }

    const targetCell = grid.value[newY][newX];

    if (targetCell === CellType.WALL) {
      return false;
    }

    playerX.value = newX;
    playerY.value = newY;

    handleCellInteraction(newX, newY, targetCell);
    checkRandomEvent();

    return true;
  };

  const handleCellInteraction = (x: number, y: number, cellType: CellType) => {
    if (cellType === CellType.ENTRANCE) {
      leaveConfirm.value = true;
      return;
    }

    if (cellType === CellType.STAIRS_DOWN) {
      if (currentDepth.value < MAX_DEPTH) {
        goDeeper();
      }
      return;
    }

    if (cellType === CellType.STAIRS_UP) {
      if (currentDepth.value > 1) {
        goUp();
      }
      return;
    }

    if (isOre(cellType)) {
      const oreConfig = getOreConfig(cellType);
      if (oreConfig && !isInventoryFull.value) {
        inventory.value[cellType as keyof Inventory]++;
        stamina.value = Math.max(0, stamina.value - getDigCost.value);
        const depthConfig = getDepthConfig(currentDepth.value);
        const value = Math.floor(oreConfig.baseValue * depthConfig.valueMultiplier * luckMultiplier.value);
        addFloatingScore(x, y, value, oreConfig.color);
        setCell(x, y, CellType.PATH);
      }
    } else if (isHazard(cellType)) {
      const hazardConfig = getHazardConfig(cellType);
      if (hazardConfig) {
        let damage = hazardConfig.staminaDamage;
        const depthConfig = getDepthConfig(currentDepth.value);
        damage = Math.floor(damage * depthConfig.hazardMultiplier);

        if (cellType === CellType.POISON && ownedEquipment.value.gasMask) {
          damage = Math.floor(damage * 0.5);
        }
        if (cellType === CellType.CAVE_IN && ownedEquipment.value.nonSlipBoots) {
          damage = Math.floor(damage * 0.7);
        }

        stamina.value = Math.max(0, stamina.value - damage);
        triggerShake();
        setCell(x, y, CellType.PATH);
      }
    } else {
      stamina.value = Math.max(0, stamina.value - MOVE_STAMINA_COST);
    }

    if (stamina.value <= 0) {
      endGame();
    }
  };

  const goDeeper = () => {
    depthChanging.value = true;
    storedMaps.value[currentDepth.value] = JSON.parse(JSON.stringify(grid.value));
    currentDepth.value++;

    if (currentDepth.value > maxReachedDepth.value) {
      maxReachedDepth.value = currentDepth.value;
    }

    setTimeout(() => {
      depthChanging.value = false;
    }, 500);
  };

  const goUp = () => {
    depthChanging.value = true;
    storedMaps.value[currentDepth.value] = JSON.parse(JSON.stringify(grid.value));
    currentDepth.value--;
    setTimeout(() => {
      depthChanging.value = false;
    }, 500);
  };

  const setDepthMap = (newGrid: CellType[][], startX: number, startY: number) => {
    grid.value = newGrid;
    storedMaps.value[currentDepth.value] = newGrid;
    playerX.value = startX;
    playerY.value = startY;
  };

  const findStairsPosition = (targetCell: CellType): { x: number; y: number } | null => {
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (grid.value[y]?.[x] === targetCell) {
          return { x, y };
        }
      }
    }
    return null;
  };

  const addFloatingScore = (x: number, y: number, value: number, color: string) => {
    const id = Date.now() + Math.random();
    floatingScores.value.push({ id, x, y, value, color });
    setTimeout(() => {
      floatingScores.value = floatingScores.value.filter(f => f.id !== id);
    }, 1000);
  };

  const triggerShake = () => {
    showShake.value = true;
    setTimeout(() => {
      showShake.value = false;
    }, 300);
  };

  const confirmLeave = (leave: boolean) => {
    if (leave) {
      endGame();
    }
    leaveConfirm.value = false;
  };

  const sellOre = (oreType: CellType) => {
    const count = inventory.value[oreType as keyof Inventory];
    if (count <= 0) return;

    const price = marketPrices.value[oreType as keyof MarketPrice];
    const earnings = price * count;
    gold.value += earnings;
    sessionEarnings.value += earnings;
    inventory.value[oreType as keyof Inventory] = 0;
  };

  const sellAllOres = () => {
    ORE_TYPES.forEach(ore => {
      const count = inventory.value[ore.type as keyof Inventory];
      if (count > 0) {
        const price = marketPrices.value[ore.type as keyof MarketPrice];
        const earnings = price * count;
        gold.value += earnings;
        sessionEarnings.value += earnings;
        inventory.value[ore.type as keyof Inventory] = 0;
      }
    });
  };

  const purchaseUpgrade = (type: UpgradeType) => {
    const currentLevel = playerStats.value[`${type}Upgrade` as keyof PlayerStats];
    if (currentLevel >= 5) return false;

    const nextConfig = getUpgradeConfig(type, currentLevel + 1);
    if (gold.value < nextConfig.cost) return false;

    gold.value -= nextConfig.cost;
    (playerStats.value as Record<string, number>)[`${type}Upgrade`] = currentLevel + 1;

    if (type === UpgradeType.STAMINA) {
      stamina.value = maxStamina.value;
    }

    saveData();
    return true;
  };

  const purchaseEquipment = (equipmentId: number) => {
    const costs: Record<number, number> = { 1: 200, 2: 500, 3: 300 };
    const equipmentKeys: Record<number, keyof OwnedEquipment> = {
      1: 'headlamp',
      2: 'gasMask',
      3: 'nonSlipBoots',
    };

    const cost = costs[equipmentId];
    const key = equipmentKeys[equipmentId];

    if (!cost || !key || ownedEquipment.value[key]) return false;
    if (gold.value < cost) return false;

    gold.value -= cost;
    ownedEquipment.value[key] = true;
    saveData();
    return true;
  };

  const hireMiner = (minerId: number) => {
    const miner = HIRE_MINERS.find(m => m.id === minerId);
    if (!miner || hiredMiners.value.includes(minerId)) return false;
    if (gold.value < miner.cost) return false;

    gold.value -= miner.cost;
    hiredMiners.value.push(minerId);
    saveData();
    return true;
  };

  const restoreStamina = () => {
    const cost = 150;
    if (gold.value < cost) return false;
    if (stamina.value >= maxStamina.value) return false;
    gold.value -= cost;
    stamina.value = Math.min(stamina.value + 30, maxStamina.value);
    saveData();
    return true;
  };

  const openMarket = () => {
    status.value = GameStatus.MARKET;
  };

  const closeMarket = () => {
    status.value = GameStatus.PLAYING;
  };

  const openUpgrade = () => {
    status.value = GameStatus.UPGRADE;
  };

  const closeUpgrade = () => {
    status.value = GameStatus.PLAYING;
  };

  const openManagement = () => {
    status.value = GameStatus.MANAGEMENT;
  };

  const closeManagement = () => {
    status.value = GameStatus.PLAYING;
  };

  const collectedOresList = computed(() => {
    return ORE_TYPES.map(ore => ({
      ...ore,
      count: inventory.value[ore.type as keyof Inventory],
      price: marketPrices.value[ore.type as keyof MarketPrice],
    }));
  });

  return {
    status,
    currentDepth,
    maxReachedDepth,
    stamina,
    gold,
    sessionEarnings,
    maxSingleEarnings,
    grid,
    playerX,
    playerY,
    playerDirection,
    collected: inventory,
    inventory,
    marketPrices,
    playerStats,
    ownedEquipment,
    hiredMiners,
    showShake,
    floatingScores,
    leaveConfirm,
    currentEvent,
    storedMaps,
    depthChanging,
    maxStamina,
    digCostMultiplier,
    backpackCapacity,
    luckMultiplier,
    currentInventoryCount,
    isLowStamina,
    isInventoryFull,
    isNewRecord,
    getDigCost,
    initGame,
    endGame,
    setGrid,
    setCell,
    movePlayer,
    confirmLeave,
    sellOre,
    sellAllOres,
    purchaseUpgrade,
    purchaseEquipment,
    hireMiner,
    restoreStamina,
    openMarket,
    closeMarket,
    openUpgrade,
    closeUpgrade,
    openManagement,
    closeManagement,
    collectedOresList,
    goDeeper,
    goUp,
    setDepthMap,
    findStairsPosition,
    loadSavedData,
    updateMarketPrices,
  };
});
