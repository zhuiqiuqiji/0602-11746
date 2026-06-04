## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        A["Vue3 App"] --> B["GameCanvas 组件"]
        B --> C["GameEngine 游戏引擎"]
        C --> D["Fighter 角色系统"]
        C --> E["InputManager 输入系统"]
        C --> F["CollisionManager 碰撞系统"]
        C --> G["Renderer 渲染器"]
        B --> H["HUDOverlay 组件"]
    end

    subgraph "游戏循环"
        I["requestAnimationFrame"] --> J["Input 处理"]
        J --> K["状态更新"]
        K --> L["碰撞检测"]
        L --> M["渲染绘制"]
        M --> I
    end
```

## 2. 技术说明

- **前端**：Vue3 + TypeScript + Tailwind CSS + Vite
- **初始化工具**：vite-init (vue-ts 模板)
- **后端**：无（纯前端游戏）
- **数据库**：无
- **渲染方式**：HTML5 Canvas 2D（游戏场景） + Vue3 组件（HUD覆盖层）
- **状态管理**：Vue3 响应式 + 游戏引擎内部状态

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主对战场景页面 |

## 4. 项目目录结构

```
src/
├── components/
│   ├── GameCanvas.vue          # Canvas游戏画布组件
│   ├── HUDOverlay.vue          # HUD覆盖层（血条/能量/计时）
│   └── StartScreen.vue         # 开始/结算画面
├── game/
│   ├── engine.ts               # 游戏主引擎（游戏循环、帧更新）
│   ├── fighter.ts              # 角色类（状态机、属性、动作）
│   ├── input.ts                # 输入管理器（键盘监听、组合键检测）
│   ├── collision.ts            # 碰撞检测系统
│   ├── renderer.ts             # Canvas渲染器（场景/角色/特效）
│   ├── moves.ts                # 出招表定义（招式数据、指令序列）
│   ├── effects.ts              # 特效系统（打击火花、能量特效）
│   └── constants.ts            # 游戏常量（重力、速度、伤害值等）
├── composables/
│   └── useGame.ts              # 游戏生命周期 composable
├── App.vue                     # 根组件
└── main.ts                     # 入口
```

## 5. 核心类设计

### 5.1 Fighter 角色类

```typescript
// 角色状态枚举
enum FighterState {
  IDLE, WALK_FORWARD, WALK_BACKWARD,
  JUMP, CROUCH, CROUCH_BLOCK,
  STAND_BLOCK, LIGHT_PUNCH, HEAVY_PUNCH,
  LIGHT_KICK, HEAVY_KICK,
  SPECIAL_MOVE, SUPER_MOVE,
  HIT_STUN, KNOCK_DOWN, VICTORY, DEFEAT
}

// 角色属性
interface FighterConfig {
  name: string
  maxHealth: number
  maxEnergy: number
  speed: number
  jumpForce: number
  moves: MoveDefinition[]
}
```

### 5.2 输入系统

```typescript
// 输入缓冲记录
interface InputBuffer {
  directions: DirectionInput[]    // 方向输入历史
  attacks: AttackInput[]          // 攻击输入
  timestamp: number               // 时间戳
}

// 组合键检测
// 检测序列: ↓↘→+拳 → 匹配必杀技1
// 检测序列: →↓↘+拳 → 匹配必杀技2
// 检测序列: ↓↘→↓↘→+拳 → 匹配超必杀技
```

### 5.3 碰撞系统

```typescript
// 攻击判定框
interface Hitbox {
  x: number
  y: number
  width: number
  height: number
  damage: number
  hitstun: number        // 命中硬直帧数
  knockback: number      // 击退距离
  activeFrames: [number, number]  // 激活帧范围
}

// 身体受击框
interface Hurtbox {
  x: number
  y: number
  width: number
  height: number
}
```

## 6. 游戏常量

| 常量 | 值 | 说明 |
|------|-----|------|
| CANVAS_WIDTH | 960 | 画布宽度 |
| CANVAS_HEIGHT | 540 | 画布高度 |
| GRAVITY | 0.6 | 重力加速度 |
| GROUND_Y | 440 | 地面Y坐标 |
| MOVE_SPEED | 4 | 移动速度 |
| JUMP_FORCE | -12 | 跳跃力 |
| ROUND_TIME | 60 | 回合时间(秒) |
| MAX_HEALTH | 1000 | 最大血量 |
| MAX_ENERGY | 100 | 最大能量 |
| ENERGY_PER_HIT | 8 | 命中积攒能量 |
| ENERGY_PER_HIT_TAKEN | 5 | 受击积攒能量 |
| LIGHT_PUNCH_DAMAGE | 40 | 轻拳伤害 |
| HEAVY_PUNCH_DAMAGE | 70 | 重拳伤害 |
| LIGHT_KICK_DAMAGE | 50 | 轻脚伤害 |
| HEAVY_KICK_DAMAGE | 80 | 重脚伤害 |
| SPECIAL_DAMAGE | 120 | 必杀技伤害 |
| SUPER_DAMAGE | 250 | 超必杀技伤害 |
