# 本次会话更新记录

## melody-generator / analyzer.py

### 新增：首拍检测修正（`_fix_first_beat`）

Beat tracker（beat-this / beatnet / madmom / librosa）通常需要几拍才能"锁定"节奏，导致第一拍漏检。

**修复逻辑：**
1. 计算 RMS，找到音频中第一个有实质内容的帧（高于非零 RMS 的第 10 百分位）
2. 若 `beats[0]` 距离第一个有效帧超过半个拍间隔，说明 tracker 漏掉了开头的若干拍
3. 用中位拍间隔向前外推，补全缺失的拍点，只保留落在音频开始之后的部分

调用位置：`analyze_audio()` 中，所有 beat source 分支之后、BPM 估算之前。

---

## melody-generator / chart_builder.py（EZ 模式）

### 1. Hold-Hold 不重叠

当所有 EZ lane（`-0.3 / 0.0 / 0.3`）都被 hold 占用时，新音符自动降级为 `tap` 或 `drag`（不占 lane），避免强行叠放。

### 2. 每 4 次重音才换轨道

新增 `downbeat_count`（重音计数器）和 `last_lane_change_db`（各音符类型上次换轨时的重音序号）。

换轨条件：`is_db AND downbeat_count - last_lane_change_db[type] >= 4`

即每种音符类型每隔 4 个小节才允许换轨，谱面视觉上更稳定。

### 3. Hold 随机转为连续 Drag 序列（40% 概率）

当 `_pick_note_type` 选出 `hold` 时，有 40% 概率将其转换为连续 drag：

- 第一个 drag 放在当前拍，`holdTime = max(半拍, hold时长/2)`
- 后续拍（在原 hold 时长范围内）存入 `drag_sequence` 字典
- 迭代到对应拍时，直接取出并放置同轨道的 drag，跳过普通音符选择逻辑
- 连续 drag 不占用 `active_holds`（不阻塞 lane），也遵循 4 重音换轨规则
