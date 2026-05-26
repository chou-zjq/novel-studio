# Novel Studio Project Context

## 当前进度

### 阶段 1 — 基础搭建 ✅（2026-05-24）
- Next.js 16 项目初始化
- TypeScript + TailwindCSS v4 配置
- Prisma 7 + PostgreSQL 连接（Prisma Dev 本地数据库）
- Novel 数据模型设计与 CRUD API
- 小说列表页（Server Component）
- 创建/编辑页（Client Component）
- 完整的边界处理（404、400、空状态）

### 阶段 2 — 角色系统 ✅（2026-05-25）
- Character 数据模型（name, personalityTags, backstory, novelId FK）
- Character CRUD API（嵌套路由 + 独立路由混合设计）
- 小说详情页（Server Component）
- 角色添加/编辑页（Client Component）
- 导航流优化（列表 → 详情 → 角色管理）

### 阶段 3 — 世界观 + 大纲 + 时间线 ✅（2026-05-25）
- WorldSetting 数据模型（邻接表树形结构，parentId 自引用 + onDelete: SetNull）
- Chapter 数据模型（order 字段排序）
- TimelineEvent 数据模型（初版 eventTime 字符串存储相对时间）
- 三个模块的 CRUD API（6 条路由，含完整的 404/400 边界处理）
- 小说详情页升级为创作仪表盘（四模块一览）
- 世界观设定支持树形渲染（递归缩进，父级选择器）

### 阶段 4 — 产品级 UI/UX 架构重构 ✅（2026-05-25）
- 深色模式系统（CSS 变量 + React Context + FOUC 防护）
- 侧边栏导航布局 + 独立模块页面（5 个模块各自独立）
- 角色关系图谱（D3-force SVG，点击高亮 + tooltip）
- 世界观树状视图（展开/折叠递归树，面包屑导航）
- CSS 垂直时间线可视化（圆点连线 + 展开/折叠）
- 页面过渡动画（framer-motion template.tsx）
- StaggerList 交错入场列表
- Skeleton 骨架屏 + EmptyState 空状态插画
- 移动端响应式（侧边栏变抽屉 + 遮罩 + 滚动锁定）
- 全局错误边界（global + novel 两级）
- 键盘快捷键（Ctrl+Shift+C/W/O/T/D）
- CharacterRelation 数据模型 + CRUD API
- Character.alignment 字段（阵营）

### 阶段 4.5 — 产品审查与体验优化 ✅（2026-05-25）
- **统一表单样式系统**：创建 `.form-input` / `.form-textarea` / `.form-select` / `.form-btn-primary` / `.form-btn-danger` / `.form-link` 等 CSS 变量驱动的全局 class，替换 11 个表单页中的硬编码 Tailwind 颜色
- **仪表盘折叠面板**：抽取 `DashboardSections.tsx` 组件，四个模块采用 accordion 折叠模式，避免长篇内容堆叠
- **导航一致性修复**：所有模块（角色、世界观、章节、时间线）创建/编辑/删除后返回来源模块页面，而非仪表盘
- **角色返回按钮**：角色详情页、编辑页、关系页统一添加可见的返回按钮
- **角色关系编辑页面**：新增 `/characters/[charId]/relations/[relationId]/edit/`，修复之前 404 问题
- **自定义关系类型**：角色关系支持预设类型 + 自定义输入，编辑时自动识别预设/自定义
- **角色关系图谱增强**：连线标注关系类型文字，点击角色显示侧边面板（角色信息 + 关系列表），未连接节点半透明
- **统一 UI 细节**：所有模块统一使用 `<EmptyState>`，编辑按钮统一 `<Pencil>` 图标风格

### 阶段 4.6 — 时间线排序重构 ✅（2026-05-25）
- **数据模型变更**：`TimelineEvent.eventTime`（自由文本）→ `year Int` + `month Int?` + `order Int @default(0)`
- **历年表视图**：时间线列表页改造为历年表，按年份分组显示卡片，点击进入该年时间线
- **年内排序**：`?year=` 查询参数筛选年份，年内事件按 `month → order → createdAt` 自动排序
- **表单改造**：创建/编辑事件使用年份数字输入 + 月份下拉（1-12），移除自由文本时间输入
- **详情页适配**：显示 "2024年" + "3月" 标签替代自由文本时间

### 阶段 4.7 — 时间线系统重构：年号 + 统一时间线 ✅（2026-05-25）
- **Timeline 数据模型**（年号/纪元）：id、name、description、order、novelId
- **TimelineEvent.timelineId FK**：事件归属年号，Cascade 删除
- **默认年号迁移**：为每部小说创建"未分类"年号，现有事件自动归入
- **年号管理**：创建/编辑/删除年号，横向标签栏切换筛选
- **统一时间线**：所有年号的事件排在一条 CSS 垂直时间线上，年号变更时插入分隔条
- **全局排序**：`timeline.order → event.year → event.month → event.order → event.createdAt`
- **事件表单**：新增"所属年号"下拉选择器，创建/编辑均可切换年号

### 阶段 4.8 — 产品打磨与体验深化 ✅（2026-05-25）
- **UI 原子标准化**：创建 `BackButton` 统一返回组件（替换 16 个文件中的 3 种不一致风格）；新增 `.btn-primary` / `.btn-ghost` 按钮系统 + `.page-title` / `.section-title` 排版系统；20+ 页面从 `text-2xl font-bold` 迁移到统一 CSS class
- **首页改版**：从简单落地页 → 创作空间（空状态入驻引导 + 最近项目网格 + 模块统计预览）
- **仪表盘重设计**：从 accordion 折叠面板 → 统计卡片（4 卡）+ 按模块最近动态列表，减少操作层级
- **加载状态体系**：创建 `LoadingSkeleton` 组件 + 6 个 `loading.tsx` 文件覆盖关键路由
- **章节阅读器优化**：正文 17px 字号 + `leading-relaxed` + 宽段落间距；新增字数统计
- **D3 图谱可缩放**：安装 `d3-zoom` + `d3-selection`，实现滚轮缩放（0.3x–3x）+ 拖拽平移
- **时间线筛选持久化**：创建/编辑/详情页返回时保留 `?timelineId=` 筛选参数
- **数据导出系统**：JSON 导出（`/api/novels/[id]/export`）+ Markdown 导出（`/api/novels/[id]/export/markdown`），仪表盘按钮入口
- **数据导入系统**：`POST /api/novels/import` + `/novels/import` 页面（文件上传 + 粘贴 JSON），含 ID 重新映射 + 世界观父子关系重建
- **移动端打磨**：侧边栏抽屉添加 slide-in/out + 遮罩 fade 过渡动画；表单控件 `@media (max-width:640px)` 适配大 padding + `1rem` font-size 防 iOS 缩放
- **表单自动聚焦**：7 个创建表单首字段添加 `autoFocus`
- **Bug 修复**：EditRelationForm 缺失 `useRouter()`；timeline-events/new 缺失 `Link` 导入；EmptyState children→action 属性；tsconfig 排除过期迁移脚本

### 阶段 4.9 — 批量操作 + 图谱折叠 + 启动优化 ✅（2026-05-26）
- **批量删除系统**：新建 4 条 `DELETE /api/[resource]/batch` API（角色/章节/时间线事件/世界观），使用 Prisma `deleteMany` 单次 SQL 完成；新建 `BatchActionBar` 共享组件（framer-motion spring 动画 + confirm 防误操作）；4 个列表组件（CharacterListView / ChapterList / TimelineView / WorldTreeView）添加复选框 + 选中高亮 + 浮动操作栏
- **关系图谱折叠**：新建 `CharacterGraphSection` 可折叠包装组件，默认折叠避免遮挡角色列表；CharacterGraph 新增 `height?` prop 支持可配置画布高度（展开时 500px）；遵循渐进式披露原则
- **一键启动**：安装 `concurrently` 统一管理 Prisma Dev + Next.js 双进程，`npm run dev` 一条命令启动全部；创建 `启动.vbs`（后台静默 + 自动打开浏览器）和 `启动.bat`（可见终端日志）+ `停止.bat`（精准端口关闭）
- **决策变更**：移除 AI 集成计划，将测试和工程完善提升为下一阶段最高优先级

### 阶段 5 — 测试体系 ✅（2026-05-26）
- **测试框架搭建**：安装 Vitest + @testing-library/react + @testing-library/jest-dom + jsdom + @vitejs/plugin-react；创建 `vitest.config.ts` + `tests/setup.ts`；`package.json` 添加 `npm test` / `npm run test:watch` 脚本
- **API 路由测试（15 个）**：小说 GET 列表/空列表、POST 创建/空标题/缺字段、GET 单个/404、PUT 更新/404、DELETE 删除/404、批量删除/空数组/缺字段/非数字过滤
- **组件测试（10 个）**：BatchActionBar（显示/隐藏 + confirm 确认/取消 + 清空选择）、ThemeProvider（默认暗色 + 双向切换 + localStorage 持久化 + DOM class 同步）
- **纯函数测试（6 个）**：buildTree（空数组/单根/两层/三层/多根/孤儿节点）

## 架构决策

- Next.js App Router（全栈一体，减少复杂度）
- Prisma 7 ORM + @prisma/adapter-pg（v7 引入 adapter 模式）
- PostgreSQL（Prisma Dev 本地实例，端口 51214）
- 单用户模式，无认证系统（个人使用工具）
- Server Component 优先，仅交互部分用 Client Component
- TailwindCSS v4（CSS 配置，无 config 文件）
- API 路由：嵌套路由（列表/创建）+ 扁平路由（单个操作）混合模式
- 数据库树形结构使用邻接表模式（adjacency list），非嵌套集
- CSS 变量主题系统（非 Tailwind dark: 前缀），运行时通过 .dark class 切换
- 深色模式为默认（写作工具场景）
- 页面过渡使用 template.tsx（非 layout.tsx），每次导航重新触发动画
- 多对多自引用关系使用显式中间表（CharacterRelation），非 Prisma 隐式多对多
- **表单样式统一**：全局 CSS class 替代组件内硬编码，CSS 变量驱动暗色适配
- **仪表盘折叠面板**：accordion 模式，展开/折叠状态由父组件管理，避免数据量大时页面臃肿
- **时间线排序**：使用结构化 `year + month + order` 三级排序替代自由文本，实现自动排序
- **年号（Timeline）独立模型**：年号代表命名的时间段/纪元，事件归属年号，全局排序 `timeline.order → year → month → event.order`
- **年号标签栏**：横向 pill tabs 筛选切换，默认"全部"视图显示所有年号事件混合排列
- **UI 原子化**：用 CSS class 驱动的设计令牌（`.btn-primary`、`.page-title` 等）替代散落的 Tailwind + 内联 style 组合，实现单一来源的样式管理
- **导出/导入分离**：JSON 格式用于数据备份/迁移，Markdown 格式用于可读文档；导入 API 独立于 CRUD API，专门处理 ID 重新映射
- **D3 zoom 作为性能方案**：不通过缩小节点/增加距离解决拥挤，而是让用户自由缩放画布
- **批量删除使用独立 batch API**：`DELETE /api/[resource]/batch` 通过 Prisma `deleteMany` 在单条 SQL 中完成，比循环调用单个 DELETE 更高效且天然事务安全
- **批量操作 UI 模式**：复选框与内容分离（点击复选框不触发导航）+ 底部浮动操作栏（framer-motion spring 动画），选中项有蓝色边框高亮反馈
- **关系图谱折叠设计**：默认折叠（渐进式披露），展开后提供 500px 独立画布空间，展开/折叠时 D3 模拟重新初始化。图谱使用频率低于角色列表，折叠可避免交互冲突
- **一键启动设计**：`concurrently` 管理双进程（DB + Next.js），`.vbs` 脚本提供后台静默启动（类桌面应用体验），`.bat` 保留可见日志（调试用）
- **API 测试 Mock 策略**：Mock 自己的 `@/lib/db` 模块边界，而非 Mock Prisma 内部实现。每个 test 独立控制 mock 返回值，避免测试间污染
- **纯函数优先测试**：`buildTree` 等无副作用的纯函数是单元测试最佳入口——无需 DOM、无需 mock、输入输出明确
- **组件测试关注行为**：断言用户可见的渲染结果和交互回调，不测试内部 state 变量或方法名

## 数据库表（7 张）

- **Novel**（id, title, description?, createdAt, updatedAt）
- **Character**（id, name, personalityTags?, alignment?, backstory?, novelId FK→Novel, createdAt, updatedAt）
  - onDelete: Cascade
- **CharacterRelation**（id, characterAId FK→Character, characterBId FK→Character, relationType, description?, novelId FK→Novel, createdAt, updatedAt）
  - @@unique([characterAId, characterBId])
  - 两个 FK 均 Cascade
- **WorldSetting**（id, name, description?, parentId? FK→self, novelId FK→Novel, createdAt, updatedAt）
  - 树形结构：邻接表（adjacency list），自引用用 @relation("SettingTree")
  - onDelete: SetNull（删除父节点时子节点变根节点）
- **Chapter**（id, title, content?, order(default:0), novelId FK→Novel, createdAt, updatedAt）
  - onDelete: Cascade
- **Timeline**（id, name, description?, order @default(0), novelId FK→Novel, createdAt, updatedAt）
  - onDelete: Cascade
- **TimelineEvent**（id, title, description?, year Int?, month Int?, order Int @default(0), timelineId FK→Timeline, novelId FK→Novel, createdAt, updatedAt）
  - 两个 FK 均 Cascade
  - 全局排序规则：timeline.order → year → month → order → createdAt

## API 路由结构（29 条路由）

```
/api/novels                              → GET (列表), POST (创建)
/api/novels/[id]                         → GET (单个), PUT (更新), DELETE (删除)
/api/novels/[id]/export                  → GET (JSON 导出)
/api/novels/[id]/export/markdown         → GET (Markdown 导出)
/api/novels/import                       → POST (JSON 导入)
/api/novels/[id]/characters              → GET (角色列表), POST (添加角色)
/api/characters/[id]                     → GET (单个), PUT (更新), DELETE (删除)
/api/characters/batch                    → DELETE (批量删除)
/api/novels/[id]/world-settings          → GET (设定列表), POST (添加设定)
/api/world-settings/[id]                 → GET (单个), PUT (更新), DELETE (删除)
/api/world-settings/batch                → DELETE (批量删除)
/api/novels/[id]/chapters                → GET (章节列表), POST (添加章节)
/api/chapters/[id]                       → GET (单个), PUT (更新), DELETE (删除)
/api/chapters/batch                      → DELETE (批量删除)
/api/novels/[id]/timelines               → GET (年号列表), POST (创建年号)
/api/timelines/[id]                      → GET (单个), PUT (更新), DELETE (删除)
/api/novels/[id]/timeline-events         → GET (列表, 支持 ?timelineId= 筛选), POST (创建)
/api/timeline-events/[id]                → GET (单个), PUT (更新), DELETE (删除)
/api/timeline-events/batch               → DELETE (批量删除)
/api/novels/[id]/character-relations     → GET (关系列表), POST (创建关系)
/api/character-relations/[id]            → GET (单个), PUT (更新), DELETE (删除)
```

设计原则：列表/创建走嵌套路由（子实体必然属于小说），单个操作走扁平路由（实体 ID 全局唯一）。批量操作独立 `batch` 路由，语义清晰且不与单资源 REST 模式冲突。

## 前端页面（27 个）

| 路由 | 类型 | 说明 |
|------|------|------|
| `/` | Server | 创作空间（最近项目 + 入驻引导） |
| `/novels` | Server | 小说列表（含导入入口） |
| `/novels/new` | Client | 创建小说（autoFocus） |
| `/novels/import` | Client | 导入小说 |
| `/novels/[id]` | Server | 仪表盘（统计卡片 + 最近动态 + 导出按钮） |
| `/novels/[id]/edit` | Client | 编辑小说 |
| `/novels/[id]/characters` | Server | 角色列表 + 可折叠关系图谱 + 批量删除 |
| `/novels/[id]/characters/[charId]` | Server | 角色详情（档案 + 关系列表） |
| `/novels/[id]/characters/new` | Client | 添加角色（autoFocus） |
| `/novels/[id]/characters/[charId]/edit` | Client | 编辑角色 |
| `/novels/[id]/characters/[charId]/relations/new` | Server | 添加角色关系 |
| `/novels/[id]/characters/[charId]/relations/[relationId]/edit` | Server | 编辑角色关系 |
| `/novels/[id]/world-settings` | Server | 世界观树状视图 + 批量删除 |
| `/novels/[id]/world-settings/[settingId]` | Server | 设定详情（面包屑导航） |
| `/novels/[id]/world-settings/new` | Client | 添加设定（支持 ?parentId=, autoFocus） |
| `/novels/[id]/world-settings/[settingId]/edit` | Client | 编辑设定 |
| `/novels/[id]/chapters` | Server | 章节列表 + 批量删除 |
| `/novels/[id]/chapters/[chapterId]` | Server | 章节详情（字数 + 阅读排版） |
| `/novels/[id]/chapters/new` | Client | 添加章节（autoFocus） |
| `/novels/[id]/chapters/[chapterId]/edit` | Client | 编辑章节 |
| `/novels/[id]/timeline-events` | Server | 年号标签栏 + 统一时间线 + 批量删除 |
| `/novels/[id]/timeline-events/timelines/new` | Client | 创建年号（autoFocus） |
| `/novels/[id]/timeline-events/timelines/[timelineId]/edit` | Client | 编辑年号 |
| `/novels/[id]/timeline-events/new` | Client | 添加事件（autoFocus + 年号预选） |
| `/novels/[id]/timeline-events/[eventId]` | Server | 事件详情（筛选持久化返回） |
| `/novels/[id]/timeline-events/[eventId]/edit` | Client | 编辑事件（筛选持久化返回） |

## 共享组件（22 个）

| 组件 | 类别 | 说明 |
|------|------|------|
| ThemeProvider | 基础设施 | 主题 Context + localStorage 持久化 |
| ThemeToggle | 基础设施 | 亮/暗切换按钮（Sun/Moon 图标） |
| Sidebar | 导航 | 侧边栏导航 + 当前路由高亮 |
| ResponsiveLayout | 布局 | 移动端抽屉 + slide-in 动画 + Esc 关闭 |
| BackButton | 导航 | 统一返回按钮组件 |
| LoadingSkeleton | 体验 | 脉冲骨架屏 |
| BatchActionBar | 交互 | 批量删除底部浮动操作栏（spring 动画） |
| CharacterListView | 角色 | 搜索/筛选列表 + 复选框批量选择 |
| CharacterGraph | 角色 | D3-force 力导向图谱 + zoom/pan + 侧边面板 + 可配置高度 |
| CharacterGraphSection | 角色 | 图谱可折叠包装（默认折叠 + 展开/收起） |
| RelationList | 角色 | 关系列表 + 编辑/删除按钮 |
| WorldTreeView | 世界观 | 递归树组件（展开/折叠 + 悬停添加子级 + 复选框） |
| ChapterList | 章节 | 章节列表（StaggerList 动画 + 复选框） |
| TimelineView | 时间线 | CSS 垂直时间线 + 年月标签 + 年号分隔条 + 复选框 |
| StaggerList | 动画 | framer-motion 交错入场容器 |
| Skeleton | 体验 | 骨架屏（Line/Card/List 三变体） |
| EmptyState | 体验 | 空状态插画 + 提示文案 + action 插槽 |
| useKeyboardShortcuts | 快捷键 | Ctrl+Shift+C/W/O/T/D 模块导航 |
| app/novels/[id]/template.tsx | 动画 | 页面过渡 fade + slide |
| app/error.tsx | 错误 | 全局错误边界 |
| app/novels/[id]/error.tsx | 错误 | 小说级错误边界 |
| DashboardSections | 内部 | 已弃用（保留无引用） |

## 测试文件（6 个）

| 文件 | 类别 | 测试数 |
|------|------|-------|
| `tests/api/novels.test.ts` | API | 5（GET 列表/空、POST 创建/空标题/缺字段） |
| `tests/api/novels-id.test.ts` | API | 6（GET 单个/404、PUT 更新/404、DELETE/404） |
| `tests/api/batch-delete.test.ts` | API | 4（成功/空数组/缺字段/非数字过滤） |
| `tests/components/BatchActionBar.test.tsx` | 组件 | 5（隐藏/显示/确认/取消/清空） |
| `tests/components/ThemeProvider.test.tsx` | 组件 | 5（默认暗色/双向切换/localStorage/DOM class） |
| `tests/components/WorldTreeView.test.tsx` | 纯函数 | 6（空/单根/两层/三层/多根/孤儿节点） |

## 启动脚本（3 个）

| 文件 | 说明 |
|------|------|
| `启动.bat` | 可见终端启动，显示 DB + Next.js 日志，首次自动安装依赖 |
| `启动.vbs` | 后台静默启动 + 自动打开浏览器，桌面快捷方式推荐 |
| `停止.bat` | 精准停止 3000/51214 端口进程，不影响其他 Node 应用 |

## 当前存在的问题

1. **无自动备份**：导出功能为手动触发，无定时自动备份机制
2. **DashboardSections 组件已弃用**：仪表盘重构后不再使用，但保留在代码库中（无引用）
3. **角色关系图谱大数据量**：>30 个角色时 zoom out 后节点标签可能重叠
4. **导入无去重检测**：重复导入同一 JSON 会创建重复数据
5. **选中状态无持久化**：搜索/筛选切换后选中状态丢失（有意为之，避免混淆）
6. **测试覆盖不完整**：仅覆盖小说 API 和 3 个组件，角色/章节/世界观/时间线 API 和其余 19 个组件待测试
7. **章节正文无格式化**：章节内容为纯 `<textarea>`，不支持 Markdown 编辑和预览

## 下一步开发目标

按优先级排序：

1. **阶段 6 — Markdown 编辑器**
   - 章节正文支持 Markdown 格式化（标题、加粗、斜体）
   - 实时预览 / 分屏编辑模式
   - 学习点：第三方库集成、SSR 兼容处理、受控/非受控组件

2. **阶段 7 — 章节阅读器增强**
   - 字体大小切换（小/中/大），localStorage 持久化
   - 阅读进度追踪（IntersectionObserver）
   - 学习点：CSS 自定义属性动态切换、Web API

3. **阶段 8 — 测试补充**
   - 角色/章节/世界观/时间线 API 测试
   - CharacterGraph / WorldTreeView 交互测试
   - 集成测试（完整用户流程）

4. **长期考虑**
   - 自动备份机制（定时 + 关闭前提醒）
   - 导入去重检测
   - 性能优化（Bundle 分析 + 懒加载）
   - 图谱节点 label 碰撞检测
