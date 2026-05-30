# Vibecoding Project 开发日志

本文档记录了本次开发会话中对 Phigros 风格音游（version2/melody 前端 + melody-generator 后端）所做的全部改动。

---

## 1. Hold 音符尾部裁剪

**问题**：Hold 音符被正确点击后，已经过了判定线的部分（尾部以下）仍然继续渲染。

**修复**：在 `renderer.ts` 的 `renderHoldNote` 中，当 `holdHeadJudged = true` 时，将 body 的绘制起点从 `headY` 改为 `0`（判定线位置），只绘制判定线以上的部分。

---

## 2. Drag 音符重设计

**改动**：
- 外观：改为与 tap 相同尺寸的黄色菱形（`#fde68a → #f59e0b`），不再有 body/tail/rails
- 判定规则：鼠标停留在音符位置即可触发，无需精准点击
- 实现：`engine.ts` 的 `checkDragHold` 完全重写，在 `update()` 中每帧对所有活跃输入检查未判定的 drag 音符

**遇到的问题**：鼠标静止时不产生 move 事件，drag 仍然 miss → 在 `update()` 里每帧主动调用 `checkDragHold`。

---

## 3. Hold 颜色改为蓝色

将 Hold 音符颜色从金色改为蓝色（`#60a5fa / #3b82f6`），避免与黄色 drag 混淆。

---

## 4. EZ 谱面生成重构

**目标**：每拍有且仅有一个音符，强拍用 flick，中等用 tap，弱拍用 hold/drag。

**主要改动（`chart_builder.py`）**：
- EZ 模式迭代 `beat_times`（原始拍点）而非 `beat_grid`（8分音符网格），避免密度翻倍
- `_pick_note_type` 增加 onset_strength 参数，按强弱分配音符类型
- `_remove_overlaps` 增加 `allow_lane_blocking` 参数，EZ 设为 False 避免删除音符
- 新增 `EZ_LANES = [-0.3, 0.0, 0.3]`，限制 EZ 最多 3 条轨道
- Lane-lock 系统：`ez_type_lane` 字典按 note_type 锁定轨道，每 4 个重音才允许换轨
- Hold 随机（40%概率）转为连续 drag 序列，通过 `drag_sequence` 字典预分配后续拍的位置
- Hold 占位增加一拍缓冲，防止尾部与下一个音符重叠

---

## 5. 首拍检测修正

**问题**：Beat tracker 需要几拍才能锁定节奏，经常漏掉歌曲开头的 1-3 拍。

**修复**（`analyzer.py`，新增 `_fix_first_beat`）：
1. 计算 RMS，找到第一个有实质内容的帧（高于非零 RMS 的第 10 百分位）
2. 若 `beats[0]` 距离第一个有效帧超过半个拍间隔，说明漏拍
3. 用中位拍间隔向前外推，补全缺失的拍点

---

## 6. HD 谱面生成

**设计**：在 EZ 基础上扩展为 4 条轨道，音符类型以 tap/flick 为主，少量 hold/drag。

**主要改动**：
- 新增 `HD_LANES = [-0.35, -0.12, 0.12, 0.35]`
- HD 权重：`tap: 0.55, hold: 0.05, drag: 0.25, flick: 0.15`
- `_pick_note_type` 中 HD 的 hold 权重上限强制为 0.05
- 预分配：游戏开始时把 tap/hold/drag/flick 各自分配到一条 HD_LANE
- 换轨逻辑：每次 `can_change` 触发时随机选一条不同于当前的轨道
- 去掉旧的 simultaneous extra_notes 和第二判定线逻辑

**调试过程**：
- 最初所有音符都在 `0.15` 轨道 → 原因是 centroid 映射全部落在最近的 `0.15` → 改为随机换轨

---

## 7. IN 谱面生成

**设计**：完全复用 HD 逻辑，增加 echo 音符机制。

**Echo 机制**：对 onset 强度前 50% 的 tap 和 drag，在半拍后的同轨道位置追加一个同类型音符，增加节奏层次感。

---

## 8. AT 谱面生成

**设计**：复用 IN 逻辑，副歌期间出现第二判定线。

**第二判定线**：
- 位置：与第一判定线关于屏幕中心 `(0.5, 0.5)` 旋转对称（`x→1-x, y→1-y, rotation→rotation+180`）
- 出现时机：副歌开始前 2 拍淡入，副歌结束后 2 拍淡出
- 音符：副歌期间的 echo 音符全部路由到第二判定线，positionX 固定为 0.0

---

## 9. 判定线运动节点对齐小节线

**改动**（`chart_builder.py`，`_build_keyframes`）：
- 新增 `downbeat_times` 参数
- 若提供 downbeat_times，按实际小节线时间生成 keyframe，每隔 N 个小节切换一个姿态，2拍过渡
- 原硬编码 keyframe 作为 fallback 保留

---

## 10. 节拍打击效果

**engine.ts**：`updateBeatPulse` 改为累计时间触发，每拍设 `beatPulseIntensity = 1.0`，之后按 `*0.92` 衰减。

**renderer.ts**：beat pulse 效果增强为判定线外扩 + 外层光晕 + 亮白核心。

背景每拍叠加一个从白色到透明的径向渐变（最大亮度 5%）。

---

## 11. 装饰性幽灵线

**设计**：若干条半透明装饰线，有独立的正弦运动轨迹，在背景层渲染。

**实现**（`renderer.ts`，`renderGhostLines`）：
- 每条线的 x/y/rotation 由不同频率和相位的正弦函数驱动，运动速度为 `time * 4`
- beat kick：每拍触发时相邻线条向相反方向旋转冲击 30°

---

## 12. 音乐风格分类

**新增**（`analyzer.py`，`_classify_style`）：

提取 8 个声学特征，投影到 2D 空间（axis_a=能量/攻击性，axis_b=旋律/和声丰富度），用最近质心分类为 5 种风格：electronic / rock / pop / ballad / classical。

---

## 13. 风格对应装饰线预设

每种风格有独立的装饰线配置：
- **electronic**：快速李萨如图形，青色/紫色
- **rock**：大幅度横向扫动，红色/橙色
- **pop**：圆形轨道，粉色/蓝色
- **ballad**：极慢小幅弧线，淡蓝/粉白
- **classical**：宽幅极慢扫动，暖黄/冷白

---

## 14. 风格时间轴

**问题**：整首歌用同一种风格单调，且几乎所有歌都被识别为 pop。

**解决**（`analyzer.py`，`_build_style_timeline`）：
- 把歌曲分成约 8 秒的段，每段独立分类
- 相邻相同风格合并，输出 `style_timeline` 列表
- 前端每帧查 timeline，风格变化时切换装饰线预设

---

## 15. 重拍交叉装饰线（Cross Markers）

**设计**：onset 强度前 20% 的音符背后出现两根从判定线两端延伸的射线，交叉点跟随音符下落。

**后端**：`chart_builder.py` 计算 `crossMarkers` 列表，写入 `meta.crossMarkers`。

**前端**：
- 从判定线两端 `(±lineLen/2, 0)` 出发，穿过音符位置延伸 `2*lineLen`
- 命中时：金色爆炸光环 + 双圆环扩散，350ms 消失
- Miss 时：800ms 缓慢淡出

**调试过程**：
- 交叉点偏左/偏右 → 原因是 `noteX` 用了 `lineLen` 而音符渲染用 `visibleLineLen` → 统一用 `visibleLineLen`
- `above` 方向未考虑 → 通过 `line.notes.find()` 获取对应音符的 `above` 属性

---

## 16. 副歌检测

**新增**（`analyzer.py`，`_detect_chorus`）：
1. 把音频切成 4 秒段，提取 chroma + MFCC 特征向量
2. 计算自相似矩阵，得到每段的重复度分数
3. 结合 RMS 能量分数（60% 重复 + 40% 能量）
4. 滑动窗口找最高分的连续段

**AT 模式**：固定窗口为歌曲 50% 时长，在所有起始位置中找能量+重复度最高的段。

---

## 17. 判定线 Y 坐标限制

将所有 keyframe 的 y 值限制在 `[0.35, 0.75]`，防止判定线旋转时音符超出屏幕可点击范围。

---

## 18. 性能优化

**问题**：交叉线集中出现时渲染卡顿（主要原因是 `shadowBlur` 开销）。

**优化措施**：
- bgParticles 完全去除
- Cross markers 每帧只渲染最近的 3 个 pending + 所有 resolved
- `shadowBlur` 只在音符距判定线 200px 以内时开启
- 两根射线合并为单次 `beginPath/stroke`

---

## 19. Git 仓库与上传

- 在 `vibecoding_project` 目录初始化 git 仓库，创建 `lllx` 分支
- 删除子目录中的嵌套 `.git` 文件夹
- 添加 `version2/melody`、`melody-generator`、所有音乐文件
- 强制推送到 `https://github.com/Yin1814616/melody.git` 的 `lllx` 分支

---

## 文件变更汇总

| 文件 | 主要改动 |
|------|---------|
| `melody-generator/analyzer.py` | 首拍修正、副歌检测、风格分类、风格时间轴 |
| `melody-generator/chart_builder.py` | EZ/HD/IN/AT 谱面生成逻辑、cross markers、keyframe 对齐 |
| `melody-generator/main.py` | CORS 配置、difficulty 传参 |
| `version2/melody/src/game/renderer.ts` | Hold 裁剪、Drag 重设计、ghost lines、cross markers、beat pulse、背景闪光、性能优化 |
| `version2/melody/src/game/engine.ts` | Drag 自动触发、beat pulse、cross marker 触发 |
| `version2/melody/src/game/judgeSystem.ts` | 清理重复导出 |
| `version2/melody/src/game/types.ts` | ChartData meta 扩展字段 |
| `version2/melody/src/pages/Play.tsx` | style/styleTimeline/crossMarkers 初始化 |
| `version2/melody/src/index.css` | @import 移至顶部 |
| `version2/melody/vite.config.ts` | 移除问题插件，添加 path alias |
