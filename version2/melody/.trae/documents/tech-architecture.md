# Phigros风格音乐节奏游戏 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        "React UI层" --> "游戏引擎层"
        "游戏引擎层" --> "Canvas渲染器"
        "游戏引擎层" --> "Web Audio API"
        "游戏引擎层" --> "输入管理器"
    end
    subgraph "数据层"
        "谱面数据(JSON)" --> "谱面解析器"
        "音频文件(MP3/OGG)" --> "音频加载器"
        "谱面解析器" --> "游戏引擎层"
        "音频加载器" --> "游戏引擎层"
    end
    subgraph "存储层"
        "LocalStorage" --> "成绩数据"
        "IndexedDB" --> "自定义谱面缓存"
    end
```

## 2. 技术选型
- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **游戏渲染**：HTML5 Canvas 2D（高性能2D渲染）
- **音频引擎**：Web Audio API（精确音频同步）
- **动画库**：自定义插值引擎（关键帧插值）
- **数据存储**：LocalStorage（成绩）+ IndexedDB（谱面缓存）
- **构建工具**：Vite

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 选曲界面，曲库浏览与难度选择 |
| /play/:songId/:difficulty | 游玩界面，游戏主场景 |
| /result/:songId/:difficulty | 结算界面，成绩展示 |
| /import | 谱面导入界面 |

## 4. 核心模块设计

### 4.1 游戏引擎模块
```
src/game/
├── engine.ts          # 游戏主循环(requestAnimationFrame)
├── judgeLine.ts       # 判定线类(关键帧插值、渲染)
├── note.ts            # 音符基类(Click/Hold/Slide/Flick)
├── judgeSystem.ts     # 判定系统(时机检测、评分)
├── audioManager.ts    # 音频管理(Web Audio API同步)
├── inputManager.ts    # 输入管理(键盘+触摸)
├── particleSystem.ts  # 粒子系统(打击特效)
├── chartParser.ts     # 谱面解析器(JSON→游戏对象)
├── renderer.ts        # Canvas渲染器
└── timer.ts           # 高精度计时器(performance.now)
```

### 4.2 判定线系统
- **关键帧插值**：线性插值(Lerp)实现判定线平滑运动
- **变换矩阵**：2D仿射变换处理移动+旋转+缩放
- **多判定线**：支持任意数量判定线独立运动
- **速度控制**：每条判定线独立控制音符下落速度

### 4.3 音符系统
| 音符类型 | 渲染方式 | 判定逻辑 |
|----------|----------|----------|
| Click | 圆角矩形 | 单次点击，时间偏差判定 |
| Hold | 长条+头部 | 按下判定头部+持续按住判定尾部 |
| Slide | 带方向箭头 | 按下后滑动到指定方向 |
| Flick | 带方向箭头+发光 | 快速滑动判定 |

### 4.4 判定系统
| 判定 | 时间窗口 | 得分权重 |
|------|----------|----------|
| Perfect | ±40ms | 100% |
| Great | ±80ms | 65% |
| Good | ±120ms | 35% |
| Miss | >±120ms | 0% |

### 4.5 音频同步
- 使用 `Web Audio API` 的 `AudioContext.currentTime` 作为主时钟
- 音频偏移量校准(offset参数)
- `performance.now()` 作为渲染时钟，与音频时钟同步
- 同步精度目标：±10ms以内

### 4.6 渲染管线
1. 清空画布
2. 绘制背景动画(渐变+粒子)
3. 遍历判定线，计算当前变换状态
4. 在每条判定线坐标系下绘制音符
5. 绘制打击特效与粒子
6. 绘制UI叠加层(分数、连击、判定文字)

## 5. 性能优化策略
- **Canvas离屏渲染**：静态元素缓存到离屏Canvas
- **对象池**：音符与粒子对象复用，减少GC
- **视口裁剪**：只渲染可见区域内的音符
- **requestAnimationFrame**：与显示器刷新率同步
- **Web Audio API**：硬件加速音频解码与播放
- **时间切片**：谱面解析分帧执行，避免阻塞

## 6. 数据模型

### 6.1 核心数据模型
```mermaid
erDiagram
    "Song" ||--o{ "Chart" : "has"
    "Chart" ||--|| "JudgeLine" : "contains"
    "JudgeLine" ||--o{ "Note" : "contains"
    "JudgeLine" ||--o{ "Keyframe" : "has"
    "Song" ||--o{ "PlayResult" : "has"

    "Song" {
        string id PK
        string name
        string artist
        string coverUrl
        string audioUrl
        number bpm
        number audioOffset
    }

    "Chart" {
        string id PK
        string songId FK
        string difficulty
        number level
        string chartAuthor
    }

    "JudgeLine" {
        number id
        string chartId FK
    }

    "Keyframe" {
        number time
        number x
        number y
        number rotation
        number alpha
        number speed
    }

    "Note" {
        string type
        number time
        number positionX
        number holdTime
        number direction
    }

    "PlayResult" {
        string id PK
        string songId FK
        string difficulty
        number score
        number perfect
        number great
        number good
        number miss
        number maxCombo
        string grade
        number timestamp
    }
```

## 7. 内置演示谱面
游戏内置3首演示曲目，覆盖不同难度：
1. **"Neon Pulse"** - EZ(3) / HD(6) / IN(10) - 电子风格，BPM 128
2. **"Celestial Dance"** - EZ(4) / HD(8) / IN(12) / AT(14.5) - 古典融合，BPM 174
3. **"Digital Storm"** - HD(7) / IN(13) / AT(16) - 硬核电子，BPM 200

每首曲目包含完整的判定线动画与音符编排，展示游戏核心机制。
