# Tasks

## 阶段 1–5 — 基础搭建至测试体系（已完成 ✅）

> 详见 PROJECT_CONTEXT.md 阶段 1–5 详情。
> - 阶段 1: 基础搭建 (Next.js + Prisma + Novel CRUD)
> - 阶段 2: 角色系统
> - 阶段 3: 世界观 + 大纲 + 时间线
> - 阶段 4: UI/UX 架构重构 (深色模式/图谱/动画/批量操作/导入导出)
> - 阶段 5: 测试体系 (Vitest + 31 用例)

---

## 阶段 6 — AI 写作平台升级（已完成 ✅，2026-06-02）

### 6A 卷 + 章节重构
- [x] Volume 数据模型 + 数据库迁移（三步法）
- [x] Volume CRUD API（3 条路由：嵌套+扁平）
- [x] Volume 重排序 API（PUT /api/novels/[id]/volumes/reorder）
- [x] Chapter 模型扩展（volumeId 必填 / targetWordCount / status）
- [x] 数据迁移：创建默认卷 + 分配章节
- [x] 章节列表页按卷分组显示
- [x] 卷创建/编辑页面
- [x] 章节创建/编辑页新增卷选择器 + 目标字数
- [x] 章节详情页新增卷面包屑

### 6B 创作中心 + Markdown 编辑器
- [x] 安装 @uiw/react-md-editor + react-markdown
- [x] MarkdownEditor 组件（next/dynamic + SSR 兼容 + nohighlight）
- [x] useAutoSave Hook（3 秒防抖 + 失焦保存 + localStorage 草稿备份）
- [x] EditorToolbar 组件（字数/段落/阅读时间 + 保存状态 + 全屏/专注）
- [x] StructureTree 组件（卷/章树 + 折叠 + 点击内联加载 + 拖拽排序）
- [x] InfoPanel 组件（角色/地点/事件 Tab + 真实数据加载）
- [x] WritingLayout 组件（三面板 + 独立折叠按钮）
- [x] 创作中心主页（三面板 + 欢迎引导 + URL 深链接）
- [x] 章节目标字数 + 进度条
- [x] MarkdownContent 组件（react-markdown 富文本渲染）

### 6C 地点 + 组织实体
- [x] Location 数据模型 + CRUD API（5 条路由）
- [x] Organization 数据模型 + CRUD API（5 条路由）
- [x] 地点列表/新建/详情/编辑页（4 页）
- [x] 组织列表/新建/详情/编辑页（4 页）
- [x] 仪表盘扩展为 6 张统计卡片
- [x] 侧边栏新增地点/组织导航
- [x] 导出 API 包含 locations/organizations

### 7A AI 分析 Pipeline
- [x] lib/ai.ts：OpenAI 兼容 API 配置 + Prompt Engineering
- [x] PendingConfirmation 数据模型
- [x] POST /api/novels/[id]/analyze（触发 AI 分析）
- [x] GET /api/novels/[id]/pending（待确认列表 + 筛选）
- [x] PUT /api/pending/[id]（确认/拒绝/合并 + 创建实际实体）
- [x] PendingCard 组件（8 种类型渲染 + 操作按钮）
- [x] 待确认区页面（筛选栏 + 空状态 + 批量操作）
- [x] AI 分析按钮（工具栏集成 + 结果提示 + 跳转待确认区）
- [x] API 密钥可视化弹窗（data/settings.json 存储）
- [x] 特征去重（确认时自动检测已有标签）
- [x] AI 冲突检测增强（5 种冲突类型 + 已有设定对比）
- [x] 侧边栏待确认徽章

### 7B 写作统计 + 增强
- [x] 写作统计仪表盘（总字数/各卷分布/章节详情表）
- [x] 章节详情页 AI 引用卡片
- [x] 章节阅读页 Markdown 渲染

---

## 阶段 7C — 多 Provider + AI 润色（已完成 ✅，2026-06-03）

### 多 AI Provider 支持
- [x] Provider 预设表（DeepSeek / Agnes AI / OpenAI / 自定义）
- [x] Provider 下拉选择器（选择后自动填入 Base URL + Model）
- [x] 多 Provider Key 独立存储（settings.json providers 字段）
- [x] 切换 Provider 时自动加载对应 Key
- [x] 向后兼容旧版 settings.json 格式
- [x] Bug 修复：模块级 const 缓存导致配置不更新
- [x] Bug 修复：配置优先级（provider > env > legacy > default）
- [x] Bug 修复：API 响应格式不匹配（cfg.configured → cfg.providers[active].configured）

### AI 润色功能
- [x] `lib/ai.ts` 新增 `polishText()` 函数（temperature 0.7，纯文本输出）
- [x] `POST /api/ai/polish` 润色 API 端点
- [x] `PolishDialog` 组件（原文 vs 润色后对比 + 复制 + 重新润色 + 替换原文）
- [x] `MarkdownEditor` 选区检测（onSelectionChange + requestAnimationFrame）
- [x] `EditorToolbar` "AI 润色"按钮（选中文字时出现）
- [x] 写页面串联完整润色流程

### 代码清理
- [x] 删除 lib/ai.ts 重复的 AnalysisContext 接口
- [x] 清理 API 路由中多余的 process.env 赋值

---

## 阶段 7D — AI 控制台（已完成 ✅，2026-06-05）

### AI 控制台（通用对话）
- [x] `lib/ai.ts` 新增 `chatCompletion()` 通用对话函数
- [x] `POST /api/ai/chat` 通用对话 API 端点
- [x] `AIConsole` 组件：聊天面板（快捷操作 + 消息气泡 + Markdown 渲染）
- [x] `RightPanel` 组件：InfoPanel + AIConsole 双标签
- [x] `WritingLayout` 支持自定义 `rightPanel` prop
- [x] `EditorToolbar` "AI" 切换按钮（常驻显示）
- [x] `write/page.tsx` 接入 AI 控制台

### 旧代码清理
- [x] 删除 `PolishDialog.tsx`
- [x] 删除 `/api/ai/polish/route.ts`
- [x] 删除 `lib/ai.ts` 的 `polishText()`

---

## 阶段 7E — AI 编辑能力增强（已完成 ✅，2026-06-05）

### 完整章节上下文
- [x] `getChapterContext()` 智能截取（≤12000字全文，>12000字首8000+尾4000）
- [x] System Prompt 新增"编辑任务要求"和"操作标记"两段指令

### AI 操作标记系统
- [x] `[操作：替换]` / `[操作：删除]` / `[操作：插入]` 三种标记
- [x] `parseMessage()` 前缀匹配解析标记
- [x] AI 自行判定操作类型 → 前端显示单一"确认"按钮

### 编辑预览与确认
- [x] `EditPreviewDialog` 组件：原文（红色）vs 新文（绿色）对比
- [x] 插入/替换/删除三种模式，删除模式有红色警告
- [x] `cleanEditContent()` 清理 AI 回复中的废话前缀
- [x] 选区持久化：`onSelectionChange` 加 `if (text)` 守卫

### 调试日志
- [x] `parseMessage` / `handleConfirmPreview` / `handleReplaceSelection` 全链路 console.log

### ⚠️ 已知问题
- [ ] **AI 删除操作不稳定**：浏览器 Console 已加全链路日志，需排查标记解析和选区持久化是否按预期工作

---

## 阶段 8A — Bug 修复与质量提升（已完成 ✅，2026-06-05）

> 通过 10 人视角模拟测试发现并修复 28 个问题。

### P0 — 数据完整性
- [x] 导出 JSON 缺少 locations/organizations（Prisma include 遗漏）
- [x] 导入章节崩溃（缺少必填 volumeId → 添加卷导入 + 默认卷）
- [x] 导入增加标题级去重检测（409 响应）

### P1 — 功能缺陷
- [x] AI world_setting_refs 全链路修复（analyze 插入 + pending 确认 + PendingCard 渲染）
- [x] write/page.tsx AI 编辑功能与 write/[chapterId]/page.tsx 统一
- [x] 跨卷章节拖拽支持（更新 volumeId + 双卷排序）
- [x] 自动保存检查 HTTP 响应状态（`res.ok`）
- [x] PendingCard JSON.parse 异常处理
- [x] 安全中间件（middleware.ts）

### P2 — UI/UX 与性能
- [x] Markdown 编辑器跟随主题颜色模式
- [x] 编辑器高度响应窗口 resize（winHeight + 事件监听）
- [x] 编辑预览弹窗宽度适应窄面板
- [x] 移动端面板底部 TabBar 切换
- [x] 快捷操作"删除文字"不强制选区
- [x] D3 图谱 dataKey 避免不必要重置 + 密集节点动态参数
- [x] AI 聊天 System Prompt 缓存（5 分钟 TTL）
- [x] AI 聊天历史 localStorage 持久化

### P3 — 代码质量
- [x] buildSettingTree 提取为 lib/tree.ts 共享工具
- [x] 移除未使用 zod 依赖
- [x] 清理未使用 import
- [x] 哨兵值详细注释（chapterId: 0）
- [x] AI 错误消息脱敏
- [x] 欢迎页快速创建章节入口
- [x] 修复 2 个原有 TS 错误（EmptyState/InfoPanel）

### ⚠️ AI 编辑已知残留问题

AI 编辑功能目前的工作流程：

```
用户输入 → AI 返回 [操作：xxx] + 【原文】/【替换为】/【说明】
       → parseMessage() 解析标记和分隔符
       → ChatBubble 显示"确认替换/删除/插入"按钮
       → EditPreviewDialog 展示原文(红) vs 新文(绿) 对比
       → 用户确认 → handleConfirmPreview()
       → write/[chapterId]/page.tsx: findTextInContent() 多策略搜索
       → 替换/删除/插入 → 反馈
```

当前存在的风险点：

1. **AI 不输出操作标记**：此时降级为纯聊天模式，用户需手动复制粘贴。已在 AIConsole 中自动检测并隐藏确认按钮。

2. **AI 改写/总结原文而非逐字复制**：`findTextInContent` 有 4 层降级匹配（精确 → trim → 首行 → 折叠空白），可处理空白差异，但无法处理语义改写。需要在 System Prompt 中反复强调逐字复制。已添加多处 ⚠️ 警告。

3. **跨页面 AI 编辑体验不一致**：`write/page.tsx`（概览入口）和 `write/[chapterId]/page.tsx`（直接入口）现已统一实现，但建议后续提取为 `useAIContentEdit` Hook 彻底消除重复。

4. **删除操作的用户心智模型**：用户输入"删掉开头那段" → AI 需要在全文找到"开头那段" → 用【原文】返回 → 前端搜索匹配。如果 AI 找错了段落，用户看到预览弹窗的红色原文应该能发现。这是一个"AI 定位 + 人确认"的设计。

---

## 阶段 8B — 测试补充与 AI 自动化（下一阶段 🔴）

### 8B.1 API 测试补充
- [ ] AI Chat API 测试（含操作标记解析）
- [ ] Volume / Location / Organization API 测试
- [ ] AI 分析 API Mock 测试
- [ ] PendingConfirmation 流程测试

### 8B.2 组件测试补充
- [ ] AIConsole parseMessage 单元测试
- [ ] AIConsole EditPreviewDialog 交互测试
- [ ] StructureTree 渲染 + 拖拽测试
- [ ] PendingCard 各类型渲染测试

### 8B.3 AI 自动化
- [ ] 章节保存后自动触发 AI 分析
- [ ] 分析状态 Toast 通知

---

## 阶段 9 — 进阶功能（待定）

### 9.1 角色出场统计
- [ ] ChapterMention 数据模型
- [ ] 角色详情页显示关联章节列表
- [ ] 地点/组织引用查询

### 9.2 数据质量
- [ ] 导入去重检测（基于标题 + 数据指纹）
- [ ] 自动备份机制（定时 + beforeunload 提醒）

### 9.3 性能与体验
- [ ] 代码高亮恢复（Turbopack 兼容方案）
- [ ] 图谱 label 碰撞检测（>30 角色时）
- [ ] Bundle 分析 + next/dynamic 懒加载优化
- [ ] 移动端写作体验优化
- [ ] TypeScript 严格模式 + 现有错误修复

### 9.4 长期规划
- [ ] 用户认证系统
- [ ] 版本历史与回滚
- [ ] 多设备同步
