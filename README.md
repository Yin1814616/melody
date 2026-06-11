# Melody Mobile — Android 节奏游戏

基于 React + TypeScript + Vite + Capacitor + Three.js 的 Phigros 风格节奏游戏，可在 Android 手机/平板上运行。

从 [melody-main2](../melody-main2)（Electron 桌面版）移植而来，将 Electron 替换为 Capacitor，并针对移动端进行了适配。

---

## 移动端用户界面适配

从桌面版移植到移动端，用户在界面和操作上会遇到这些差异。以下按场景逐一说明所做的适配。

### 🎮 游戏界面

桌面端进入游戏后会自动开始，移动端则需要多一步——**这是 Android 系统限制决定的，不是 Bug**。

#### 问题：为什么需要「Tap to Start」？

移动端浏览器/WebView 出于安全策略，禁止网页在用户没有交互的情况下播放音频。如果游戏自动开始，`AudioContext` 会处于 `suspended`（挂起）状态——画面在动，但**没有声音**。

#### 解决：点击屏幕即开始

游戏加载完毕后显示半透明遮罩层，提示 "TAP TO START"。用户点击任意位置时：

1. 调用 `AudioContext.resume()` —— 必须在用户手势回调中执行才有效
2. 启动游戏计时器和音频播放

```
加载完成 → "TAP TO START" 界面 → 点击屏幕 → 声音+画面同步开始 ✅
```

相关代码：[`src/game/audioManager.ts`](src/game/audioManager.ts) `ensureResumed()` 方法、
[`src/pages/Play.tsx`](src/pages/Play.tsx) `handleTapToStart` 处理函数。

#### 问题：桌面端按 ESC 暂停，移动端没有键盘

键盘上的 ESC 键在触摸屏上不存在，导致游戏中无法暂停。

#### 解决：右下角暂停按钮

在游戏画面右下角增加 ⏸ 暂停按钮，与左下角的辅助定位线按钮左右对称。点击触发 `engine.pause()`，弹出暂停菜单（继续/重试/返回选曲）。

> ESC 键功能仍然保留——如果连接了蓝牙键盘仍可使用。

---

### 📝 登录/注册页面

#### 问题：输入框吞字、触摸不灵敏

在 Android WebView 中，以下几个因素会导致输入卡顿或字符丢失：

| 原因 | 影响 |
|---|---|
| 缺少 `autoCapitalize` / `autoCorrect` / `spellCheck` | 系统输入法（IME）的自动纠错和预测文本与 WebView 冲突，造成字符回滚或丢失 |
| 表单容器使用 `backdrop-filter: blur(20px)` | 毛玻璃效果在 WebView 中触发 GPU 合成层重建，每次按键都重绘，导致输入延迟和丢帧 |
| `font-size` 小于 16px | iOS/部分 Android 浏览器会自动缩放页面，缩放过程干扰输入焦点 |
| 缺少 `userSelect: text` | 父级 CSS 的 `user-select: none` 可能继承到 input，导致光标行为异常 |

#### 解决：三个层面的修复

**1. 输入属性补全** — 为所有 `<input>` 添加移动端必需的属性：

```html
<input
  autoComplete="email"        <!-- 告诉键盘这是什么类型的输入 -->
  autoCapitalize="none"       <!-- 不自动大写首字母 -->
  autoCorrect="off"           <!-- 关闭自动纠错 -->
  spellCheck={false}          <!-- 关闭拼写检查 -->
  enterKeyHint="next"         <!-- 键盘右下角显示"下一项"而非"换行" -->
/>
```

**2. 视觉效果降级** — 移除表单容器的毛玻璃效果：

```diff
- background: 'rgba(255,255,255,0.04)',
- backdropFilter: 'blur(20px)',
- WebkitBackdropFilter: 'blur(20px)',
+ background: 'rgba(255,255,255,0.08)',
```

用更深的半透明背景替代毛玻璃，视觉效果接近，但不触发 GPU 合成层重建。

**3. 样式强化** — 显式声明字体大小和文本选择：

```css
fontSize: '16px',          /* 移动端安全的最小字号 */
userSelect: 'text',        /* 允许在 input 内选择文本 */
WebkitUserSelect: 'text',  /* WebKit 前缀兼容 */
```

相关代码：[`src/pages/Auth.tsx`](src/pages/Auth.tsx)。

---

### 🎯 操作方式

#### 触摸操作（原生支持）

游戏引擎的输入管理 [`src/game/inputManager.ts`](src/game/inputManager.ts) 同时绑定了三种事件：

| 事件类型 | 对应操作 | 移动端场景 |
|---|---|---|
| `touchstart` / `touchend` / `touchmove` | 点击、长按、滑动 | ✅ 主要输入方式 |
| `mousedown` / `mouseup` / `mousemove` | 鼠标操作 | 平板连接鼠标时可用 |
| `keydown` / `keyup` | D/F/J/K 键盘映射 | 蓝牙键盘时可用 |

Canvas 设置了 `touch-action: none` 防止浏览器截获触摸手势（滚动、缩放、长按菜单等）。

#### 辅助定位线切换

桌面端按 **F 键**切换。移动端改为点击 **左下角** 的瞄准镜图标。

```
桌面端：F 键
移动端：左下角 ⊕ 按钮
```

---

### ⚙️ 设置页面文案

| 原文（桌面端） | 修改后（移动端） | 原因 |
|---|---|---|
| "游戏中按 F 键可快速切换辅助定位线" | "游戏中点击左下角按钮可切换辅助定位线" | 移动端无键盘 |
| "设置自动保存到本地浏览器" | "设置自动保存到本地" | App 中不存在"浏览器"概念 |

---

### 🖥️ 系统级适配

| 配置 | 位置 | 作用 |
|---|---|---|
| `hardwareAccelerated="true"` | `AndroidManifest.xml` | 启用 GPU 渲染，Three.js 3D 必须 |
| `keepScreenOn="true"` | `AndroidManifest.xml` | 游戏时屏幕不自动熄灭 |
| `configChanges="orientation\|screenSize\|..."` | `AndroidManifest.xml` | 屏幕旋转时不重启 Activity |
| `android.overridePathCheck=true` | `gradle.properties` | 允许项目路径包含中文字符 |
| `touch-action: none` | Canvas 元素 style | 禁止浏览器对 Canvas 的默认手势处理 |

---

## 架构变更

| 桌面版 (melody-main2) | 移动版 (melody-mobile) |
|---|---|
| Electron 42 包装 | Capacitor 7 包装 |
| 自定义 `melody://` 协议 | Android WebView 直接加载 |
| `electron/main.cjs` + `preload.cjs` | 无需（Capacitor 自带桥接） |
| electron-builder 打包 (.exe) | Gradle 打包 (.apk) |
| NSIS 安装器 | APK 直装 |

---

## 技术栈

| 技术 | 用途 |
|---|---|
| React 18 + TypeScript | 前端框架 |
| Vite 6 | 构建工具 |
| Capacitor 7 | Web → Android 原生包装 |
| Three.js | 3D 游戏渲染 |
| HashRouter | 路由（兼容 file:// 协议） |
| Tailwind CSS | 样式 |
| Zustand | 状态管理 |
| Supabase | 用户认证 + 排行榜 |
| Web Audio API | 音频解码与播放 |
| 纯 TypeScript DSP | FFT / STFT / 节拍检测 / 起音检测 / MFCC / Chroma |

---

## 项目结构

```
melody-mobile/
├── android/                     # Capacitor 生成的 Android 原生项目
│   └── app/src/main/
│       ├── AndroidManifest.xml  # 应用配置（硬件加速、保持屏幕常亮等）
│       ├── assets/              # Web 资源（由 cap sync 自动同步）
│       └── java/                # MainActivity.java 等
├── src/
│   ├── pages/                   # 页面组件
│   │   ├── Home.tsx             # 主页
│   │   ├── ChapterSelect.tsx    # 章节选择
│   │   ├── Select.tsx           # 歌曲选择
│   │   ├── Play.tsx             # 游戏界面（含 Tap to Start + 暂停按钮）
│   │   ├── Result.tsx           # 结算界面
│   │   ├── Generate.tsx         # AI 谱面生成
│   │   ├── Import.tsx           # 谱面导入
│   │   ├── Auth.tsx             # 登录注册（已适配移动端输入）
│   │   ├── Leaderboard.tsx      # 排行榜
│   │   └── Settings.tsx         # 设置
│   ├── game/                    # 游戏引擎核心
│   │   ├── engine.ts            # 主引擎
│   │   ├── renderer.ts          # 3D 渲染 (Three.js)
│   │   ├── judgeLine.ts         # 判定线
│   │   ├── judgeSystem.ts       # 判定系统
│   │   ├── inputManager.ts      # 输入管理（支持触摸 + 键盘 + 鼠标）
│   │   ├── audioManager.ts      # 音频管理（含 AudioContext 恢复）
│   │   ├── timer.ts             # 计时器
│   │   ├── chartParser.ts       # 谱面解析
│   │   ├── particleSystem.ts    # 粒子特效
│   │   └── types.ts             # 类型定义
│   ├── data/                    # 歌曲数据
│   ├── generator/               # AI 谱面生成器（纯 TS DSP）
│   ├── store/                   # Zustand 状态管理
│   ├── lib/                     # 工具库
│   └── components/              # 通用组件
├── public/
│   ├── music/                   # 音乐文件（MP3）
│   ├── images/                  # 图片资源（Phigros 曲绘）
│   ├── charts/                  # 谱面 JSON
│   └── hit.mp3                  # 打击音效
├── capacitor.config.ts          # Capacitor 配置
├── package.json                 # 项目配置
├── vite.config.ts               # Vite 构建配置
├── tsconfig.json                # TypeScript 配置
└── tailwind.config.js           # Tailwind CSS 配置
```

---

## 开发环境搭建

### 前置要求

| 工具 | 版本 | 说明 |
|---|---|---|
| Node.js | ≥ 18 | 推荐 v24+ |
| npm | ≥ 9 | |
| Java (JDK) | ≥ 17 | Android Studio 自带的 JBR 即可 |
| Android SDK | 35+ | platform-tools, build-tools, platform |
| Android Studio | 2025.x+ | 用于 SDK 管理和模拟器 |

### 1. 安装依赖

```bash
npm install
```

### 2. 安装 Android SDK

Android Studio 自带 SDK 管理器，也可以在命令行安装：

```bash
# 下载 command-line tools
curl -O https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip

# 解压到 SDK 目录
unzip commandlinetools-win-*-latest.zip -d $ANDROID_HOME/cmdline-tools/latest/

# 安装必要组件
sdkmanager --sdk_root=$ANDROID_HOME \
  "platform-tools" \
  "platforms;android-35" \
  "build-tools;35.0.0" \
  "emulator" \
  "system-images;android-35;google_apis;x86_64"
```

### 3. 配置环境变量

```bash
ANDROID_HOME=G:\Android\Sdk
ANDROID_SDK_ROOT=G:\Android\Sdk
ANDROID_AVD_HOME=G:\Android\avd    # 模拟器镜像存储位置
JAVA_HOME=G:\Android\Android Studio\jbr
```

### 4. Web 开发模式

```bash
npm run dev              # 启动 Vite 开发服务器（浏览器预览）
npm run build            # 构建前端 → dist/
```

---

## 构建 APK

### 一键构建流程

```bash
# 1. 构建 Web 前端
npm run build

# 2. 同步资源到 Android 项目
npx cap sync

# 3. 构建 APK
cd android
./gradlew assembleDebug
```

APK 输出路径：
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### 使用 npm 脚本

```bash
npm run cap:sync          # 构建 + 同步
npm run cap:open          # 在 Android Studio 中打开项目
```

---

## 在设备上测试

### 模拟器

```bash
# 创建 AVD
avdmanager create avd -n "Pixel_6_Pro" \
  -k "system-images;android-35;google_apis;x86_64" \
  -d "pixel_6_pro"

# 启动模拟器
emulator -avd Pixel_6_Pro

# 安装 APK
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

> **注意**：模拟器需要 CPU 硬件虚拟化（BIOS 中开启 VT-x/AMD-V）并安装 [Android Emulator Hypervisor Driver](https://developer.android.com/studio/run/emulator-acceleration)。

### 真机（推荐）

1. 手机/平板开启 **开发者模式**：设置 → 关于设备 → 连点 7 次「版本号」
2. 开启 **USB 调试**：设置 → 开发者选项 → USB 调试
3. 数据线连接电脑，手机上点「允许 USB 调试」
4. 安装 APK：

```bash
# 确认设备已连接
adb devices

# 安装
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 已知限制

- APK 体积较大（~930 MB），主要受图片资源（712 MB）和音频文件影响
- 模拟器需要硬件虚拟化，部分机器需进 BIOS 开启 VT-x/AMD-V
- 华为 HarmonyOS 设备首次连接需在开发者选项中同时开启「USB 调试」和调整 USB 连接模式

---

## 许可证

本项目仅用于学习和研究目的。
