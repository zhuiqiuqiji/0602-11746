import {
  GRID_SIZE,
  CellType,
  ORE_TYPES,
  HAZARD_TYPES,
  GENERATION_RATES,
  getDepthConfig,
  type OreConfig,
} from '@/constants/gameConfig';

export const useMapGenerator = () => {
  const generateMap = (depth: number = 1): { grid: CellType[][]; startX: number; startY: number } => {
    const grid: CellType[][] = [];
    const depthConfig = getDepthConfig(depth);

    for (let y = 0; y < GRID_SIZE; y++) {
      grid[y] = [];
      for (let x = 0; x < GRID_SIZE; x++) {
        grid[y][x] = CellType.WALL;
      }
    }

    const startX = Math.floor(GRID_SIZE / 2);
    const startY = 0;

    if (depth === 1) {
      grid[startY][startX] = CellType.ENTRANCE;
    } else {
      grid[startY][startX] = CellType.STAIRS_UP;
    }

    generateTunnels(grid, startX, startY + 1);
    ensureConnectivity(grid, startX, startY);
    placeOresAndHazards(grid, startX, startY, depth, depthConfig);
    placeStairsDown(grid, startX, startY, depth);

    return { grid, startX, startY };
  };

  const generateTunnels = (grid: CellType[][], startX: number, startY: number) => {
    const visited = new Set<string>();
    const stack: Array<{ x: number; y: number }> = [];

    const carve = (x: number, y: number) => {
      if (x <= 0 || x >= GRID_SIZE - 1 || y <= 0 || y >= GRID_SIZE - 1) return;
      const key = `${x},${y}`;
      if (visited.has(key)) return;

      visited.add(key);
      grid[y][x] = CellType.PATH;

      const directions = [
        { dx: 0, dy: 1 },
        { dx: 1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: -1, dy: 0 },
      ].sort(() => Math.random() - 0.5);

      for (const dir of directions) {
        const nx = x + dir.dx;
        const ny = y + dir.dy;
        if (Math.random() > 0.25) {
          stack.push({ x: nx, y: ny });
        }
      }
    };

    carve(startX, startY);

    while (stack.length > 0) {
      const { x, y } = stack.pop()!;
      carve(x, y);
    }

    for (let i = 0; i < GRID_SIZE * 3; i++) {
      const rx = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
      const ry = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
      if (grid[ry][rx] === CellType.WALL) {
        let pathNeighbors = 0;
        if (grid[ry - 1]?.[rx] === CellType.PATH) pathNeighbors++;
        if (grid[ry + 1]?.[rx] === CellType.PATH) pathNeighbors++;
        if (grid[ry]?.[rx - 1] === CellType.PATH) pathNeighbors++;
        if (grid[ry]?.[rx + 1] === CellType.PATH) pathNeighbors++;
        if (pathNeighbors >= 2) {
          grid[ry][rx] = CellType.PATH;
        }
      }
    }
  };

  const ensureConnectivity = (grid: CellType[][], startX: number, startY: number) => {
    const visited = new Set<string>();
    const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
    visited.add(`${startX},${startY}`);

    while (queue.length > 0) {
      const { x, y } = queue.shift()!;
      const directions = [
        { dx: 0, dy: 1 },
        { dx: 1, dy: 0 },
        { dx: 0, dy: -1 },
        { dx: -1, dy: 0 },
      ];

      for (const dir of directions) {
        const nx = x + dir.dx;
        const ny = y + dir.dy;
        const key = `${nx},${ny}`;

        if (
          nx >= 0 && nx < GRID_SIZE &&
          ny >= 0 && ny < GRID_SIZE &&
          !visited.has(key) &&
          grid[ny][nx] !== CellType.WALL
        ) {
          visited.add(key);
          queue.push({ x: nx, y: ny });
        }
      }
    }

    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        const key = `${x},${y}`;
        if (grid[y][x] !== CellType.WALL && !visited.has(key)) {
          grid[y][x] = CellType.WALL;
        }
      }
    }
  };

  const placeOresAndHazards = (
    grid: CellType[][],
    startX: number,
    startY: number,
    depth: number,
    depthConfig: { hazardMultiplier: number; valueMultiplier: number }
  ) => {
    const pathCells: Array<{ x: number; y: number; dist: number }> = [];

    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (grid[y][x] === CellType.PATH) {
          const distToStart = Math.abs(x - startX) + Math.abs(y - startY);
          if (distToStart > 2) {
            pathCells.push({ x, y, dist: distToStart });
          }
        }
      }
    }

    const availableOres = ORE_TYPES.filter(ore => ore.minDepth <= depth);
    const availableHazards = HAZARD_TYPES.filter(h => h.minDepth <= depth);

    for (const cell of pathCells) {
      const distFactor = Math.min(cell.dist / 20, 1);
      const rand = Math.random();

      const adjustedOreRate = GENERATION_RATES.oreRate * (1 + distFactor * 0.3);
      const adjustedHazardRate = GENERATION_RATES.hazardRate * depthConfig.hazardMultiplier;

      if (rand < adjustedOreRate) {
        const oreType = selectOreByRarity(availableOres, depth);
        if (oreType) {
          grid[cell.y][cell.x] = oreType;
        }
      } else if (rand < adjustedOreRate + adjustedHazardRate) {
        const hazardType = availableHazards[Math.floor(Math.random() * availableHazards.length)];
        if (hazardType) {
          grid[cell.y][cell.x] = hazardType.type;
        }
      }
    }
  };

  const selectOreByRarity = (ores: OreConfig[], depth: number): CellType | null => {
    if (ores.length === 0) return null;

    const totalRarity = ores.reduce((sum, ore) => sum + ore.rarity, 0);
    let rand = Math.random() * totalRarity;

    for (const ore of ores) {
      rand -= ore.rarity;
      if (rand <= 0) {
        return ore.type;
      }
    }

    return ores[ores.length - 1].type;
  };

  const placeStairsDown = (grid: CellType[][], startX: number, startY: number, depth: number) => {
    if (depth >= 10) return;

    let bestCell: { x: number; y: number } | null = null;
    let maxDist = 0;

    for (let y = GRID_SIZE - 3; y >= 1; y--) {
      for (let x = 1; x < GRID_SIZE - 1; x++) {
        if (grid[y][x] === CellType.PATH) {
          const dist = Math.abs(x - startX) + Math.abs(y - startY);
          if (dist > maxDist) {
            maxDist = dist;
            bestCell = { x, y };
          }
        }
      }
    }

    if (bestCell && maxDist > 5) {
      grid[bestCell.y][bestCell.x] = CellType.STAIRS_DOWN;
    }
  };

  return {
    generateMap,
  };
};
