# Novel Studio Project Context

## 当前进度

### 阶段 1 — 基础搭建 ✅（2026-05-24）
- Next.js 16 项目初始化
- TypeScript + TailwindCSS v4 配置
- Prisma 7 + PostgreSQL 连接（Prisma Dev 本地数据库）
- Novel 数据模型设计与 CRUD API
- 小说列表页 + 创建/编辑页 + 完整边界处理

### 阶段 2 — 角色系统 ✅（2026-05-25）
- Character 数据模型 + CRUD API
- 角色列表/详情/创建/编辑页
- 导航流优化（列表 → 详情 → 角色管理）

### 阶段 3 — 世界观 + 大纲 + 时间线 ✅（2026-05-25）
- WorldSetting 数据模型（邻接表树形结构）
- Chapter 数据模型（order 字段排序）
- TimelineEvent 数据模型
- 三个模块的 CRUD API + 仪表盘四模块一览

### 阶段 4–4.9 — 产品级 UI/UX + 批量操作 + 启动优化 ✅（2026-05-25~26）
- 深色模式系统 + 侧边栏导航布局
- 角色关系图谱（D3-force SVG）+ 世界观树状视图 + CSS 垂直时间线
- 页面过渡动画 + 骨架屏 + 空状态
- 移动端响应式 + 全局/小说两级错误边界 + 键盘快捷键
- CharacterRelation 数据模型 + 产品审查与体验优化
- 时间线排序重构 + 年号/纪元系统
- UI 原子标准化 + 首页改版 + 仪表盘重设计
- 加载状态体系 + 章节阅读器优化 + D3 图谱可缩放
- 数据导出/导入系统 + 批量删除系统 + 一键启动

### 阶段 5 — 测试体系 ✅（2026-05-26）
- Vitest + React Testing Library 31 个测试用例

### 阶段 6 — AI 写作平台升级 ✅（2026-06-02）

#### 6A — 卷 + 章节重构
- Volume 数据模型（小说 → 卷 → 章节二级结构）
- Volume CRUD API（嵌套+扁平混合路由）
- Chapter 模型扩展（volumeId 必填、targetWordCount、status）
- 数据迁移：为已有小说创建默认卷，分配章节
- 章节列表按卷分组显示
- 卷创建/编辑页面 + 章节表单新增卷选择器

#### 6B — 创作中心 + Markdown 编辑器
- 三面板写作布局（WritingLayout：结构树 + 编辑器 + 信息面板）
- @uiw/react-md-editor/nohighlight 集成（Turbopack 兼容）
- 自动保存系统：3 秒防抖 + 失焦保存 + localStorage 草稿备份
- 全屏写作模式 + 专注写作模式（Zen Mode）
- 编辑器工具栏：字数/段落/阅读时间 + 保存状态指示
- 章节目标字数 + 实时进度条
- 结构树（StructureTree）：卷/章折叠展开 + 点击内联加载（无页面跳转）
- 拖拽排序：章节 + 卷均支持 HTML5 Drag & Drop，乐观更新 + API 持久化
- MarkdownContent 组件：章节阅读页用 react-markdown 渲染富文本

#### 6C — 地点 + 组织实体
- Location 数据模型 + CRUD API + 4 页面（列表/新建/详情/编辑）
- Organization 数据模型 + CRUD API + 4 页面
- 仪表盘扩展为 6 张统计卡片
- 侧边栏新增地点/组织导航

#### 7A — AI 分析 Pipeline
- `lib/ai.ts`：OpenAI 兼容接口配置（deepseek/gpt/claude），Prompt Engineering
- `POST /api/novels/[id]/analyze`：触发 AI 分析（8 种提取类型）
- PendingConfirmation 数据模型：AI 安全沙箱（AI 不直接写入业务数据库）
- 待确认区页面（PendingCard + 筛选 + 确认/拒绝/合并）
- 特征去重：确认时自动检测已有标签，重复则跳过
- API 密钥可视化配置弹窗（保存到 data/settings.json）
- 侧边栏待确认徽章（实时计数）
- AI 冲突检测增强：5 种冲突类型 + 已有设定对比显示

#### 7B — 写作统计 + 信息面板
- 写作统计仪表盘（总字数 / 各卷分布 / 章节详情表 / 目标进度）
- InfoPanel 显示真实数据（角色/地点/事件列表，可点击跳转）
- 章节详情页 AI 引用卡片（显示本章待确认项摘要）

### 阶段 7C — 多 Provider 支持 + AI 润色 ✅（2026-06-03）

#### 多 AI Provider 支持
- Agnes AI provider 预设（base: `https://apihub.agnes-ai.com/v1`, model: `agnes-2.0-flash`）
- OpenAI provider 预设（base: `https://api.openai.com/v1`, model: `gpt-4o`）
- 自定义 Provider 选项（手动输入 base/model）
- Provider 下拉框选择后自动填入 Base URL 和 Model
- **多 Provider Key 独立存储**：每个 provider 记住自己的 Key，切换时自动加载，无需重新输入
- settings.json 新格式：`{ AI_PROVIDER, providers: { deepseek: {key, base, model}, ... } }`
- 向后兼容旧格式（`AI_API_KEY` 顶层字段仍能读取）

#### AI 润色功能
- `POST /api/ai/polish`：润色 API 端点
- `lib/ai.ts` 新增 `polishText()`：temperature 0.7，纯文本输出
- `PolishDialog` 组件：原文 vs 润色后左右对比 + 复制 + 重新润色 + 替换原文
- `MarkdownEditor` 选区检测：`onSelectionChange` 回调 + `requestAnimationFrame` 延迟防竞态
- `EditorToolbar` 新增"AI 润色"按钮（仅选中文字时显示）
- 写页面串联完整润色流程

#### Bug 修复
- **模块级 const 缓存陷阱**：`getAIConfig()` 原先用模块顶层 const 存配置，用户保存 Key 后不会更新。改为函数体内动态读取。
- **API 响应格式不匹配**：多 provider 改造后 GET `/api/settings/ai-key` 返回格式从 `{ configured }` 变为 `{ active, providers }`，修复写页面检查逻辑。
- **配置优先级修正**：per-provider 配置优先级提到 env var 前面，避免多 provider 场景下拿错 Key。
- **删除 lib/ai.ts 重复的 AnalysisContext 接口**

### 阶段 7D-7E — AI 控制台（通用对话 + 编辑能力） ✅（2026-06-05）

#### 7D — AI 控制台
- 右面板新增 "AI" 标签：通用 AI 对话面板（AIConsole 组件）
- `POST /api/ai/chat`：通用对话 API 端点，服务端构建 System Prompt 注入小说上下文
- `lib/ai.ts` 新增 `chatCompletion()`：接收消息数组，调用 AI API
- 快捷操作：润色选中、情节建议、修改段落、查找角色、删除选中
- 消息历史：会话内保留（不持久化），最近 10 条作为上下文
- AI 回复 Markdown 渲染 + 复制/插入到文末/替换选中
- RightPanel 组件：InfoPanel + AIConsole 双标签切换（display 切换保留聊天状态）
- 工具栏按钮改为 "AI" 切换按钮（常驻显示，选中文字时标"(已选中)"）

#### 7E — AI 编辑能力增强
- **完整章节上下文**：`getChapterContext()` 智能截取——≤12000字全文，>12000字送首8000+尾4000
- **AI 操作标记**：`[操作：替换]` / `[操作：删除]` / `[操作：插入]` 三种标记，AI 自行判定操作类型
- **单一确认按钮**：前端解析标记后只显示一个"确认替换/删除/插入"按钮（而非三个）
- **编辑预览弹窗**：EditPreviewDialog —— 原文（红色）vs 新文（绿色），确认/取消
- **防废话泄漏**：`cleanEditContent()` 清理 AI 回复中的"好的"、"以下是"等前缀
- **选区持久化**：`onSelectionChange` 加 `if (text)` 守卫，失焦时不清空选区状态
- **调试日志**：`parseMessage` / `handleConfirmPreview` / `handleReplaceSelection` 全链路 log

#### 旧代码清理
- 删除 `PolishDialog.tsx` + `/api/ai/polish/route.ts` + `polishText()`
- 润色功能由 AI 控制台通用对话替代

### 阶段 8A — Bug 修复与质量提升 ✅（2026-06-05）

> 通过 10 人视角模拟测试发现并修复 28 个问题，覆盖数据完整性、功能缺陷、UI/UX、安全、代码质量。

#### P0 — 数据完整性（严重）
- **导出 JSON 缺少 locations/organizations**：`export/route.ts` Prisma include 遗漏两表，导致导出的 JSON 中这两类数据为 `undefined`。已补全。
- **导入章节崩溃**：`import/route.ts` 创建章节时缺少必填字段 `volumeId`，导致 Prisma 外键约束错误。已添加卷导入逻辑 + 默认卷兜底。
- **导入增加去重检测**：同名小说重复导入时返回 409 提示。

#### P1 — 功能缺陷（重要）
- **AI world_setting_refs 全链路修复**：analyze → PendingConfirmation 插入 → 待确认区渲染 → 确认创建世界观条目。之前 AI 提取的世界观引用被静默丢弃。
- **写页面 AI 编辑功能统一**：`write/page.tsx` 的 `handleReplaceSelection` 签名与 AIConsole 调用不匹配（只接受一个参数，忽略 `originalText`），导致内容驱动的替换永远返回失败。已与 `write/[chapterId]/page.tsx` 统一实现，包括 `findTextInContent` 多策略匹配。
- **跨卷章节拖拽**：之前从卷 A 拖章节到卷 B 静默失败。已支持跨卷移动（更新 volumeId + 排序）。
- **自动保存可靠性**：`doSave()` 原本不检查 HTTP 响应状态，服务端 500 也显示"已保存"。已增加 `res.ok` 检查。
- **PendingCard 健壮性**：`JSON.parse(item.data)` 无 try-catch，损坏数据导致白屏。已增加异常处理。
- **安全中间件**：添加 `middleware.ts`，设置安全头部（X-Content-Type-Options、X-Frame-Options 等）。

#### P2 — UI/UX 与性能（中等）
- **Markdown 编辑器跟随主题**：原来是硬编码 `data-color-mode="dark"`，现读取 localStorage 主题设置。
- **编辑器高度响应 resize**：添加 `winHeight` 状态 + resize 事件监听，替换静态 `window.innerHeight`。
- **编辑预览弹窗宽度**：`max-width` 从固定 340px 改为 `min(340px, calc(100vw - 16px))`，适应窄面板。
- **移动端面板切换**：WritingLayout 添加底部标签栏（结构/编辑/信息），<md 屏幕可用。
- **快捷操作"删除文字"不需要选区**：改为始终显示，无选区时发送通用提示。
- **D3 图谱稳定性**：用 `dataKey` 比对避免相同数据触发不必要的重新模拟；密集节点时增加力距离和排斥力，缩小节点和字体。
- **AI 聊天 System Prompt 缓存**：5 分钟 TTL 的 Map 缓存，避免每次消息都查询 8 次数据库。
- **AI 聊天历史持久化**：localStorage 按 `novelId-chapterId` 存储最近 20 条消息。

#### P3 — 代码质量（轻微）
- **`buildSettingTree` 提取为共享工具**：新增 `lib/tree.ts`，更新 WorldTreeView 和 markdown 导出使用。
- **移除未使用依赖**：`zod` 未被任何文件导入，已从 package.json 删除。
- **清理未使用 import**：`write/[chapterId]/page.tsx` 的 `notFound`，`write/page.tsx` 的 `useRouter`。
- **哨兵值注释**：StructureTree 中 `chapterId: 0` 表示拖拽卷的逻辑已加详细注释。
- **错误消息脱敏**：AI API 错误不再暴露原始响应体给前端。
- **欢迎页快速创建入口**：WelcomePlaceholder 添加"快速创建第一章"按钮。
- **修复 2 个原有 TS 错误**：EmptyState 添加 children prop，InfoPanel EntityItem 添加 title 字段。

## 架构决策（新增）

- **通用对话 vs 专用端点**：用一条 `/api/ai/chat` 替代 `/api/ai/polish`，AI 通过 `[操作：xxx]` 标记自行判定操作类型。通用端点更灵活——新增能力不需要新增路由。
- **System Prompt 服务端构建**：AI 控制台的 System Prompt 在 API Route 中动态构建（注入小说/章节/角色/地点等上下文），而非在前端构建。原因：① 避免暴露数据库结构 ② Prisma 查询速度快 ③ 前端保持轻量
- **分析 vs 对话分离**：AI 分析（analyze）使用独立的 System Prompt + `response_format: json_object`，AI 对话（chat）使用自由文本。两条独立的 API 路由，不同的 temperature（0.3 vs 0.7）。
- **AI 决定操作类型，人做最终确认**：AI 回复第一行带操作标记 → 前端解析后显示单一确认按钮 → 预览弹窗 → 用户确认。这是一种"人机协作"设计——AI 有自主判断力，但最终决策权在人。
- **聊天历史不持久化**：MVP 阶段仅在内存中保留，切换章节后清空。如需持久化，可后续加 `ChatHistory` 表。
- **智能截取策略**：章节内容 ≤12000字全文发送，>12000字发送首尾（用户通常在末尾写作）。兼顾 AI 上下文质量和 token 成本。
- **选区持久化**：用户点击 AI 控制台时编辑器失焦会清空 textarea 选区，故 `onSelectionChange` 仅在有效选区时更新状态，避免选择位置被重置为 0。

- **多 Provider Key 存储**：每个 provider 的 key/base/model 独立存储在 `settings.json` 的 `providers[providerKey]` 下，切换即加载。活跃 provider 由 `AI_PROVIDER` 字段标识。
- **向后兼容策略**：`getAIConfig()` 读取优先级为 `providers[active] > process.env > 旧格式顶层 > 默认值`，旧版配置无需迁移即可正常工作。
- **润色 vs 分析分离**：`polishText()` 和 `analyzeChapterContent()` 是两个独立函数，不同 temperature、不同 prompt、不同输出格式。API 端点也分开（`/api/ai/polish` vs `/api/novels/[id]/analyze`）。
- **选区检测延迟**：使用 `requestAnimationFrame` 包裹选区读取，因为 `mouseup` 事件触发时浏览器可能尚未完成选区更新。
- **Provider 预设仅用于 UI**：`lib/ai.ts` 不依赖 provider 概念，只读 baseUrl + model + key。Provider 预设是纯 UI 层的便利功能。
- **润色重试机制**：temperature 0.7 保证每次润色结果不同，用户可反复刷新直到满意。

### 阶段 8A 新增架构决策

- **双写页面统一策略**：`write/page.tsx` 和 `write/[chapterId]/page.tsx` 存在功能不一致（前者是"概览+选择"入口，后者是"直接编辑"入口）。核心 AI 编辑逻辑（`findTextInContent`、`handleReplaceSelection`、`handleInsertText`）必须保持一致。后续可考虑提取为自定义 Hook。
- **AI 编辑双协议设计**：内容驱动（content-driven）替代选区驱动（selection-driven）。AI 通过【原文】标记定位要修改的文本，前端用多策略匹配（精确→trim→首行→折叠空白）搜索定位。选区仅作为辅助参考。这解决了"AI 定位到的文字与编辑器当前内容有细微空白差异"的容错问题。
- **System Prompt 缓存策略**：5 分钟 TTL 的 Map 缓存，仅当没有实时编辑器内容时启用。有未保存草稿时不走缓存（因为用户可能正在输入新角色但未保存）。这是一种考虑"数据新鲜度 vs 性能"的折中。
- **导入幂等性**：标题级去重检测（409 响应），避免重复导入创建重复数据。这是最简实现——后续可升级为内容指纹去重。
- **安全最小化原则**：单用户桌面工具不引入认证系统，但添加了 HTTP 安全头部（X-Content-Type-Options、X-Frame-Options 等）和 API 错误消息脱敏，做到"不引入复杂度，但不留明显漏洞"。
- **移动端适配策略**：桌面端三面板并排，移动端底部 TabBar 单面板切换。不做响应式布局的"缩水版"，而是为移动端设计独立的交互模式。
- **D3 模拟稳定性**：用数据指纹（dataKey）比较避免相同数据触发模拟重置；密集节点动态调整力参数（距离、排斥力、节点大小、字体大小）。

## 数据库表（12 张）

| 表名 | 说明 | 新增/已有 |
|------|------|---------|
| Novel | 小说主表 | 已有 |
| Volume | 卷（小说 → 卷 → 章节二级结构） | 阶段6 |
| Chapter | 章节（新增 volumeId/targetWordCount/status） | 已改 |
| Character | 角色 | 已有 |
| CharacterRelation | 角色关系（显式中间表） | 已有 |
| Location | 地点（城市/建筑/自然/领域） | 阶段6 |
| Organization | 组织（势力/王国/公会/家族） | 阶段6 |
| WorldSetting | 世界观（邻接表树形结构） | 已有 |
| Timeline | 年号/纪元 | 已有 |
| TimelineEvent | 时间线事件 | 已有 |
| PendingConfirmation | AI 待确认项（安全沙箱） | 阶段7A |

## API 路由结构（35 条路由）

新增路由（阶段 7D）：
```
/api/ai/chat                           → POST (通用 AI 对话)
```

已删除路由：
```
/api/ai/polish                         → 已删除（被 /api/ai/chat 替代）
```

已有路由汇总：
```
/api/novels                           → GET/POST
/api/novels/[id]                      → GET/PUT/DELETE
/api/novels/import                    → POST
/api/novels/[id]/volumes              → GET/POST
/api/volumes/[id]                     → GET/PUT/DELETE
/api/novels/[id]/volumes/reorder      → PUT
/api/novels/[id]/chapters             → GET/POST
/api/chapters/[id]                    → GET/PUT/DELETE
/api/chapters/batch                   → DELETE
/api/novels/[id]/chapters/reorder     → PUT
/api/novels/[id]/characters           → GET/POST
/api/characters/[id]                  → GET/PUT/DELETE
/api/characters/batch                 → DELETE
/api/novels/[id]/locations            → GET/POST
/api/locations/[id]                   → GET/PUT/DELETE
/api/novels/[id]/organizations        → GET/POST
/api/organizations/[id]               → GET/PUT/DELETE
/api/novels/[id]/world-settings       → GET/POST
/api/world-settings/[id]              → GET/PUT/DELETE
/api/world-settings/batch             → DELETE
/api/novels/[id]/timelines            → GET/POST
/api/timelines/[id]                   → GET/PUT/DELETE
/api/novels/[id]/timeline-events      → GET/POST
/api/timeline-events/[id]             → GET/PUT/DELETE
/api/timeline-events/batch            → DELETE
/api/novels/[id]/character-relations  → GET/POST
/api/character-relations/[id]         → GET/PUT/DELETE
/api/novels/[id]/export               → GET (JSON)
/api/novels/[id]/export/markdown      → GET (Markdown)
/api/novels/[id]/analyze              → POST (AI 分析)
/api/novels/[id]/pending              → GET (待确认列表)
/api/pending/[id]                     → PUT (确认/拒绝)
/api/settings/ai-key                  → GET/POST/DELETE (密钥管理)
```

## 前端页面（49 页）

新增页面（阶段 7C）：无（纯功能增强，不新增页面）

## 共享组件（31 个 + 新增文件）

| 组件/文件 | 说明 | 阶段 |
|-----------|------|------|
| AIConsole | AI 对话面板（聊天+快捷操作+Markdown渲染+插入/替换+历史持久化） | 7D→8A 增强 |
| RightPanel | 右面板标签包装器（信息/AI 双标签切换） | **7D** |
| WritingLayout | 三面板布局（桌面端并排 + 移动端 TabBar） | 6B→8A 增强 |
| ~~PolishDialog~~ | ~~AI 润色弹窗~~ → 已删除，功能合并到 AIConsole | ~~7C~~ |
| ApiKeyDialog | API 密钥配置弹窗（多 provider 切换） | 7A→7C 增强 |
| MarkdownEditor | MD 编辑器（选区检测 + 主题跟随 + resize 响应） | 6B→8A 增强 |
| EditorToolbar | 工具栏（AI 助手切换按钮） | 6B→7D 增强 |
| StructureTree | 结构树（拖拽排序 + 跨卷移动） | 6B→8A 增强 |
| CharacterGraph | D3 力导向图谱（数据指纹去重 + 密集节点优化） | 4→8A 增强 |
| PendingCard | 待确认卡片（JSON 异常处理 + WORLD_SETTING_REF 渲染） | 7A→8A 增强 |
| EmptyState | 空状态组件（新增 children prop） | 8A 修复 |
| `middleware.ts` | 全局安全中间件（安全头部 + API 同源限制） | **8A 新增** |
| `lib/tree.ts` | 扁平列表→树形结构通用工具 | **8A 新增** |

## 当前存在的问题（阶段 8A 后更新）

### AI 编辑相关（已知残留问题）
1. **AI 操作标记格式不稳定**：虽然 `parseMessage` 有多层降级提取（代码块→引用块→原文标记），但 AI 仍可能输出不符合预期的格式。当 AI 不输出操作标记时，聊天显示正常但无法触发编辑预览，需手动降级为纯聊天模式。
2. **AI 编辑删除场景依赖 AI 精确复制原文**：`findTextInContent` 的多策略匹配（精确→trim→首行→折叠空白）能处理大部分空白差异，但如果 AI 改写/总结了原文（而非逐字复制），匹配仍会失败。需要在 System Prompt 中反复强调"逐字复制"的重要性。

### 功能增强待办
3. **AI 分析需手动触发**：尚未实现保存后自动分析，需手动点击按钮。自动分析可显著提升 AI 工作流的流畅度。
4. **无自动备份**：导出为手动触发，无定时备份机制。对于长篇小说创作工具，数据安全保障不足。
5. **Markdown 无代码高亮**：使用 `@uiw/react-md-editor/nohighlight` 版本规避 Turbopack 兼容问题，代码块无语法着色。
6. **AI 控制台在窄面板中体验受限**：280px 宽度下 Markdown 渲染长文本难以阅读，建议未来支持弹出独立窗口。

### 测试与质量
7. **测试覆盖不足**：阶段 6-8 新增的 AI Chat、AIConsole（parseMessage）、分析 Pipeline、导入导出等模块均无测试。需要至少为关键路径（parseMessage、findTextInContent、导入去重）补充单元测试。
8. **DashboardSections 组件**：已弃用但保留在代码库中，后续可清理。

### 性能优化空间
9. **图谱大数据量**：>30 角色时节点标签仍可能重叠（已通过动态参数改善但未根治）。
10. **AI 聊天无流式输出**：当前等待完整响应后一次性渲染，大段文本时用户等待感明显。

## 下一步开发目标

按优先级排序：

1. **阶段 8B — 测试补充与 AI 自动化**（下一阶段优先 🔴）
   - `findTextInContent` 多策略匹配单元测试
   - `parseMessage` 单元测试（正常/降级/边界）
   - AIConsole EditPreviewDialog 交互测试
   - AI Chat API 集成测试
   - PendingConfirmation 流程测试
   - 导入/导出端到端测试

2. **阶段 9A — AI 编辑可靠性增强**
   - 增强 `parseMessage` 容错（处理更多 AI 输出变体）
   - AI 未输出操作标记时的手动降级方案
   - 操作成功/失败 Toast 反馈（当前仅行内提示）
   - 删除/替换后自动清空过期选区状态

3. **阶段 9B — 自动化与体验优化**
   - 章节保存后自动触发 AI 分析
   - Markdown 代码高亮恢复（Turbopack 兼容方案）
   - AI 流式输出（SSE）
   - AI 控制台独立弹出窗口

4. **阶段 9C — 数据质量与高级功能**
   - 角色出场统计（ChapterMention 数据模型）
   - 导入内容指纹去重（升级当前标题级检测）
   - 自动备份机制
   - 图谱 label 碰撞检测（力导向 + 避让算法）

5. **长期规划**
   - 用户认证系统
   - 版本历史与回滚
   - 多设备同步
