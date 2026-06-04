## 1. 总体架构设计

```mermaid
graph TD
    subgraph 客户端
        A["用户浏览器/WebXR设备"] --> B["Vue3 应用层"]
        B --> C["场景管理层 (SceneManager)"]
        B --> D["UI交互层"]
        C --> E["Three.js 3D渲染引擎"]
        C --> F["2D Canvas渲染（兼容模式）"]
        E --> G["物理引擎 (Cannon-es)"]
        D --> H["状态管理 (Pinia)"]
        D --> I["WebSocket客户端"]
        D --> J["VR模块 (WebXR)"]
    end
    
    subgraph 服务端
        K["Express.js HTTP服务器"] --> L["用户认证模块"]
        K --> M["REST API接口"]
        N["WebSocket服务器"] --> O["多人游戏房间管理"]
        N --> P["实时同步引擎"]
        Q["数据库 (SQLite)"] --> L
        Q --> R["用户数据存储"]
        Q --> S["排行榜数据"]
        Q --> T["比赛记录"]
    end
    
    I <--> N
    M <--> K
```

## 2. 技术栈描述

### 2.1 前端技术
- **核心框架**：Vue 3.4 + TypeScript 5.4 + Vite 5.2
- **3D渲染**：Three.js 0.160 + @tweenjs/tween.js
- **物理引擎**：Cannon-es（3D物理）+ 自研2D物理（兼容模式）
- **状态管理**：Pinia 2.1
- **样式方案**：TailwindCSS 3.4
- **VR支持**：WebXR API + three.xr.js
- **网络通信**：Socket.IO Client 4.6
- **数据持久化**：LocalStorage + IndexedDB

### 2.2 后端技术
- **服务器框架**：Express.js 4.18
- **实时通信**：Socket.IO 4.6
- **数据库**：SQLite 3.45 + better-sqlite3
- **认证**：JWT + bcryptjs
- **游戏逻辑**：自研多人游戏同步引擎

### 2.3 开发工具
- **3D建模**：Blender（用于弓、靶子、场景建模）
- **材质纹理**：Substance Painter（PBR材质）
- **性能监控**：three-mesh-ui（3D UI）

## 3. 目录结构

```
d:\标注作业\射箭比赛/
├── src/
│   ├── components/
│   │   ├── 3d/
│   │   │   ├── Scene3D.vue           # 3D场景主组件
│   │   │   ├── Bow3D.vue             # 3D弓组件
│   │   │   ├── Arrow3D.vue           # 3D箭矢组件
│   │   │   ├── Target3D.vue          # 3D靶子组件
│   │   │   ├── AnimalTarget3D.vue    # 3D动物靶组件
│   │   │   └── Environment3D.vue     # 环境组件
│   │   ├── ui/
│   │   │   ├── MainMenu.vue          # 主菜单
│   │   │   ├── BowSelector.vue       # 弓选择器
│   │   │   ├── SceneSelector.vue     # 场景选择器
│   │   │   ├── ModeSelector.vue      # 模式选择器
│   │   │   ├── CharacterPanel.vue    # 角色面板
│   │   │   ├── SkillTree.vue         # 技能树
│   │   │   ├── GameHUD.vue           # 游戏内HUD
│   │   │   ├── ResultScreen.vue      # 结算页面
│   │   │   ├── Leaderboard.vue       # 排行榜
│   │   │   ├── MultiplayerLobby.vue  # 多人大厅
│   │   │   └── VRSetup.vue           # VR设置
│   │   ├── GameScene.vue             # 2D兼容模式
│   │   └── WeatherEffect.vue         # 天气效果组件
│   ├── composables/
│   │   ├── useGameState.ts           # 游戏状态
│   │   ├── usePhysics.ts             # 物理引擎
│   │   ├── useShooting.ts            # 射箭逻辑
│   │   ├── useWind.ts                # 风力系统
│   │   ├── useWeather.ts             # 天气系统
│   │   ├── useCharacter.ts           # 角色成长
│   │   ├── useMultiplayer.ts         # 多人在线
│   │   ├── useVR.ts                  # VR体验
│   │   └── useThreeScene.ts          # Three.js场景管理
│   ├── stores/
│   │   ├── gameStore.ts              # 游戏全局状态
│   │   ├── characterStore.ts         # 角色数据
│   │   ├── multiplayerStore.ts       # 多人状态
│   │   └── settingsStore.ts          # 设置状态
│   ├── types/
│   │   ├── game.ts                   # 游戏类型
│   │   ├── character.ts              # 角色类型
│   │   ├── multiplayer.ts            # 多人类型
│   │   └── three.d.ts                # Three.js扩展类型
│   ├── utils/
│   │   ├── math.ts                   # 数学工具
│   │   ├── threeHelpers.ts           # Three.js辅助函数
│   │   ├── constants.ts              # 游戏常量
│   │   └── xrHelpers.ts              # WebXR辅助函数
│   ├── assets/
│   │   ├── models/                   # 3D模型 (glb格式)
│   │   │   ├── bows/
│   │   │   ├── targets/
│   │   │   ├── animals/
│   │   │   └── environments/
│   │   ├── textures/                 # 纹理贴图
│   │   └── sounds/                   # 音效文件
│   ├── api/                          # 后端API调用
│   │   ├── auth.ts
│   │   ├── user.ts
│   │   └── leaderboard.ts
│   ├── App.vue
│   ├── main.ts
│   └── style.css
├── server/                           # 后端服务
│   ├── src/
│   │   ├── index.ts                  # 服务器入口
│   │   ├── database.ts               # 数据库连接
│   │   ├── auth/                     # 认证模块
│   │   ├── routes/                   # API路由
│   │   ├── game/                     # 游戏逻辑
│   │   │   ├── RoomManager.ts        # 房间管理
│   │   │   ├── GameEngine.ts         # 游戏引擎
│   │   │   └── Matchmaking.ts        # 匹配系统
│   │   └── types/
│   ├── migrations/                   # 数据库迁移
│   └── package.json
├── shared/                           # 前后端共享类型
│   └── types.ts
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## 4. 核心数据模型扩展

### 4.1 弓类型定义
```typescript
interface BowType {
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
  modelPath: string
  icon: string
}
```

### 4.2 场景类型定义
```typescript
interface SceneType {
  id: string
  name: string
  description: string
  environment: 'range' | 'forest' | 'mountain' | 'battlefield'
  baseDistance: number
  windModifier: number
  lighting: 'day' | 'sunset' | 'night'
  weatherTypes: WeatherType[]
  modelPath: string
  skyboxPath: string
  unlockLevel: number
  backgroundMusic: string
}
```

### 4.3 角色数据定义
```typescript
interface CharacterData {
  userId: string
  level: number
  experience: number
  experienceToNext: number
  attributes: {
    strength: number      // 1-100
    stability: number     // 1-100
    focus: number         // 1-100
  }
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
  achievements: string[]
  currency: number
}
```

### 4.4 技能定义
```typescript
interface Skill {
  id: string
  name: string
  description: string
  tree: 'strength' | 'stability' | 'focus'
  tier: number
  cost: number
  unlocked: boolean
  effect: SkillEffect
  prerequisite: string | null
}

interface SkillEffect {
  type: 'damage' | 'accuracy' | 'wind_resist' | 'slow_mo' | 'highlight'
  value: number
  duration?: number
}
```

### 4.5 天气系统定义
```typescript
type WeatherType = 'sunny' | 'cloudy' | 'rain' | 'fog' | 'night'

interface WeatherState {
  type: WeatherType
  windDirection: number    // -1 to 1
  windStrength: number     // 0-5
  temperature: number
  visibility: number       // 0-1, fog reduces this
  timeOfDay: number        // 0-24
  particlesEnabled: boolean
}
```

### 4.6 多人游戏定义
```typescript
interface Player {
  id: string
  name: string
  avatar: string
  level: number
  score: number
  currentArrow: number
  isReady: boolean
  isTurn: boolean
}

interface GameRoom {
  id: string
  name: string
  type: '1v1' | '2v2' | 'ffa'
  mode: GameMode
  maxPlayers: number
  players: Player[]
  status: 'waiting' | 'playing' | 'finished'
  currentRound: number
  hostId: string
  createdAt: Date
}

interface MatchResult {
  roomId: string
  rankings: {
    playerId: string
    score: number
    rank: number
  }[]
  rewards: {
    experience: number
    currency: number
    achievements: string[]
  }
}
```

### 4.7 VR交互定义
```typescript
interface VRControllerState {
  hand: 'left' | 'right'
  position: { x: number; y: number; z: number }
  rotation: { x: number; y: number; z: number; w: number }
  buttons: {
    trigger: number    // 0-1 pressure
    grip: boolean
    thumbstick: { x: number; y: number }
  }
}

interface VRInteractionState {
  isBowHeld: boolean
  isStringDrawn: boolean
  drawDistance: number
  drawStrength: number
  aimDirection: { x: number; y: number; z: number }
  hapticFeedback: (intensity: number, duration: number) => void
}
```

## 5. 核心模块技术方案

### 5.1 3D场景渲染系统
**技术选型**：Three.js + WebGL 2.0

**核心功能**：
- 基于PBR（物理渲染）的材质系统
- 实时阴影（PCF Soft Shadows）
- 后期处理（Bloom、景深、颜色分级）
- 实例化渲染优化大量重复物体
- 视锥剔除和LOD（细节层次）优化性能

**关键组件**：
```typescript
// useThreeScene.ts - 3D场景管理
class SceneManager {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  composer: EffectComposer  // 后期处理
  clock: THREE.Clock
  
  init(canvas: HTMLCanvasElement): void
  loadScene(sceneId: string): Promise<void>
  loadBow(bowId: string): Promise<void>
  update(deltaTime: number): void
  render(): void
  resize(): void
  dispose(): void
}
```

### 5.2 物理引擎升级
**技术选型**：Cannon-es（3D物理）

**物理模拟**：
- 箭矢真实弹道计算（重力、空气阻力、风阻）
- 碰撞检测（AABB + OBB + 凸包碰撞）
- 布料模拟（弓弦物理）
- 刚体动力学（箭矢旋转）

**物理材质**：
- 不同材质的反弹系数
- 箭矢穿透判定
- 靶子形变效果

### 5.3 多人在线系统
**技术选型**：Socket.IO + 自研状态同步

**网络架构**：
- 客户端预测（Client-Side Prediction）
- 服务器权威（Server Authority）
- 状态插值（State Interpolation）
- 回滚机制（Rollback）处理网络延迟

**同步策略**：
- 射箭动作：可靠UDP，即时同步
- 得分数据：TCP，确保不丢失
- 聊天消息：TCP，支持表情包

### 5.4 VR体验系统
**技术选型**：WebXR Device API

**核心功能**：
- 6DoF（六自由度）追踪
- 双手控制器交互
- 立体渲染
- 触觉反馈
- 舒适模式（瞬移、平滑移动）

**安全设计**：
- 游玩区域边界警告
- 强制休息提醒
- 亮度调节
- 眩晕防护选项

### 5.5 角色成长系统
**数据持久化**：
- LocalStorage缓存
- 后端数据库同步
- 离线进度保存

**升级公式**：
- 经验需求：`level * 1000 * 1.2^(level-1)`
- 属性点：每级3点，玩家自由分配
- 技能解锁：达到特定等级+前置技能

## 6. 数据库设计

### 6.1 用户表
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  level INTEGER DEFAULT 1,
  experience INTEGER DEFAULT 0,
  strength INTEGER DEFAULT 10,
  stability INTEGER DEFAULT 10,
  focus INTEGER DEFAULT 10,
  currency INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME
);
```

### 6.2 游戏记录表
```sql
CREATE TABLE game_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  mode VARCHAR(20) NOT NULL,
  scene VARCHAR(20) NOT NULL,
  bow_type VARCHAR(20) NOT NULL,
  total_score INTEGER NOT NULL,
  arrows INTEGER NOT NULL,
  hits INTEGER NOT NULL,
  perfect_shots INTEGER DEFAULT 0,
  weather VARCHAR(20),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 6.3 排行榜表
```sql
CREATE TABLE leaderboards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  mode VARCHAR(20) NOT NULL,
  highest_score INTEGER NOT NULL,
  average_score DECIMAL(5,2) NOT NULL,
  games_played INTEGER DEFAULT 0,
  win_rate DECIMAL(5,2) DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  UNIQUE(user_id, mode)
);
```

### 6.4 成就表
```sql
CREATE TABLE achievements (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(100),
  reward_currency INTEGER DEFAULT 0,
  reward_exp INTEGER DEFAULT 0
);

CREATE TABLE user_achievements (
  user_id INTEGER NOT NULL,
  achievement_id VARCHAR(50) NOT NULL,
  unlocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, achievement_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (achievement_id) REFERENCES achievements(id)
);
```

## 7. API接口设计

### 7.1 认证接口
| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |
| GET | /api/auth/me | 获取当前用户信息 |

### 7.2 用户数据接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/user/profile | 获取用户资料 |
| PUT | /api/user/profile | 更新用户资料 |
| PUT | /api/user/attributes | 分配属性点 |
| POST | /api/user/skill/:skillId | 解锁技能 |
| GET | /api/user/records | 获取游戏记录 |

### 7.3 排行榜接口
| 方法 | 路径 | 描述 |
|------|------|------|
| GET | /api/leaderboard/:mode | 获取排行榜 |
| GET | /api/leaderboard/friends | 获取好友排行 |
| GET | /api/leaderboard/around | 获取周围排名 |

### 7.4 多人游戏接口（WebSocket）
| 事件 | 描述 |
|------|------|
| room:create | 创建房间 |
| room:join | 加入房间 |
| room:leave | 离开房间 |
| room:ready | 准备游戏 |
| game:start | 开始游戏 |
| game:shoot | 射箭动作同步 |
| game:score | 得分更新 |
| game:end | 游戏结束 |
| chat:message | 聊天消息 |

## 8. 性能优化策略

### 8.1 3D渲染优化
- 模型面数控制：弓<5000面，场景<50000面
- 纹理压缩：使用KTX2格式
- 批处理渲染：合并相同材质物体
- 视距剔除：远距离物体隐藏

### 8.2 网络优化
- 包合并：将多个小合并发送
- 带宽控制：每秒同步不超过30次
- 压缩：使用Protocol Buffer序列化
- 断线重连：自动恢复游戏状态

### 8.3 内存管理
- 对象池：箭矢、粒子重用
- 资源卸载：切换场景时清理
- 内存监控：超过阈值自动GC

## 9. 安全措施

### 9.1 反作弊
- 服务器端物理验证
- 异常数据检测（命中率过高、射击过快）
- 回放系统：举报后人工审核
- 硬件指纹：封禁作弊设备

### 9.2 数据安全
- HTTPS加密传输
- SQL注入防护（参数化查询）
- XSS防护（输入输出过滤）
- JWT Token刷新机制

### 9.3 VR安全
- 边界系统检测
- 紧急退出按钮
- 光照强度限制（防止癫痫）
- 内容分级系统

## 10. 部署方案

### 10.1 前端部署
- 静态资源CDN加速
- PWA支持（离线游玩练习模式）
- 多版本灰度发布

### 10.2 后端部署
- Docker容器化部署
- Nginx反向代理+负载均衡
- Redis缓存热点数据
- PM2进程管理

### 10.3 数据库
- 每日自动备份
- 读写分离
- 慢查询监控
