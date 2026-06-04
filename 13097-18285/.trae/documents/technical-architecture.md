## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层 Vue3 + Vite"
        A["App.vue 根组件"]
        B["GameBoard.vue 游戏网格"]
        C["ClueNumbers.vue 提示数字"]
        D["ToolBar.vue 操作工具栏"]
        E["LevelSelector.vue 关卡选择"]
        F["ProgressInfo.vue 进度信息"]
        G["CompletionModal.vue 完成弹窗"]
        H["BottomNav.vue 底部导航"]
        I["SmartAssist.vue 智能辅助栏"]
        J["PuzzleLibrary.vue 关卡库页面"]
        K["PuzzleEditor.vue 关卡编辑器"]
        L["DailyChallenge.vue 每日挑战"]
        M["CommunityPanel.vue 社区面板"]
    end

    subgraph "逻辑层 Composables"
        N["useGame.ts 游戏核心状态"]
        O["usePuzzle.ts 谜题数据与验证"]
        P["useHistory.ts 操作历史与撤销"]
        Q["useSolver.ts 求解器/智能辅助算法"]
        R["useGenerator.ts 随机生成器"]
        S["useEditor.ts 编辑器状态"]
        T["useCommunity.ts 社区关卡管理"]
        U["useDailyChallenge.ts 每日挑战"]
    end

    subgraph "数据层"
        V["puzzles.ts 200+内置关卡"]
        W["colors.ts 彩色数织色板"]
        X["localStorage 本地存储"]
        Y["IndexedDB 大尺寸关卡缓存"]
    end

    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    A --> K
    A --> L
    A --> M

    B --> N
    C --> O
    D --> P
    I --> Q
    L --> U
    K --> S
    M --> T
    J --> T

    N --> O
    N --> P
    N --> Q
    O --> V
    O --> W
    Q --> O
    R --> O
    S --> O
    T --> X
    T --> Y
    U --> V
    U --> R
    N --> X
```

## 2. 技术说明
- **前端框架**：Vue 3 + Composition API + `<script setup>` 语法
- **构建工具**：Vite
- **样式方案**：Tailwind CSS + CSS Variables
- **状态管理**：Composables（按领域拆分 7 个 composables）
- **后端**：无（纯前端应用）
- **数据持久化**：localStorage（存档、设置、排行榜）+ IndexedDB（大尺寸关卡缓存）
- **算法模块**：
  - 数织求解器：行/列约束传播 + 回溯剪枝
  - 随机生成器：基于种子的图案生成 + 可解性验证
  - 智能辅助：基于求解器的确定格推理

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 游戏主页面 |
| /library | 关卡库页面（200+关卡浏览+筛选+搜索） |
| /editor | 关卡编辑器页面 |
| /daily | 每日挑战页面 |
| /community | 社区关卡页面 |

## 4. API 定义
无后端 API，所有数据通过本地 Composables 管理。

**本地数据接口：**
- `usePuzzle`: 谜题加载、验证、提示生成
- `useSolver`: 求解、确定格推理、提示
- `useGenerator`: 随机生成、每日挑战生成
- `useEditor`: 编辑器状态、绘图工具、导入导出
- `useCommunity`: 本地上传、下载、评分、排行榜

## 5. 服务器架构图
不适用（纯前端应用）

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Puzzle ||--o{ PuzzleCell : contains
    Puzzle ||--o{ ColorPalette : uses
    PuzzleCell {
        number row
        number col
        number colorId
    }
    Puzzle {
        string id
        string name
        number rows
        number cols
        string mode "bw|color"
        array rowClues
        array colClues
        array solution
        string category
        string difficulty
        number rating
        string author
        string source "builtin|community|generated"
    }
    ColorPalette {
        number colorId
        string hex
        string name
    }
    GameState {
        string currentPuzzleId
        array grid
        array history
        number timer
        number hintCount
        number autoFillCount
    }
    EditorState {
        number rows
        number cols
        string mode
        array canvas
        string selectedColor
        string tool
    }
    DailyChallenge {
        string date
        string puzzleId
        array leaderboard
        boolean completed
    }
    CommunityPuzzle {
        string id
        string puzzleJson
        number rating
        number downloads
        string createdAt
    }
```

### 6.2 数据定义

**Puzzle 数据结构**：
```typescript
interface ClueItem {
  count: number
  colorId: number  // 0=空白 1+为颜色索引
}

interface Puzzle {
  id: string
  name: string
  rows: number
  cols: number
  mode: 'bw' | 'color'
  rowClues: ClueItem[][]
  colClues: ClueItem[][]
  solution: number[][]  // 0=空白 1+=颜色索引
  category: string
  difficulty: 'easy' | 'medium' | 'hard' | 'expert'
  rating: number
  author: string
  source: 'builtin' | 'community' | 'generated'
  createdAt: number
  colors?: ColorPalette[]  // 彩色模式必填
}

interface ColorPalette {
  id: number
  hex: string
  name: string
}
```

**Cell 状态枚举**：
```typescript
enum CellState {
  Empty = 0,      // 未操作（空白）
  Filled = 1,     // 已填充（彩色模式时存储颜色ID）
  Marked = 2,     // 已标记X
  AutoFilled = 3, // 智能辅助自动填充
  AutoMarked = 4, // 智能辅助自动标记
  Hinted = 5,     // 提示高亮
}
```

**彩色模式网格状态**：
```typescript
// 彩色模式下 grid 值含义：
// 0 = 空
// 正值 = 颜色ID（1~8）
// -1 = 标记X
// -2 = 自动标记
// -3 = 提示高亮
type ColorCellState = number
```

**GameState 扩展**：
```typescript
interface GameState {
  currentPuzzleId: string
  grid: (CellState | ColorCellState)[][]
  history: HistoryAction[]
  timer: number
  steps: number
  undoCount: number
  hintCount: number
  autoFillCount: number
  isCompleted: boolean
  mode: 'fill' | 'mark'
  selectedColorId: number  // 彩色模式使用
}

interface HistoryAction {
  row: number
  col: number
  prevState: CellState | ColorCellState
  newState: CellState | ColorCellState
  source: 'manual' | 'auto' | 'hint'
}
```

**EditorState 编辑器状态**：
```typescript
interface EditorState {
  rows: number
  cols: number
  mode: 'bw' | 'color'
  canvas: number[][]
  selectedColor: number
  selectedTool: 'pen' | 'eraser' | 'fill' | 'picker'
  isDrawing: boolean
  history: EditorAction[]
}

interface EditorAction {
  type: 'draw' | 'fill' | 'clear'
  row: number
  col: number
  prevColor: number
  newColor: number
}
```

**CommunityPuzzle 社区关卡**：
```typescript
interface CommunityPuzzle {
  id: string
  name: string
  author: string
  puzzleJson: string  // 序列化的 Puzzle 对象
  rating: number
  ratingCount: number
  downloads: number
  createdAt: number
  size: string  // "10x10"
}
```

**DailyChallenge 每日挑战**：
```typescript
interface DailyChallenge {
  date: string  // YYYY-MM-DD
  puzzle: Puzzle
  seed: number
  leaderboard: LeaderboardEntry[]
}

interface LeaderboardEntry {
  playerName: string
  time: number
  steps: number
  hintUsed: boolean
  completedAt: number
}
```

**localStorage 存储键**：
- `nonogram_saves`: 各关卡存档数据
- `nonogram_completed`: 已完成关卡ID列表
- `nonogram_settings`: 用户设置（主题、默认模式等）
- `nonogram_daily`: 每日挑战记录
- `nonogram_community`: 本地社区关卡
- `nonogram_ratings`: 用户评分记录

**IndexedDB 存储**（大尺寸关卡缓存）：
- Object Store: `puzzle_cache`
- Key: `puzzle_id`
- Value: 完整 Puzzle 对象（用于 >20×20 尺寸）
