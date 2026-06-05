# Novel Studio

**AI 小说创作平台** — 集写作、世界观管理、角色关系图谱、AI 智能分析于一体。

从"设定管理工具"升级为"AI 辅助创作平台"。对标 Scrivener、Obsidian、World Anvil 的创作体验。

---

## 功能

| 模块 | 功能 |
|------|------|
| **创作中心** | 三面板写作布局（结构树 + Markdown 编辑器 + 信息面板）、自动保存（3 秒防抖 + 失焦 + localStorage 备份）、全屏/专注模式 |
| **AI 控制台** | 右面板 AI 对话标签，7 种快捷操作（润色/情节建议/改写/查找角色/删除/扩写/缩写），AI 操作标记系统（替换/删除/插入），编辑预览弹窗（原文 vs 新文对比），内容驱动文本定位（多策略匹配），聊天历史持久化 |
| **卷→章结构** | 卷/章二级层级、跨卷拖拽排序、目标字数进度条、写作统计仪表盘 |
| **Markdown 编辑器** | 实时预览、标题/加粗/斜体/引用、富文本阅读渲染、主题跟随、窗口 resize 自适应 |
| **AI 智能分析** | 自动识别角色/关系/地点/组织/事件/世界观引用/设定冲突（8 种提取类型），OpenAI 兼容接口 |
| **多 Provider 支持** | DeepSeek / Agnes AI / OpenAI / 自定义，Key 独立存储，一键切换 |
| **AI 安全沙箱** | 待确认区机制：AI 建议绝不直接写入数据库，用户逐条审核确认，特征去重 |
| **角色系统** | 档案（标签/阵营/背景）+ D3 力导向关系图谱（缩放/拖拽/侧边面板、密集节点自适应） |
| **世界观** | 无限层级树形结构、递归展开/折叠、面包屑导航 |
| **时间线** | 年号（纪元）管理、CSS 垂直时间线、年号分隔条 |
| **地点/组织** | 独立实体管理、类型分类、关联章节引用 |
| **批量操作** | 复选框批量选择 + 浮动操作栏一键删除 |
| **深色模式** | 默认暗色、CSS 变量驱动、FOUC 防护、localStorage 持久化、编辑器跟随 |
| **响应式** | 桌面端三面板并排 + 移动端底部 TabBar 单面板切换、slide-in 动画 |
| **导出/导入** | JSON + Markdown 双格式导出（含 location/organization）、跨项目导入（含去重检测） |
| **安全** | HTTP 安全头部（middleware）、AI 错误消息脱敏 |
| **键盘快捷键** | Ctrl+Shift + 各模块快速切换 |

---

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 同步数据库
npx prisma db push

# 3. 配置 AI（可选，使用 AI 分析/润色功能时需要）
# 启动后在创作中心点击 🔑 图标，选择 Provider 并输入 Key
# 支持 DeepSeek / Agnes AI / OpenAI，各 Key 独立保存

# 4. 启动
npm run dev
```

访问 **http://localhost:3000**。Prisma Dev 自动管理本地 PostgreSQL。

```bash
# 运行测试
npm test
```

---

## 技术栈

| 层 | 技术 | 选型理由 |
|---|------|---------|
| 框架 | **Next.js 16** (App Router) | 全栈一体，Server Component 减少客户端 JS |
| 语言 | **TypeScript** | 类型安全，Prisma 生成类型自动推导 |
| ORM | **Prisma 7** + pg adapter | 类型安全，声明式 Schema |
| 数据库 | **PostgreSQL** | Prisma Dev 免安装 |
| 样式 | **TailwindCSS v4** + CSS 变量 | 原子化 + 变量驱动暗色 |
| 编辑器 | **@uiw/react-md-editor** | Markdown 编辑 + 实时预览 |
| 可视化 | **D3-force** + d3-zoom | 力导向图谱 + 缩放 |
| 动画 | **framer-motion** | 页面过渡、交错列表 |
| AI | **OpenAI 兼容接口** | deepseek/gpt/claude/agnes-ai 任意 provider，多 Key 独立存储 |
| 测试 | **Vitest** + React Testing Library | 快速、兼容 Vite 生态 |

---

## 项目规模

| 指标 | 数量 |
|------|------|
| 数据库表 | 12 |
| API 路由 | 35 |
| 前端页面 | 49 |
| 共享组件 | 31 |
| 工具库 | 4 (lib/db.ts, lib/ai.ts, lib/tree.ts + middleware.ts) |
| 测试文件 | 6 个，31 用例 |
| 阶段 8A 修复 | 28 个问题 |

---

## 架构亮点

### AI 安全沙箱

AI 分析结果 → `PendingConfirmation` 隔离表 → 用户逐条审核 → 确认后才写入业务表。AI 绝不直接修改数据库。

### 多 Provider Key 管理

每个 AI 提供商的 Key 独立存储，切换 Provider 时自动加载。支持 DeepSeek、Agnes AI、OpenAI 及自定义 Provider。

### 三面板写作布局

```
结构树(260px) │ Markdown 编辑器(flex-1) │ 信息面板(280px)
```

面板可独立折叠，支持全屏和专注模式。结构树点击章节内联加载编辑器，无需页面跳转。

### 自动保存系统

3 秒防抖 POST → beforeunload 强制保存 → localStorage 草稿备份。三个层次保证数据不丢失。HTTP 响应状态检查，保存失败自动降级到本地备份。

### AI 编辑双协议

**选区驱动**（旧）→ **内容驱动**（新）。AI 通过 `[操作：xxx]` + `【原文】`/`【替换为】`/`【说明】` 分隔符标注操作，前端用 4 层降级匹配（精确 → trim → 首行 → 折叠空白）在编辑器中搜索定位。选区仅作为辅助参考。解决了"用户没选中文字但想让 AI 修改某段"的场景。

### 混合 API 路由

列表/创建用嵌套路由（`/api/novels/[id]/volumes`），单个操作用扁平路由（`/api/volumes/[id]`）。批量排序独立 reorder API，Prisma `$transaction` 保证原子性。

### 邻接表树形结构 + 共享工具

世界观树、导出 Markdown 等场景共用 `lib/tree.ts` 的 `buildTree()` 通用函数。泛型设计支持任意实现了 `FlatNode` 接口的类型。

### 移动端自适应布局

桌面端：三面板并排 + 独立折叠按钮。移动端：底部 TabBar（结构/编辑/信息）单面板切换。两种交互模式针对不同设备独立设计，不做简单的"缩放"。

---

## 项目结构

```
app/
├── api/                     # 35 条 API 路由
│   ├── ai/                  # AI 对话
│   │   └── chat/
│   ├── novels/              # 小说 CRUD + 导入/导出 + 分析
│   ├── volumes/             # 卷 CRUD + 排序
│   ├── chapters/            # 章节 CRUD + 批量删除 + 排序
│   ├── characters/          # 角色 CRUD + 批量删除
│   ├── world-settings/      # 世界观 CRUD + 批量删除
│   ├── timelines/           # 年号 CRUD
│   ├── timeline-events/     # 时间线事件 CRUD + 批量删除
│   ├── locations/           # 地点 CRUD
│   ├── organizations/       # 组织 CRUD
│   ├── character-relations/ # 角色关系 CRUD
│   ├── pending/             # 待确认项操作
│   └── settings/            # AI 密钥管理
├── novels/[id]/
│   ├── write/               # 创作中心
│   ├── chapters/            # 章节管理
│   ├── volumes/             # 卷管理
│   ├── locations/           # 地点管理
│   ├── organizations/       # 组织管理
│   ├── pending/             # 待确认区
│   └── statistics/          # 写作统计
├── layout.tsx               # 根布局 + FOUC 防护
└── globals.css              # CSS 变量 + UI 原子 class
components/                  # 31 个共享组件
├── AIConsole.tsx            # AI 对话面板（聊天+操作标记+预览确认）
├── RightPanel.tsx           # 右面板标签包装器（信息/AI）
├── MarkdownEditor.tsx       # MD 编辑器 + 自动保存 + 选区检测
├── EditorToolbar.tsx        # 工具栏（含 AI 助手切换按钮）
├── StructureTree.tsx        # 结构树 + 拖拽
├── WritingLayout.tsx        # 三面板布局
├── InfoPanel.tsx            # 信息面板（角色/地点/事件）
├── PendingCard.tsx          # 待确认卡片
├── ApiKeyDialog.tsx         # 密钥弹窗（多 Provider）
├── MarkdownContent.tsx      # MD 渲染
├── CharacterGraph.tsx       # D3 力导向图谱
├── WorldTreeView.tsx        # 递归树
├── TimelineView.tsx         # CSS 时间线
├── BatchActionBar.tsx       # 批量操作
└── ...
lib/
├── db.ts                    # Prisma 客户端单例
├── ai.ts                    # AI API 配置 + 分析 + 对话
└── tree.ts                  # 扁平列表→树形结构通用工具
middleware.ts                # 全局安全中间件
prisma/schema.prisma         # 12 个数据模型
tests/                       # 6 个测试文件 (31 用例)
```

---

## 设计原则

- **增量构建** — 每阶段产出可用功能，不做大爆炸
- **Server Component 优先** — 数据获取在服务端，仅交互部分客户端水合
- **AI 安全沙箱** — AI 建议经人工审核后才写入数据库
- **不过度设计** — 先满足核心流程，避免"万一需要"的抽象
- **单用户模式** — 聚焦创作工具核心，不引入权限系统
- **CSS 变量统一主题** — 全局 class 替代散落的 Tailwind 组合

---

## 开发路线图

| 阶段 | 内容 | 状态 |
|------|------|------|
| 1–3 | 基础搭建 + 角色 + 世界观/大纲/时间线 | ✅ |
| 4–4.9 | UI/UX 重构 + 图谱 + 批量操作 + 导入导出 | ✅ |
| 5 | 测试体系（Vitest + 31 用例） | ✅ |
| 6A | 卷模型 + 章节重构 | ✅ |
| 6B | 创作中心 + Markdown 编辑器 | ✅ |
| 6C | 地点 + 组织实体 | ✅ |
| 7A | AI 分析 Pipeline + 待确认区 | ✅ |
| 7B | 写作统计 + 章节增强 | ✅ |
| 7C | 多 Provider + AI 润色 | ✅ |
| 7D | AI 控制台（通用对话） | ✅ |
| 7E | AI 编辑能力增强（操作标记/预览确认） | ✅ |
| 8A | Bug 修复与质量提升（28 个问题） | ✅ |
| 8B | 测试补充 + AI 自动化 | 下一阶段 |
| 9 | 进阶功能（出场统计/备份/流式输出） | 待定 |

---

## 文档索引

| 文档 | 内容 |
|------|------|
| [STARTUP.md](STARTUP.md) | 启动指南 + 故障排除 |
| [DEPLOYMENT.md](DEPLOYMENT.md) | VPS / Railway / Docker 部署方案 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 数据库设计、API 模式、组件架构、测试策略、面试要点 |
| [docs/STAGE_6_AI_PLATFORM_DESIGN.md](docs/STAGE_6_AI_PLATFORM_DESIGN.md) | 阶段 6-7 完整产品设计方案 |
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | 全量架构决策记录与当前状态 |
| [TASKS.md](TASKS.md) | 开发任务看板 |

---

## License

MIT
