# Novel Studio

**小说创作辅助平台** — 帮助作者管理世界观、角色设定、剧情大纲和时间线。

专注于创作工具的核心体验：结构化数据管理、可视化关系图谱、深色模式写作环境。

---

## 功能

| 模块 | 功能 |
|------|------|
| **小说管理** | 创建/编辑/删除作品，JSON + Markdown 双格式导出，跨项目数据导入 |
| **角色系统** | 档案（性格标签、阵营、背景故事）+ D3 力导向关系图谱（缩放/拖拽/连线标注/侧边面板） |
| **世界观** | 无限层级树形结构，递归展开/折叠，面包屑导航，父级选择器 |
| **剧情大纲** | 章节排序、阅读排版（17px 字号 + 段落间距）、字数统计、前后章导航 |
| **时间线** | 年号（纪元）管理、CSS 垂直时间线、年月三级排序、年号分隔条、筛选持久化 |
| **批量操作** | 四个模块支持复选框批量选择 + 浮动操作栏一键删除 |
| **深色模式** | 默认暗色，CSS 变量驱动全站统一，FOUC 防护，localStorage 持久化 |
| **响应式** | 侧边栏变抽屉 + slide-in 动画，表单触控优化，移动端可用 |
| **导出/导入** | JSON（数据备份/迁移）+ Markdown（可读文档），导入自动重映射 ID 和外键 |
| **键盘快捷键** | `Ctrl+Shift` + C/W/O/T/D 模块快速切换 |
| **一键启动** | `.bat`（可见终端）/ `.vbs`（后台静默 + 自动打开浏览器） |

---

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 同步数据库
npx prisma db push

# 3. 启动
npm run dev
```

访问 **http://localhost:3000**。不需要手动安装数据库——Prisma Dev 自动管理本地 PostgreSQL。

```bash
# 运行测试
npm test
```

> 详细说明见 [STARTUP.md](STARTUP.md) | 部署指南见 [DEPLOYMENT.md](DEPLOYMENT.md) | 架构文档见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## 技术栈

| 层 | 技术 | 选型理由 |
|---|------|---------|
| 框架 | **Next.js 16** (App Router) | 全栈一体，Server Component 减少客户端 JS |
| 语言 | **TypeScript** | 类型安全，Prisma 生成类型自动推导 |
| ORM | **Prisma 7** + pg adapter | 类型安全的数据库访问，声明式 Schema |
| 数据库 | **PostgreSQL** | 关系型数据（树形结构、多对多），Prisma Dev 免安装 |
| 样式 | **TailwindCSS v4** + CSS 变量 | 原子化开发 + 变量驱动暗色模式 |
| 可视化 | **D3-force** + d3-zoom | 力导向图谱 + 缩放/平移 |
| 动画 | **framer-motion** | 页面过渡、交错列表、浮动操作栏 |
| 测试 | **Vitest** + React Testing Library | 快速、兼容 Vite 生态 |

---

## 项目规模

| 指标 | 数量 |
|------|------|
| 数据库表 | 7 |
| API 路由 | 29 |
| 前端页面 | 27 |
| 共享组件 | 22 |
| 测试文件 | 6 个，31 用例 |
| 错误边界 | 2 级（全局 + 小说级） |
| 加载骨架 | 6 个 loading.tsx |

---

## 架构亮点

### Server Component 优先

数据获取在服务端完成，只将交互部分标记为 Client Component。列表页零客户端请求，表单页按需水合。

### 混合 API 路由

列表/创建用嵌套路由表达归属（`GET /api/novels/[id]/characters`），单个操作用扁平路由（`GET /api/characters/[id]`）。批量删除独立 `batch` 路由，Prisma `deleteMany` 单条 SQL 完成。

### 邻接表树形结构

WorldSetting 使用 `parentId` 自引用实现无限层级树，删除父节点时 `onDelete: SetNull` 而非 Cascade——防止误删整棵子树。

### CSS 变量暗色模式

非 Tailwind `dark:` 前缀方案，一套 CSS 变量覆盖全部颜色。在 `<head>` 中内联同步脚本阻止 FOUC。

### 年号 + 统一时间线

Timeline 独立模型支持多纪元，全局排序 `timeline.order → year → month → event.order`。年号变更时 CSS 分隔条区分。

### D3 Zoom 作为性能方案

角色关系图谱不缩小节点解决拥挤，而是提供 0.3x–3x 自由缩放——符合用户探索数据的直觉。

### 显式中间表

多对多自引用关系使用显式 `CharacterRelation` 中间表（含 `@@unique` 约束）而非 Prisma 隐式多对多——因为需要附加字段（relationType、description）。

---

## 项目结构

```
src/
├── app/
│   ├── api/                     # 29 条 API 路由
│   │   ├── novels/              # 小说 CRUD + 导入/导出
│   │   ├── characters/          # 角色 CRUD + 批量删除
│   │   ├── world-settings/      # 世界观 CRUD + 批量删除
│   │   ├── chapters/            # 章节 CRUD + 批量删除
│   │   ├── timelines/           # 年号 CRUD
│   │   ├── timeline-events/     # 时间线事件 CRUD + 批量删除
│   │   └── character-relations/ # 角色关系 CRUD
│   ├── novels/[id]/             # 侧边栏布局 + 5 个模块页面
│   ├── layout.tsx               # 根布局 + FOUC 防护
│   ├── globals.css              # CSS 变量 + UI 原子 class
│   └── page.tsx                 # 创作空间首页
├── components/                  # 22 个共享组件
│   ├── ThemeProvider.tsx        # 主题 Context + localStorage
│   ├── CharacterGraph.tsx       # D3-force 力导向图谱
│   ├── WorldTreeView.tsx        # 递归树组件
│   ├── TimelineView.tsx         # CSS 垂直时间线
│   ├── BatchActionBar.tsx       # 批量操作浮动栏
│   └── ...                      # 见 docs/ARCHITECTURE.md
├── tests/                       # 31 个测试用例
│   ├── api/                     # API 路由测试 (15)
│   └── components/              # 组件 + 纯函数测试 (16)
├── prisma/schema.prisma         # 7 个数据模型
└── lib/db.ts                    # Prisma 客户端单例
```

---

## 设计原则

- **增量构建** — 每阶段产出可用功能模块，不做大爆炸开发
- **Server Component 优先** — 数据获取在服务端，仅交互部分客户端水合
- **不过度设计** — 先满足核心流程，避免"万一需要"的抽象
- **单用户模式** — 聚焦创作工具核心，不引入权限系统
- **CSS 变量统一主题** — 全局 class 替代散落的 Tailwind 组合
- **创作工具体验优先** — 类 Notion/Obsidian 设计语言，非后台管理系统
- **Mock 模块边界** — 测试 Mock 自己的 db 模块，不泄露实现细节

---

## 开发路线图

| 阶段 | 内容 | 状态 |
|------|------|------|
| 1–3 | 基础搭建 + 角色 + 世界观/大纲/时间线 | ✅ |
| 4–4.9 | UI/UX 架构重构 + 图谱 + 动画 + 批量操作 + 导入导出 | ✅ |
| 5 | 测试体系（Vitest + RTL + 31 用例） | ✅ |
| 6 | Markdown 编辑器 | 计划中 |
| 7 | 章节阅读器增强（字体切换 + 阅读进度） | 计划中 |
| 8 | 测试补充（其余 API + 组件 + 集成测试） | 计划中 |
| 9 | 长期规划（备份 + 去重 + 性能优化） | 待定 |

---

## 文档索引

| 文档 | 内容 |
|------|------|
| [STARTUP.md](STARTUP.md) | 启动指南 + 故障排除 |
| [DEPLOYMENT.md](DEPLOYMENT.md) | VPS / Railway / Docker 三种部署方案 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 数据库设计、API 模式、组件架构、测试策略、面试要点 |
| [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) | 全量架构决策记录与当前状态 |
| [TASKS.md](TASKS.md) | 开发任务看板 |

---

## License

MIT
