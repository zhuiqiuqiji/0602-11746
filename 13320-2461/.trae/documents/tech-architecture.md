## 1. 架构设计

```mermaid
flowchart TB
    subgraph 前端
        A["Vue3 App"] --> B["GameCanvas 画布组件"]
        A --> C["StatusBar 状态栏组件"]
        A --> D["ControlPanel 控制面板组件"]
        A --> E["GameOver 游戏结束组件"]
        A --> F["MobileControls 移动端触控组件"]
    end
    subgraph 游戏引擎
        B --> G["useGame 核心游戏逻辑"]
        G --> H["useMaze 迷宫生成"]
        G --> I["usePacman 吃豆人控制"]
        G --> J["useGhost 幽灵AI"]
        G --> K["useCollision 碰撞检测"]
    end
    subgraph 数据层
        G --> L["gameStore (Pinia)"]
        L --> M["分数/生命/关卡/计时器"]
    end
```

## 2. 技术说明
- **前端**：Vue3 + TypeScript + Tailwind CSS + Vite
- **初始化工具**：vite-init (vue-ts 模板)
- **后端**：无（纯前端游戏）
- **状态管理**：Pinia
- **渲染引擎**：HTML5 Canvas 2D
- **数据持久化**：localStorage（最高分记录）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 游戏主页面（包含所有游戏状态） |

## 4. 核心模块设计

### 4.1 迷宫系统 (useMaze)
- 采用预定义二维数组地图（0=路径，1=墙壁，2=普通豆子，3=能量豆，4=幽灵屋）
- 每关地图可不同或动态生成变体
- 迷宫尺寸：21列 × 21行（经典奇数尺寸）

### 4.2 吃豆人系统 (usePacman)
- 基于网格的移动，方向键/WASD控制
- 平滑移动插值动画
- 张嘴/闭嘴动画帧切换
- 移动速度随关卡递增

### 4.3 幽灵AI系统 (useGhost)
- 四个幽灵各有不同追捕策略：
  - 红色(Blinky)：直接追踪吃豆人当前位置
  - 粉色(Pinky)：追踪吃豆人前方4格位置
  - 蓝色(Inky)：基于Blinky位置的对称追踪
  - 橙色(Clyde)：距离远时追踪，距离近时逃跑
- 变蓝状态：随机移动，速度降低
- 被吃后返回幽灵屋复活
- BFS寻路算法

### 4.4 碰撞检测 (useCollision)
- 基于网格坐标的碰撞判定
- 吃豆人与豆子碰撞 → 加分
- 吃豆人与能量豆碰撞 → 加分 + 幽灵变蓝
- 吃豆人与幽灵碰撞 → 判断幽灵状态（变蓝则吃幽灵，否则失命）

### 4.5 关卡系统
- 第1关限时120秒，每关递减10秒（最低60秒）
- 每关幽灵速度递增10%
- 每关能量豆效果持续时间递减1秒（最低4秒）
- 迷宫豆子分布每关略有变化

## 5. 数据模型

### 5.1 游戏状态模型
```typescript
interface GameState {
  score: number
  lives: number
  level: number
  timeLeft: number
  status: 'idle' | 'playing' | 'paused' | 'gameover' | 'levelup'
  highScore: number
}

interface Position {
  x: number
  y: number
}

interface PacmanState {
  position: Position
  direction: Direction
  nextDirection: Direction
  mouthOpen: boolean
  speed: number
}

interface GhostState {
  name: string
  color: string
  position: Position
  direction: Direction
  mode: 'chase' | 'scatter' | 'frightened' | 'eaten'
  speed: number
  frightenedTimer: number
}

type Direction = 'up' | 'down' | 'left' | 'right' | 'none'
type CellType = 0 | 1 | 2 | 3 | 4
```
