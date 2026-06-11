# Melody — 节奏游戏

基于 React + TypeScript + Vite + Electron 的 Phigros 风格节奏游戏。

---

##   Python 后端 → 纯 TypeScript 实现（核心修改）

### 为什么要移植？

谱面生成器最初是一个 **Python FastAPI 后端**，依赖 `librosa`、`numpy`、`beat-this` 等科学计算库。使用前需要：

```
pip install -r requirements.txt
uvicorn main:app --reload
```

这意味着玩家必须手动安装 Python 环境并启动服务，**无法做到"下载 → 双击 → 即玩"**。

### 改了什么？

将 Python 后端 **~1400 行代码完整移植为 TypeScript**，直接集成到 Electron 渲染进程中：

| 原 Python 实现 | TypeScript 实现 |
|---|---|
| `librosa.load()` 音频解码 | `AudioContext.decodeAudioData()`（浏览器原生 API） |
| `librosa.stft()` STFT | 手动 Cooley-Tukey radix-2 FFT + Hann 窗口 |
| `librosa.feature.rms/centroid/flatness` | 纯 TS 频谱运算 |
| `librosa.onset.onset_strength/detect` | 频谱通量 + 自适应阈值峰值拾取 |
| `librosa.beat.beat_track` + `beat-this` | 自相关 BPM 估计 + 动态规划节拍追踪 |
| `librosa.feature.mfcc` | Mel 滤波器组 + DCT type-II |
| `librosa.feature.chroma_cqt` | 频率 → MIDI → 音高类映射（STFT 版） |
| `chart_builder.py` (~350 行) | `chartBuilder.ts`（1:1 移植） |
| FastAPI `/health` + `/generate-chart` | 本地异步函数 `generateChart(file, options)` |

### 效果

```
之前：启动 Python 服务 → 连接 localhost:8000 → 生成谱面
现在：上传 MP3 → 本地分析 → 立即生成 ✅
```

**零外部依赖、零服务器、完全离线、点击即玩。**

---

## 项目结构

```
melody-main2/
├── electron/
│   ├── main.cjs              # Electron 主进程
│   └── preload.cjs           # 预加载脚本
├── src/
│   ├── pages/                # 页面组件
│   │   ├── Home.tsx          # 主页
│   │   ├── ChapterSelect.tsx # 章节选择
│   │   ├── Select.tsx        # 歌曲选择
│   │   ├── Play.tsx          # 游戏界面
│   │   ├── Result.tsx        # 结算界面
│   │   ├── Generate.tsx      # AI 谱面生成
│   │   ├── Import.tsx        # 谱面导入
│   │   ├── Auth.tsx          # 登录注册
│   │   ├── Leaderboard.tsx   # 排行榜
│   │   └── Settings.tsx      # 设置
│   ├── game/                 # 游戏引擎核心
│   │   ├── engine.ts         # 主引擎
│   │   ├── renderer.ts       # 3D 渲染 (Three.js)
│   │   ├── judgeLine.ts      # 判定线
│   │   ├── judgeSystem.ts    # 判定系统
│   │   ├── inputManager.ts   # 输入管理
│   │   ├── audioManager.ts   # 音频管理
│   │   ├── timer.ts          # 计时器
│   │   ├── chartParser.ts    # 谱面解析
│   │   ├── particleSystem.ts # 粒子特效
│   │   └── types.ts          # 类型定义
│   ├── data/
│   │   ├── songs.ts          # 歌曲数据 (16 首内置)
│   │   └── keyframes.ts      # 判定线关键帧
│   ├── generator/            # 🆕 AI 谱面生成器
│   │   ├── dsp.ts            # 纯 TS 音频 DSP (FFT/STFT/节拍/起音/MFCC)
│   │   ├── chartBuilder.ts   # 谱面构建器 (Python chart_builder.py 移植)
│   │   └── index.ts          # 主入口
│   ├── store/                # Zustand 状态管理
│   ├── lib/                  # 工具库 (Supabase/评分/工具函数)
│   └── components/           # 通用组件
├── public/
│   ├── music/                # 音乐文件 (16 首 MP3)
│   ├── images/               # 图片资源 (712 MB, Phigros 曲绘)
│   ├── charts/               # 谱面 JSON 文件
│   └── hit.mp3               # 打击音效
├── package.json              # 项目配置 + electron-builder 配置
├── vite.config.ts            # Vite 构建配置
├── tsconfig.json             # TypeScript 配置
├── tailwind.config.js        # Tailwind CSS 配置
└── .env                      # Supabase 环境变量
```

---

## 技术栈

| 技术 | 用途 |
|------|------|
| React 18 + TypeScript | 前端框架 |
| Vite 6 | 构建工具 |
| Electron 42 | 桌面打包 |
| electron-builder 26 | NSIS 安装包生成 |
| Three.js | 3D 游戏渲染 |
| HashRouter | 路由 (兼容 file:// / 自定义协议) |
| Tailwind CSS | 样式 |
| Zustand | 状态管理 |
| Supabase | 用户认证 + 排行榜 |
| Web Audio API | 音频解码 |
| 纯 TypeScript DSP | FFT / STFT / 节拍检测 / 起音检测 / MFCC / Chroma |

---

## 开发环境

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev              # 仅 Web (http://localhost:5173)

# Electron 开发模式
npm run electron:dev     # Vite + Electron 同时启动

# 构建前端
npm run build            # 输出到 dist/

# 类型检查
npm run check            # tsc --noEmit
```

---

## 打包 Windows .exe

### 一键打包

```bash
# 打包为免安装版
npm run electron:pack    # 输出到 release/win-unpacked/

# 打包为安装版
npm run electron:build   # 输出到 release/Melody Setup x.x.x.exe
```

### 手动打包步骤

```bash
# 1. 构建前端
npm run build

# 2. 打包免安装版 (输出到指定目录)
npx electron-builder --win --dir --config.directories.output="release"

# 3. 打包安装版 (包含 NSIS 安装器)
npx electron-builder --win --config.directories.output="release"
```

### 输出文件

```
release/
├── Melody Setup 1.0.0.exe   # NSIS 安装包 (~1 GB)
├── Melody Setup 1.0.0.exe.blockmap
└── win-unpacked/
    └── Melody.exe           # 免安装版，双击即玩
```

### 打包配置 (`package.json` 中的 `build` 字段)

```json
{
  "appId": "com.melody.rhythm-game",
  "productName": "Melody",
  "directories": { "output": "release" },
  "files": ["dist/**/*", "electron/**/*"],
  "win": { "target": [{ "target": "nsis", "arch": ["x64"] }] },
  "nsis": {
    "oneClick": false,
    "allowToChangeInstallationDirectory": true,
    "createDesktopShortcut": true,
    "createStartMenuShortcut": true
  }
}
```

### 关键配置说明

| 配置 | 说明 |
|------|------|
| `"main": "electron/main.cjs"` | Electron 入口文件 |
| `"type": "module"` | ESM 模块模式 |
| `vite.config.ts` 中 `base: './'` | 相对路径，兼容文件协议 |
| `vite.config.ts` 中 `target: 'esnext'` | 支持 top-level await |
| `electron/main.cjs` 中 `melody://app/` 自定义协议 | 替代 file://，正确处理 CORS |
| `webSecurity: false` | 允许跨域请求 |
| `dependencies: {}` (空) | 防止 electron-builder 重复打包 node_modules |

---

## AI 谱面生成器

### 架构

```
用户上传 MP3/WAV
    ↓
Web Audio API 解码 → PCM Float32Array
    ↓
纯 TS DSP 分析：
  ├── FFT (Cooley-Tukey radix-2)
  ├── STFT (Hann 窗口 + FFT)
  ├── 频谱特征 (频带能量/RMS/质心/平坦度)
  ├── 起音检测 (频谱通量 + 峰值拾取)
  ├── 节拍检测 (自相关 + 动态规划)
  ├── Chroma (频率 → MIDI → 音高类)
  ├── MFCC (Mel 滤波器组 + DCT)
  ├── 副歌检测 (自相似矩阵)
  ├── 风格分类 (8 维特征 → 2D 投影 → 最近质心)
  └── 风格时间线
    ↓
chartBuilder 构建谱面：
  ├── 音符生成 (百分位阈值 + 加权随机)
  ├── 通道分配 (EZ 3 轨 / HD/IN/AT 4 轨)
  ├── 关键帧生成 (强拍对齐 + 回退)
  ├── 回声音符 (IN/AT)
  └── 第二判定线 (AT 副歌)
    ↓
ChartData → 进入游戏
```

### 难度说明

| 难度 | 通道数 | 特征 |
|------|--------|------|
| EZ | 3 | 低频音符，间隔较大，40% hold→drag 转换 |
| HD | 4 | 中等密度，4 种音符类型独立通道 |
| IN | 4 | 高密度，带半拍回声 |
| AT | 4 | 极高密度，副歌段双判定线 |

### 移植来源

原 Python 代码见 `melody-lllx/melody-generator/`（`analyzer.py` / `chart_builder.py` / `main.py`），详细移植过程见[顶部说明](#-python-后端--纯-typescript-实现核心修改)。

---

## 自定义协议

Electron 使用 `melody://app/` 自定义协议替代 `file://`，解决：
- CORS 跨域限制
- SPA 路由兼容 (HashRouter)
- 中文/日文/特殊字符文件名支持

协议处理器位于 `electron/main.cjs`，所有文件从 `dist/` 目录提供。

---

## 已知问题与修复记录

| 问题 | 修复 |
|------|------|
| BrowserRouter 在 file:// 下路由匹配失败 | 改为 HashRouter |
| Google Fonts @import 阻塞渲染 (被墙) | 移除，使用系统字体 |
| `package.json` deps 导致 electron-builder 打包 1.9 GB node_modules | 移到 devDependencies |
| `see-you-again` IN 难度映射到 EZ 谱面 | 修正 songs.ts 映射表 |
| Python 后端需单独启动 | 纯 TS 移植，集成到 Electron |
| Essentia.js WASM API 兼容问题 | 移除 Essentia.js，自写 FFT/DSP |
| DevTools 在发布版自动弹出 | `app.isPackaged` 条件判断 |
