# Novel Studio 架构文档

面向面试展示的深层技术架构说明。覆盖数据库设计、API 模式、组件架构、测试策略和关键决策。

## 目录

- [技术栈全景图](#技术栈全景图)
- [数据库设计](#数据库设计)
- [API 设计模式](#api-设计模式)
- [前端架构](#前端架构)
- [主题系统](#主题系统)
- [数据可视化](#数据可视化)
- [测试策略](#测试策略)
- [关键架构决策](#关键架构决策)
- [面试要点速查](#面试要点速查)

---

## 技术栈全景图

```
┌─────────────────────────────────────────────────┐
│                   前端层                          │
│  React 19 + Next.js 16 App Router               │
│  Server Components (默认) + Client Components    │
│  TailwindCSS v4 + CSS 变量主题                   │
│  framer-motion 动画 + D3-force 可视化            │
├─────────────────────────────────────────────────┤
│                   API 层                         │
│  Next.js Route Handlers (29 条路由)              │
│  Zod 4 输入校验                                  │
│  RESTful: 嵌套路由 + 扁平路由 混合设计           │
├─────────────────────────────────────────────────┤
│                   数据层                          │
│  Prisma 7 ORM + @prisma/adapter-pg              │
│  PostgreSQL (Prisma Dev 本地 / 自建 PG 生产)     │
│  邻接表树形结构 (WorldSetting)                   │
├─────────────────────────────────────────────────┤
│                   测试层                          │
│  Vitest + React Testing Library + jsdom         │
│  Mock 策略: 模块边界 Mock，非 Prisma 内部         │
└─────────────────────────────────────────────────┘
```

---

## 数据库设计

### Entity-Relationship 概览

```
Novel (1) ──────< (N) Character
Novel (1) ──────< (N) WorldSetting  (树形: parentId 自引用)
Novel (1) ──────< (N) Chapter
Novel (1) ──────< (N) Timeline
Novel (1) ──────< (N) TimelineEvent
Novel (1) ──────< (N) CharacterRelation

Timeline (1) ───< (N) TimelineEvent

Character (N) ──< (N) Character via CharacterRelation
```

### 7 张表详解

| 表名 | 关键字段 | 设计亮点 |
|------|---------|---------|
| **Novel** | id, title, description | 聚合根，所有实体归属于它 |
| **Character** | name, personalityTags, alignment, backstory, novelId | alignment 使用字符串枚举便于扩展 |
| **CharacterRelation** | characterAId, characterBId, relationType, novelId | 显式中间表，@@unique 防止重复关系 |
| **WorldSetting** | name, parentId (自引用), novelId | **邻接表**实现无限层级树 |
| **Chapter** | title, content, order, novelId | order 字段支持手动拖拽排序 |
| **Timeline** | name, order, novelId | 年号/纪元抽象，时间线的顶层容器 |
| **TimelineEvent** | title, year, month, order, timelineId | 结构化时间存储，三级排序 |

### 邻接表树形结构（面试重点）

WorldSetting 使用**邻接表**（Adjacency List）而非嵌套集（Nested Set）：

```prisma
model WorldSetting {
  id       Int
  name     String
  parentId Int?                // 自引用外键
  parent   WorldSetting?       @relation("SettingTree", fields: [parentId], references: [id], onDelete: SetNull)
  children WorldSetting[]      // Prisma 自动解析反向关系
}
```

**为什么选邻接表？**
- 写入简单：插入/移动节点只需修改一行
- 查询直观：`findMany({ where: { parentId } })` 即可获取子节点
- 适合"创作工具"场景：树结构频繁变更，非只读
- 代价：读取完整树需要应用层递归拼接（`buildTree` 函数处理）

**onDelete: SetNull 的考虑：** 删除父节点时子节点变根节点，而非级联删除——避免误删整棵子树。

### TimelineEvent 全局排序

```text
排序优先级: timeline.order → year → month → event.order → createdAt
```

这保证了跨年号的时间线统一视图下，事件按合理的时间顺序排列。

---

## API 设计模式

### 混合路由设计

项目使用**嵌套路由 + 扁平路由**的混合模式：

| 操作类型 | 路由模式 | 示例 |
|---------|---------|------|
| 列表（归属查询） | 嵌套 | `GET /api/novels/[id]/characters` |
| 创建（归属创建） | 嵌套 | `POST /api/novels/[id]/characters` |
| 单个查询 | 扁平 | `GET /api/characters/[id]` |
| 更新 | 扁平 | `PUT /api/characters/[id]` |
| 删除 | 扁平 | `DELETE /api/characters/[id]` |
| 批量删除 | 扁平 | `DELETE /api/characters/batch` |

**为什么混合设计？**

列表和创建需要知道父资源上下文（角色一定属于某部小说），用嵌套路由语义清晰。单个操作（查/改/删）用扁平路由，因为实体 ID 全局唯一，无需通过父级定位。

这与 GitHub 的 API 设计一致：`GET /repos/{owner}/{repo}/issues` 是嵌套的，但 `PATCH /repos/{owner}/{repo}/issues/{id}` 也可以用扁平形式。

### 批量删除设计

```
DELETE /api/characters/batch
Body: { ids: [1, 2, 3] }
```

- 独立 `batch` 路由，语义清晰，不污染单资源 REST 模式
- 使用 Prisma `deleteMany` 单条 SQL 完成，天然事务安全
- 校验：空数组 400、ids 非数字 400、ids 不存在 200（幂等）

### 输入校验

所有 POST/PUT 路由使用 Zod 4 进行输入校验：

```typescript
const schema = z.object({
  title: z.string().min(1, "标题不能为空"),
  description: z.string().optional(),
});
```

校验失败返回 400 + 具体错误信息，前端表单据此显示字段错误。

---

## 前端架构

### Server Component 优先策略

```
┌─────────────────────────────────────┐
│          Server Components (默认)     │
│  - 数据获取（直接 await db.xxx()）     │
│  - 列表渲染                          │
│  - 详情页信息展示                     │
├─────────────────────────────────────┤
│       Client Components (按需)       │
│  - 表单交互（useState / useActionState）│
│  - D3 可视化（需要 DOM 引用）          │
│  - 动画（framer-motion 需要 CSR）     │
│  - 键盘快捷键（需要事件监听）           │
└─────────────────────────────────────┘
```

**原则：** 只有需要用户交互、浏览器 API、或仅在客户端运行的库时才使用 `"use client"`。数据获取默认在 Server Component 中完成，避免额外的 API 请求。

### 组件层次

```
RootLayout
├── ThemeProvider          (Context: 主题状态)
├── ResponsiveLayout       (移动端抽屉)
│   └── Sidebar            (模块导航 + 高亮)
└── NovelLayout            (app/novels/[id]/layout.tsx)
    ├── DashboardPage      (统计卡片 + 最近动态)
    ├── CharacterPage      (角色列表)
    │   ├── CharacterGraphSection  (可折叠 D3 图谱)
    │   ├── CharacterListView      (搜索/筛选 + 批量选择)
    │   └── BatchActionBar         (浮动批量操作)
    ├── WorldSettingsPage   (世界观树)
    │   └── WorldTreeView          (递归树 + 批量选择)
    ├── ChaptersPage        (章节列表)
    │   └── ChapterList            (StaggerList 动画)
    └── TimelinePage        (统一时间线)
        └── TimelineView           (CSS 垂直时间线)
```

### 共享组件（22 个）

| 类别 | 组件 | 说明 |
|------|------|------|
| 基础设施 | ThemeProvider, ThemeToggle | Context + localStorage 持久化 |
| 导航 | Sidebar, ResponsiveLayout, BackButton | 侧边栏 + 移动端抽屉 + 统一返回 |
| 交互 | BatchActionBar | 浮动批量操作栏（framer-motion spring） |
| 数据展示 | CharacterListView, CharacterGraph, WorldTreeView, ChapterList, TimelineView, RelationList | 各模块专用展示 |
| 体验 | LoadingSkeleton, Skeleton, EmptyState, StaggerList | 加载/空状态/动画 |
| 工具 | useKeyboardShortcuts | 全局快捷键 Hook |

---

## 主题系统

### CSS 变量 + .dark Class 方案

非 Tailwind `dark:` 前缀方案，采用运行时 class 切换：

```css
:root {
  --color-bg: #ffffff;
  --color-text: #1a1a2e;
  --color-border: #e2e8f0;
}

.dark {
  --color-bg: #0f0f23;
  --color-text: #e2e8f0;
  --color-border: #1e293b;
}
```

**为什么不用 Tailwind dark: 前缀？**

Tailwind 的 `dark:` 前缀基于 `prefers-color-scheme` 媒体查询或 `.dark` class，但每个元素都要写两套颜色（`bg-white dark:bg-gray-900`），导致 className 膨胀。CSS 变量方案只需写 `background: var(--color-bg)`，暗色切换时所有元素自动适配。

### FOUC 防护

暗色模式切换存在闪烁风险（页面加载时先显示亮色再切换到暗色）。解决方案：

```html
<script>
  // 内联在 <head> 中，同步执行，阻止首帧渲染
  (function() {
    var t = localStorage.getItem("theme");
    if (t === "dark" || (!t && matchMedia("(prefers-color-scheme:dark)").matches)) {
      document.documentElement.classList.add("dark");
    }
  })();
</script>
```

这是标准的 FOUC 防护模式——在 HTML 解析阶段、React hydrate 之前就设置好正确的 class。

---

## 数据可视化

### D3-force 角色关系图谱

```
数据流: API → React State → D3 Simulation → SVG

d3.forceSimulation(nodes)
  .force("link", d3.forceLink(links))
  .force("charge", d3.forceManyBody().strength(-300))
  .force("center", d3.forceCenter(width / 2, height / 2))
  .on("tick", () => { /* 更新 SVG 位置 */ })
```

**交互能力：**
- 滚轮缩放（d3-zoom, 0.3x–3x）
- 拖拽平移（d3-zoom pan）
- 点击节点高亮 + 侧面信息面板
- 选中节点时未连接节点半透明（dimming）
- 关系连线标注类型文字

**性能考虑：** 不通过缩小节点/增加距离解决拥挤，而是让用户自由缩放画布——这是 D3 zoom 作为性能方案的设计思路。

### CSS 垂直时间线

纯 CSS 实现（无 JavaScript 动画库依赖）：

```
●─── 2024年1月 ─── 事件 A
│
●─── 2024年3月 ─── 事件 B
│
────────── 年号：王朝时代 ──────────  （年号分隔条）
│
●─── 元年1月 ─── 事件 C
```

实现：左边框伪元素 + 绝对定位圆点 + 年号变更插入分隔条。

---

## 测试策略

### 测试金字塔

```
        /\
       /集\      集成测试 (0) — 计划中
      /成测\
     /──────\
    /组件测试\    组件测试 (10) — BatchActionBar, ThemeProvider
   /──────────\
  / API 路由测试 \  API 测试 (15) — 小说 CRUD + 批量删除
 /──────────────\
/  纯函数测试     \ 纯函数测试 (6) — buildTree
──────────────────
```

### Mock 策略

Mock 自己的模块边界，非第三方库内部实现：

```typescript
vi.mock("@/lib/db", () => ({
  db: {
    novel: {
      findMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));
```

每个 test 独立控制 mock 返回值，避免测试间污染。

---

## 关键架构决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 首页渲染策略 | Server Component | 数据获取在服务端完成，零客户端请求 |
| 表单组件策略 | Client Component | 需要 useState 管理表单状态 |
| 页面过渡 | template.tsx（非 layout.tsx） | 每次导航重新触发动画 |
| 路由设计 | 嵌套 + 扁平混合 | 列表/创建有上下文，单个操作无上下文 |
| 树形结构 | 邻接表 | 写入简单，适合频繁变更的场景 |
| 多对多关系 | 显式中间表 | 需要附加字段（relationType, description） |
| 主题方案 | CSS 变量 + .dark class | 避免 Tailwind dark: 的 className 膨胀 |
| 深色模式 | 默认深色 | 写作工具场景，减少眼部疲劳 |
| 批量删除 | 独立 batch API | 语义清晰，Prisma deleteMany 事务安全 |
| 导入导出 | JSON（备份）+ MD（可读） | 双格式覆盖恢复和阅读两种场景 |
| 图谱交互 | D3 zoom 缩放 | 比缩小节点更好的空间管理方案 |
| 年号系统 | Timeline 独立模型 | 支持多纪元/时间线，非单一时间轴 |
| 测试 Mock | Mock 自己的 db 模块 | 不泄露实现细节，更稳定 |

---

## 面试要点速查

### "你是怎么做技术选型的？"

> Next.js 全栈一体减少复杂度，Server Component 优先减少客户端 JS。Prisma 7 的类型安全 ORM 消除运行时错误。CSS 变量主题系统比 Tailwind dark: 更简洁。D3-force 做图谱是因为需要力导向布局，纯 CSS 无法实现。

### "你的 API 设计思路是什么？"

> 混合路由：列表/创建用嵌套路由表达归属关系，单个操作用扁平路由（ID 全局唯一）。批量删除独立 batch 路由避免污染单资源 REST。所有输入用 Zod 校验，返回明确的 400/404。

### "数据库树形结构怎么实现？"

> 邻接表（parentId 自引用），查询子节点用 `findMany({ where: { parentId } })`，应用层递归拼接为树。选择邻接表而非嵌套集是因为创作工具场景下树结构频繁变更，邻接表写入成本 O(1)。删除保护用 `onDelete: SetNull` 而非 Cascade，防止误删整棵子树。

### "你怎么做测试的？"

> 三层金字塔：纯函数 → API 路由 → 组件。Mock 策略是 Mock 自己的 db 模块边界而非 Prisma 内部，这样测试更稳定。目前 31 个用例覆盖关键路径（API 边界条件、核心组件交互、纯函数逻辑）。

### "深色模式怎么实现的？"

> CSS 变量 + HTML class 切换。不用 Tailwind dark: 前缀是因为每个元素写两套颜色会让 className 膨胀。ThemeProvider 用 React Context + localStorage 持久化用户选择。FOUC 防护通过在 `<head>` 中内联同步脚本来阻止首帧渲染时的闪烁。

### "项目有什么难点？"

> 三个技术难点：
> 1. **D3 力导向图谱与 React 生命周期协调** — 需要在 useEffect 中管理 D3 simulation，避免重复初始化和内存泄漏
> 2. **年号系统的全局排序** — 跨年号事件需要统一排序（timeline.order → year → month → event.order），查询时用 Prisma orderBy 多级排序 + 应用层分隔条插入
> 3. **数据导入的 ID 重新映射** — JSON 导入时需要重映射所有实体 ID 和外键，世界观父子关系需要在所有设定创建完毕后重建
