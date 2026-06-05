# AI Novel Studio — 完整设计方案

> 从"小说设定管理工具"升级为"AI 小说创作平台"

---

## 目录

1. [产品定位与目标](#一产品定位与目标)
2. [当前架构评估与改造成本](#二当前架构评估与改造成本)
3. [数据库设计](#三数据库设计)
4. [API 路由设计](#四api-路由设计)
5. [页面结构设计](#五页面结构设计)
6. [组件架构](#六组件架构)
7. [AI 工作流设计](#七ai-工作流设计)
8. [输入模式 vs 总览模式](#八输入模式-vs-总览模式)
9. [待确认区机制](#九待确认区机制)
10. [写作统计系统](#十写作统计系统)
11. [技术难点与对策](#十一技术难点与对策)
12. [分阶段开发计划](#十二分阶段开发计划)

---

## 零、已确认的关键决策

> 审核日期：2026-06-02

| 决策 | 结论 |
|------|------|
| Markdown 编辑器 | `@uiw/react-md-editor`（国内最主流，暗色模式内置） |
| AI API 方案 | OpenAI 兼容接口（`/v1/chat/completions`），通过环境变量配置 API Key / Base URL / Model，默认支持 deepseek-v4 |
| 开发顺序 | 先基础设施（6A→6B→6C），后 AI 功能（7A→7B→7C） |
| 章节与卷的关系 | **强制归属**：每个章节必须属于一个卷（volumeId 为必填，非可选） |
| AI 安全原则 | 所有 AI 分析结果进入 `PendingConfirmation` 表，确认后才写入业务数据库 |

---

## 一、产品定位与目标

### 1.1 产品演进

```
旧定位：小说设定管理工具
    ↓
新定位：AI 辅助小说创作平台

对标产品：Obsidian + Scrivener + World Anvil 的写作核心体验
反模式：    传统后台管理系统（列表 → 表单 → 保存 → 返回列表）
```

### 1.2 核心价值主张

| 维度 | 旧系统 | 新系统 |
|------|--------|--------|
| **写作** | 纯 textarea，无格式化 | Markdown 编辑器 + 自动保存 + 专注模式 |
| **结构** | 扁平章节列表 | 卷 → 章节 二级结构 + 拖拽排序 |
| **智能** | 无 | AI 自动识别角色/关系/地点/组织/事件 |
| **安全** | — | 待确认区机制，AI 不能直接写数据库 |
| **统计** | 简单字数 | 日/周/月写作量 + 连续天数 + 目标跟踪 |
| **总览** | 列表页 | 多维度总览模式（角色出场/章节覆盖/时间线） |

### 1.3 用户核心流程

```
打开创作中心
  ├── 左侧：浏览卷/章结构树
  ├── 中间：写正文（Markdown）
  ├── 右侧：查看当前章节关联信息
  └── 保存后 → AI 自动分析 → 待确认区 → 用户确认 → 更新设定库
```

---

## 二、当前架构评估与改造成本

### 2.1 现有资产（可复用）

| 资产 | 状态 | 改造方式 |
|------|------|---------|
| Novel CRUD | ✅ 完善 | 无需改动 |
| Character 系统 | ✅ 完善 | 新增 AI 自动创建入口 |
| CharacterRelation | ✅ 完善 | 新增 AI 自动生成 |
| WorldSetting 树 | ✅ 完善 | 新增 AI 关联检测 |
| Timeline 年号 | ✅ 完善 | 新增 AI 事件提取 |
| Chapter 模型 | ⚠️ 需改造 | 新增 volumeId, targetWordCount, status |
| 侧边栏导航 | ⚠️ 需扩展 | 新增"创作中心""待确认"入口 |
| 深色模式 | ✅ 完善 | 直接复用 |
| 批量操作 | ✅ 完善 | 可能需要扩展到新实体 |
| 导出/导入 | ⚠️ 需扩展 | 导出需包含新实体 |
| 测试体系 | ⚠️ 需扩展 | 31 → 80+ 用例 |

### 2.2 改造成本评估

| 改造类型 | 工作量 | 风险 |
|----------|--------|------|
| **Chapter 表变更** | 中 | ⚠️ 数据迁移：现有章节 volumeId=null |
| **新增 Volume 表** | 低 | 独立的表，不影响现有数据 |
| **新增 Location/Organization** | 低 | 独立新表 |
| **新增 PendingConfirmation** | 低 | 独立新表 |
| **新增 ChapterReference** | 中 | 独立新表，后续填充 |
| **侧边栏改造** | 低 | 增加导航项 + 分组 |
| **写作中心页面** | 高 | 三面板布局 + Markdown 编辑器 |
| **AI 分析 pipeline** | 高 | 需要 Claude API + prompt 工程 |
| **待确认区 UI** | 中 | 新页面 + 新交互模式 |
| **写作统计** | 中 | 计算逻辑 + 新仪表盘 |

### 2.3 关键架构决策（新增）

| 决策点 | 选择 | 理由 |
|--------|------|------|
| AI API | OpenAI 兼容接口（deepseek-v4 等） | 通用 `/v1/chat/completions` 格式，通过环境变量切换 provider |
| Markdown 编辑器 | `@uiw/react-md-editor` | 国内最流行，暗色模式内置，SSR 兼容方案成熟 |
| 自动保存策略 | 3 秒防抖 + 失焦立即保存 | 平衡性能与数据安全 |
| AI 触发时机 | 每次章节保存后异步触发 | 非阻塞，不打断写作流 |
| 待确认区存储 | 独立 `PendingConfirmation` 表 | 与正式数据完全隔离 |
| 拖拽排序 | 自定义实现（HTML5 Drag & Drop）| 场景简单，不需要 react-beautiful-dnd |

---

## 三、数据库设计

### 3.1 新增表（4 张）

#### Volume — 卷

```prisma
model Volume {
  id        Int       @id @default(autoincrement())
  title     String
  order     Int       @default(0)
  novelId   Int
  novel     Novel     @relation(fields: [novelId], references: [id], onDelete: Cascade)
  chapters  Chapter[]
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
}
```

**设计理由：**
- `order` 字段支持拖拽排序
- 删除卷时，其下章节 `volumeId` 变为 null（`onDelete: SetNull`，而非 Cascade），不会误删章节
- 卷不属于任何卷（扁平列表），避免过度设计

#### Location — 地点

```prisma
model Location {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  type        String?  // city, building, natural, realm, other
  novelId     Int
  novel       Novel    @relation(fields: [novelId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

#### Organization — 组织/势力

```prisma
model Organization {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  type        String?  // faction, kingdom, guild, family, other
  novelId     Int
  novel       Novel    @relation(fields: [novelId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

#### PendingConfirmation — AI 待确认项

```prisma
model PendingConfirmation {
  id          Int       @id @default(autoincrement())
  novelId     Int
  novel       Novel     @relation(fields: [novelId], references: [id], onDelete: Cascade)
  chapterId   Int?
  chapter     Chapter?  @relation(fields: [chapterId], references: [id], onDelete: SetNull)
  
  // AI 识别类型
  type        String    // CHARACTER / RELATION / LOCATION / ORGANIZATION / EVENT / WORLD_SETTING / CHARACTER_FEATURE / CONFLICT
  
  // 建议数据（JSON 字符串，SQLite/MySQL 用 String，PostgreSQL 可用 Json）
  data        String    // JSON.stringify({ name, description, evidence, ... })
  
  // 状态
  status      String    @default("PENDING")  // PENDING / CONFIRMED / REJECTED / MERGED
  
  // 确认后关联到实际实体
  targetEntityType String?  // CHARACTER / LOCATION / ORGANIZATION / TIMELINE_EVENT / WORLD_SETTING
  targetEntityId   Int?     // 确认/合并后关联的实际实体 ID
  
  createdAt   DateTime  @default(now())
  confirmedAt DateTime?
}
```

**设计理由（面试重点）：**

1. **为什么 `data` 用 JSON 字符串而非多列？**
   - AI 输出的格式可能随模型升级而变化（新增字段、结构调整）
   - JSON 列避免了频繁 migration
   - PostgreSQL 支持 JSON 字段查询，但这里不需要按 JSON 内容筛选
   - 面试说法："使用 schema-flexible 的 JSON 列存储 AI 输出，而非为每种识别类型建独立的表——这遵循了'为变化设计'（Design for Change）原则"

2. **为什么 `type` 用字符串枚举而非 Prisma enum？**
   - Prisma enum 需要在 schema 中定义，增加新类型需要 migration
   - 字符串枚举在应用层用 Zod 校验，更灵活

3. **为什么 `targetEntityType` + `targetEntityId` 是多态的？**
   - 一条待确认记录可能对应角色、地点、组织等多种实体
   - Prisma 不支持 polymorphic relations，所以用字符串 + 数字手动关联
   - 面试说法："这是关系型数据库中实现多态关联的常见模式——手动管理而非依赖 ORM 的多态特性"

### 3.2 修改的表（2 张）

#### Chapter — 新增字段

```prisma
model Chapter {
  // ...现有字段保持不变...
  id        Int      @id @default(autoincrement())
  title     String
  content   String?  // 现存储 Markdown 内容
  order     Int      @default(0)
  
  // 新增字段
  volumeId         Int
  volume           Volume     @relation(fields: [volumeId], references: [id], onDelete: Cascade)
  targetWordCount  Int?       // 目标字数
  status           String?    @default("draft")  // draft / in_progress / completed / revised
  
  novelId   Int
  novel     Novel    @relation(fields: [novelId], references: [id], onDelete: Cascade)
  // ...
}
```

**设计理由：**
- `volumeId` 为必填：用户决策"章节必须属于卷"，语义更清晰
- `onDelete: Cascade`：删除卷时级联删除其下所有章节。用户明确要求章节归卷所有，删除卷=删除该卷所有内容
- `status` 支持后续的写作进度跟踪

#### Novel — 新增关联

```prisma
model Novel {
  // ...现有字段保持不变...
  // 新增关联
  volumes             Volume[]
  locations           Location[]
  organizations       Organization[]
  pendingConfirmations PendingConfirmation[]
}
```

### 3.3 ChapterReference — 章节引用追踪（阶段 8）

```prisma
model ChapterReference {
  id            Int      @id @default(autoincrement())
  chapterId     Int
  chapter       Chapter  @relation(fields: [chapterId], references: [id], onDelete: Cascade)
  entityType    String   // CHARACTER / LOCATION / ORGANIZATION / TIMELINE_EVENT
  entityId      Int      // 非 FK，应用层关联
  mentionCount  Int      @default(1)
  snippet       String?  // 引用的上下文文字
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@unique([chapterId, entityType, entityId])
}
```

> 此表在阶段 8 实现，初期 AI 分析结果直接存在 PendingConfirmation 中。

### 3.4 完整 ER 图

```
Novel (1) ──────< (N) Volume
Novel (1) ──────< (N) Chapter
Novel (1) ──────< (N) Character
Novel (1) ──────< (N) Location        ← 新增
Novel (1) ──────< (N) Organization    ← 新增
Novel (1) ──────< (N) WorldSetting
Novel (1) ──────< (N) Timeline
Novel (1) ──────< (N) TimelineEvent
Novel (1) ──────< (N) CharacterRelation
Novel (1) ──────< (N) PendingConfirmation ← 新增

Volume (1) ─────< (N) Chapter         ← 新增关联

Chapter (1) ────< (N) PendingConfirmation ← 新增关联
Chapter (1) ────< (N) ChapterReference    ← 新增（阶段 8）

Character (N) ───< (N) Character via CharacterRelation
```

共 11 张表（现有 7 张 + 新增 4 张）

---

## 四、API 路由设计

### 4.1 新增路由（16 条）

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/novels/[id]/volumes` | GET | 卷列表（按 order 排序） |
| `/api/novels/[id]/volumes` | POST | 创建卷 |
| `/api/volumes/[id]` | GET | 获取单个卷（含章节列表） |
| `/api/volumes/[id]` | PUT | 更新卷 |
| `/api/volumes/[id]` | DELETE | 删除卷（章节 volumeId 变 null） |
| `/api/novels/[id]/locations` | GET | 地点列表 |
| `/api/novels/[id]/locations` | POST | 创建地点 |
| `/api/locations/[id]` | GET | 获取单个地点 |
| `/api/locations/[id]` | PUT | 更新地点 |
| `/api/locations/[id]` | DELETE | 删除地点 |
| `/api/novels/[id]/organizations` | GET | 组织列表 |
| `/api/novels/[id]/organizations` | POST | 创建组织 |
| `/api/organizations/[id]` | GET | 获取单个组织 |
| `/api/organizations/[id]` | PUT | 更新组织 |
| `/api/organizations/[id]` | DELETE | 删除组织 |
| `/api/novels/[id]/pending` | GET | 待确认项列表（可按 type/status 筛选） |
| `/api/pending/[id]` | PUT | 确认/拒绝/合并单条建议 |
| `/api/novels/[id]/pending/confirm-all` | POST | 批量确认（按 type 筛选） |
| `/api/novels/[id]/analyze` | POST | 触发 AI 分析（body: { chapterId }） |
| `/api/novels/[id]/stats` | GET | 写作统计 |

### 4.2 修改路由

| 路由 | 变更 |
|------|------|
| `PUT /api/chapters/[id]` | 新增 volumeId, targetWordCount, status 字段 |
| `GET /api/novels/[id]/export` | 包含 volumes, locations, organizations |
| `POST /api/novels/import` | 支持新实体导入 |

### 4.3 设计原则（延续现有模式）

- 嵌套路由：归属于小说的资源用 `/api/novels/[id]/xxx`
- 扁平路由：单实体操作用 `/api/xxx/[id]`
- Zod 校验：所有 POST/PUT 必做输入校验
- 批量操作：暂不做批量（AI 导入场景在待确认区中处理）

---

## 五、页面结构设计

### 5.1 完整页面地图

```
📁 /                          首页（创作空间）
├── 📁 /novels                 小说列表
│   ├── 📄 /new                创建小说
│   ├── 📄 /import             导入小说
│   └── 📁 /[id]              小说布局（侧边栏导航）
│       ├── 📄 page            仪表盘（统计 + 动态）
│       ├── 📄 /edit           编辑小说
│       │
│       ├── 📁 /write          ✨ 创作中心（三面板）
│       │   └── 📄 /[chapterId] 写作某章节
│       │
│       ├── 📁 /volumes        ✨ 卷管理
│       │   ├── 📄 /new         创建卷
│       │   └── 📄 /[volId]/edit 编辑卷
│       │
│       ├── 📁 /chapters       章节列表（按卷分组）
│       │   ├── 📄 /new         创建章节
│       │   ├── 📄 /[chId]      章节详情/阅读
│       │   └── 📄 /[chId]/edit 编辑章节
│       │
│       ├── 📁 /characters     角色管理
│       │   ├── 📄 /new
│       │   ├── 📄 /[charId]
│       │   ├── 📄 /[charId]/edit
│       │   ├── 📄 /[charId]/relations/new
│       │   └── 📄 /[charId]/relations/[relId]/edit
│       │
│       ├── 📁 /world-settings 世界观
│       │   ├── 📄 /new
│       │   ├── 📄 /[settingId]
│       │   └── 📄 /[settingId]/edit
│       │
│       ├── 📁 /timeline-events 时间线
│       │   ├── 📄 /new
│       │   ├── 📄 /[eventId]
│       │   ├── 📄 /[eventId]/edit
│       │   ├── 📁 /timelines
│       │   │   ├── 📄 /new
│       │   │   └── 📄 /[timelineId]/edit
│       │
│       ├── 📁 /locations      ✨ 地点管理
│       │   ├── 📄 /new
│       │   ├── 📄 /[locId]
│       │   └── 📄 /[locId]/edit
│       │
│       ├── 📁 /organizations  ✨ 组织管理
│       │   ├── 📄 /new
│       │   ├── 📄 /[orgId]
│       │   └── 📄 /[orgId]/edit
│       │
│       ├── 📁 /pending        ✨ 待确认区
│       │
│       └── 📁 /statistics     ✨ 写作统计
│
✨ = 新增页面
```

总计：原有 26 页 + 新增 ~15 页 = ~41 页

### 5.2 核心页面详解

#### 创作中心 `/novels/[id]/write`

这是整个平台最重要的页面。三面板布局：

```
┌──────────┬───────────────────────┬──────────┐
│ 左侧面板  │      中间面板          │ 右侧面板  │
│ 280px    │       flex-1          │ 300px    │
│          │                       │          │
│ 📚 结构树 │   📝 Markdown 编辑器   │ 📊 信息面板│
│          │                       │          │
│ ▼ 第一卷  │   # 第一章            │ 本章角色  │
│  ├ 第1章 │                       │ · 林夜   │
│  ├ 第2章 │   正文内容...          │ · 苏雨   │
│  └ 第3章 │                       │          │
│ ▼ 第二卷  │                       │ 本章地点  │
│  ├ 第1章 │                       │ · 教室   │
│  └ 第2章 │                       │          │
│          │                       │ 本章事件  │
│ [+ 卷]   │                       │ · 开学日  │
│ [+ 章]   │                       │          │
│          │                       │          │
└──────────┴───────────────────────┴──────────┘
```

**左侧面板功能：**
- 树形结构：小说 → 卷 → 章节
- 点击章节：跳转到该章节编辑
- 折叠/展开卷分组
- 拖拽章节调整顺序
- 当前章节高亮
- 底部快捷操作：`+ 新建卷` `+ 新建章节`

**中间面板功能：**
- Markdown 编辑器（代码 / 预览分屏）
- 顶部工具栏：保存状态指示器 + 字数 + 段落数 + 预计阅读时间
- 全屏模式按钮（隐藏左右面板）
- 专注模式按钮（隐藏除编辑器外所有 UI）
- 3 秒防抖自动保存
- 快捷键：`Ctrl+S` 强制保存

**右侧面板功能（信息面板）：**
- Tab 切换：角色 / 地点 / 组织 / 事件
- AI 分析结果标注（虚线边框 = AI 建议，待确认）
- 点击实体可跳转到详情页
- 底部：快捷创建按钮（手动添加关联实体）

#### 待确认区 `/novels/[id]/pending`

```
┌─────────────────────────────────────┐
│  ⏳ 待确认建议 (12)                   │
│                                      │
│  筛选：[全部 ▼] [角色] [关系] [地点]... │
│                                      │
│  ┌──────────────────────────────┐    │
│  │ 🆕 新角色：苏雨               │    │
│  │ 来源：第一章 "苏雨正在看书"    │    │
│  │ 特征：安静、喜欢阅读           │    │
│  │ [✓ 确认] [✗ 忽略] [⇄ 合并]  │    │
│  └──────────────────────────────┘    │
│                                      │
│  ┌──────────────────────────────┐    │
│  │ 🔗 新关系：林夜 → 苏雨        │    │
│  │ 关系类型：暗恋                 │    │
│  │ 来源：第一章 "林夜偷偷看苏雨"   │    │
│  │ [✓ 确认] [✗ 忽略]           │    │
│  └──────────────────────────────┘    │
│                                      │
│  ┌──────────────────────────────┐    │
│  │ ⚠️ 设定冲突：李青年龄          │    │
│  │ 第1章：18岁 / 第5章：25岁     │    │
│  │ [查看详情] [忽略]             │    │
│  └──────────────────────────────┘    │
└─────────────────────────────────────┘
```

---

## 六、组件架构

### 6.1 新增组件（~15 个）

| 组件 | 类别 | 说明 |
|------|------|------|
| `WritingLayout` | 布局 | 三面板响应式布局容器 |
| `StructureTree` | 导航 | 卷/章树形结构 + 拖拽排序 |
| `MarkdownEditor` | 编辑 | 封装 @uiw/react-md-editor + 自动保存 |
| `EditorToolbar` | 编辑 | 状态指示器 + 字数统计 + 全屏/专注按钮 |
| `InfoPanel` | 信息 | 右面板 Tab 切换（角色/地点/组织/事件） |
| `EntityBadge` | 信息 | 实体标签（可点击跳转） |
| `PendingList` | 待确认 | 待确认项列表容器 |
| `PendingCard` | 待确认 | 单条 AI 建议卡片 |
| `ConfirmDialog` | 待确认 | 确认/编辑/合并对话框 |
| `WritingStats` | 统计 | 写作统计仪表盘 |
| `StatsChart` | 统计 | 字数趋势简易图表 |
| `LocationListView` | 地点 | 地点列表（参考现有列表组件风格） |
| `OrganizationListView` | 组织 | 组织列表 |
| `VolumeList` | 卷 | 卷列表 + 拖拽排序 |
| `ModeSwitch` | 模式 | 输入模式/总览模式切换按钮 |

### 6.2 修改的现有组件

| 组件 | 变更 |
|------|------|
| `Sidebar` | 新增"创作中心""待确认区""地点""组织""统计"导航项；导航分组（创作 / 设定） |
| `ChapterList` | 支持按卷分组显示 |
| `ResponsiveLayout` | 三面板布局需要新的移动端适配方案 |

---

## 七、AI 工作流设计

### 7.1 整体流程

```
用户保存章节
    │
    ├── 1. 保存到数据库（同步，立即完成）
    │
    └── 2. 触发 AI 分析（异步，后台执行）
         │
         ├── POST /api/novels/[id]/analyze { chapterId }
         │
         ├── 服务端调用 AI API（OpenAI 兼容格式）
         │   ├── Endpoint: AI_API_BASE/chat/completions
         │   ├── Model: AI_MODEL (默认 deepseek-v4)
         │   ├── API Key: AI_API_KEY 环境变量
         │   ├── System Prompt: 小说分析专家
         │   ├── User Message: 章节正文 + 已有设定上下文
         │   └── Response Format: JSON Schema 约束
         │
         ├── AI 返回结构化结果:
         │   {
         │     new_characters: [...],
         │     new_relationships: [...],
         │     character_features: [...],
         │     new_locations: [...],
         │     new_organizations: [...],
         │     new_events: [...],
         │     world_setting_refs: [...],
         │     conflicts: [...]
         │   }
         │
         ├── 写入 PendingConfirmation 表
         │   （每条识别结果 = 一条 Pending 记录）
         │
         └── 返回分析摘要给前端
              （前端显示通知：发现 3 个新角色、2 个新关系...）
```

### 7.2 AI Prompt 设计要点

```
System Prompt 核心指令：

"你是一个小说分析助手。分析用户提供的章节正文，
提取其中出现的角色、地点、组织、事件和世界观设定。

关键规则：
1. 只提取正文中明确出现的信息，不要推断或编造
2. 每个提取项必须附带原文证据（evidence 字段）
3. 如果某个信息可能与已有设定冲突，标记为 conflict
4. 输出必须严格遵循 JSON Schema 格式
5. 不要修改任何数据库，只返回分析结果"
```

### 7.3 上下文提供策略

调用 AI 时，将以下上下文一并发送以提高准确率：

```typescript
const context = {
  known_characters: [...],  // 已有角色列表（名称 + ID）
  known_locations: [...],   // 已有地点列表
  known_organizations: [...], // 已有组织列表
  world_settings: [...],    // 已有世界观设定关键词
  chapter_content: "...",   // 本章正文
};
```

这样 AI 可以区分"已有角色再次出现"和"新角色首次登场"。

### 7.4 费用控制策略

| 策略 | 说明 |
|------|------|
| **按字数分段** | 章节 > 5000 字时分段分析（每段 3000 字左右） |
| **去重触发** | 内容未变更时不触发分析（对比 content hash） |
| **手动触发** | 提供"重新分析"按钮 |
| **批量处理** | 一次 API 调用完成所有提取类型（而非分多次调用） |
| **缓存分析** | 同内容不重复分析 |

### 7.5 错误处理

```
AI 调用失败:
  - 超时（>30s）→ 返回 "分析超时，请稍后重试"
  - API 错误 → 返回错误信息，不写入 Pending
  - JSON 解析失败 → 返回原始文本 + 错误标记
  - 部分成功 → 保存成功的部分，标记失败的类型
```

---

## 八、输入模式 vs 总览模式

### 8.1 概念定义

这是一个**UI 组织概念**而非技术实现。它通过侧边栏分组体现：

```
侧边栏
├── 📝 创作（输入模式）
│   ├── 创作中心       ← 写正文
│   ├── 角色           ← 创编角色
│   ├── 世界观         ← 编辑设定
│   └── 章节           ← 管理章节
│
├── 📊 总览（总览模式）
│   ├── 仪表盘         ← 统计概览
│   ├── 时间线         ← 时间轴视图
│   ├── 地点           ← 地点地图
│   ├── 组织           ← 势力图谱
│   └── 写作统计       ← 数据报表
│
├── ⏳ 待确认区        ← AI 建议审核
└── ⚙️ 设置            ← 小说编辑 + 导出
```

### 8.2 各模块的输入/总览视图

| 模块 | 输入模式 | 总览模式 |
|------|---------|---------|
| **角色** | 创建/编辑角色表单 | 角色关系图谱 + 出场统计 |
| **世界观** | 创建/编辑设定表单 | 树状结构全览 |
| **时间线** | 创建/编辑事件表单 | 完整 CSS 垂直时间轴 |
| **章节** | 写作中心（编辑器） | 卷→章结构列表 |
| **地点** | 创建/编辑地点表单 | 地点列表 + 关联章节 |
| **组织** | 创建/编辑组织表单 | 组织列表 + 关联章节 |

实际上当前系统的列表页本身就是"总览模式"，表单页是"输入模式"。新系统通过侧边栏分组明确这个区分。

---

## 九、待确认区机制

### 9.1 设计原则

> **AI 绝对不能直接写入业务数据库。** 所有 AI 生成的内容必须经过人工审核。

### 9.2 状态流转

```
PENDING (待审核)
    │
    ├── → CONFIRMED (确认)
    │     └── 创建/更新实际业务记录
    │        ├── 新角色 → INSERT Character
    │        ├── 新关系 → INSERT CharacterRelation
    │        ├── 特征提取 → UPDATE Character
    │        └── ...
    │
    ├── → REJECTED (忽略)
    │     └── 不做任何操作，保留记录
    │
    └── → MERGED (合并)
          └── 合并到已有实体（如"苏雨"合并到已有角色）
```

### 9.3 确认操作的处理逻辑

```typescript
// 确认角色
async function confirmCharacter(pendingId: number) {
  const pending = await db.pendingConfirmation.findUnique({ where: { id: pendingId } });
  const data = JSON.parse(pending.data);

  // 1. 创建角色
  const character = await db.character.create({
    data: {
      name: data.name,
      personalityTags: data.features?.join(", "),
      novelId: pending.novelId,
    },
  });

  // 2. 如果有关系提取，也创建关系
  if (data.relationships) {
    for (const rel of data.relationships) {
      await db.characterRelation.create({ ... });
    }
  }

  // 3. 更新 pending 状态
  await db.pendingConfirmation.update({
    where: { id: pendingId },
    data: {
      status: "CONFIRMED",
      targetEntityType: "CHARACTER",
      targetEntityId: character.id,
      confirmedAt: new Date(),
    },
  });
}
```

### 9.4 合并逻辑

"合并"是最复杂的操作——AI 发现了"苏雨"但用户认为它应该合并到已有的"苏小雨"：

```
1. 用户选择目标实体（如已有角色 "苏小雨"）
2. AI 提取的特征（"安静"、"喜欢阅读"）合并到已有角色
3. AI 提取的关系也关联到已有角色
4. pending 状态更新为 MERGED，targetEntityId 指向已有实体
```

---

## 十、写作统计系统

### 10.1 统计指标

| 指标 | 计算方式 | 存储 |
|------|---------|------|
| 总字数 | SUM(Chapter.content 字数) | 实时计算 |
| 今日字数 | 今天编辑的章节字数增量 | WritingLog 表或计算 |
| 本周字数 | 本周编辑的章节字数增量 | WritingLog 表或计算 |
| 连续写作天数 | 连续有写作记录的天数 | WritingLog 表 |
| 章节目标进度 | currentWordCount / targetWordCount | 实时计算 |
| 预计阅读时间 | 总字数 / 300（字/分钟） | 实时计算 |

### 10.2 WritingLog 模型（可选）

为了准确追踪每日写作量而不依赖复杂的内容 diff，引入轻量日志：

```prisma
model WritingLog {
  id         Int      @id @default(autoincrement())
  novelId    Int
  chapterId  Int?
  wordCount  Int      // 该次保存新增字数（可为负）
  totalWords Int      // 保存后章节总字数
  createdAt  DateTime @default(now())

  @@index([novelId, createdAt])
}
```

每次章节保存时记录当前字数，通过对比上次记录计算增量。

> 此表在阶段 8 实现，初期统计用简单实时计算。

---

## 十一、技术难点与对策

### 11.1 Markdown 编辑器 SSR 兼容

**问题：** `@uiw/react-md-editor` 依赖 `CodeMirror`，不支持 SSR。

**对策：**
```typescript
import dynamic from "next/dynamic";

const MDEditor = dynamic(
  () => import("@uiw/react-md-editor").then((mod) => mod.default),
  { ssr: false, loading: () => <EditorSkeleton /> }
);
```

### 11.2 自动保存的可靠性

**问题：** 用户关闭标签页时可能丢失未保存内容。

**对策：**
- 3 秒防抖自动保存（POST 到服务端）
- `window.beforeunload` 事件提醒未保存内容
- 编辑器内容同时保存在 `localStorage` 作为二次备份
- 编辑器加载时检查 localStorage 是否有未同步的草稿

### 11.3 AI 分析响应时间

**问题：** Claude API 调用可能需要 5-15 秒，不能阻塞用户。

**对策：**
- 章节保存 API 返回 200 后再异步触发 AI 分析
- 前端显示"分析中..."状态指示器
- 分析完成后通过轮询或 WebSocket 通知前端
- 对于 MVP：保存后前端发第二个请求触发分析，用轮询检查结果

### 11.4 拖拽排序的一致性

**问题：** HTML5 Drag & Drop 实现卷/章排序时，`order` 字段需要批量更新。

**对策：**
- 拖拽完成后，重新计算该父级下所有子项的 order 值
- 使用 Prisma 事务批量更新
- 移动端降级为"上移/下移"按钮

### 11.5 大数据量图谱性能

**问题：** 新增地点和组织后，可能需要新的可视化。

**对策：**
- 初期地点和组织用列表展示（非图谱）
- 角色关系图谱已有 zoom/pan 方案，可容纳 30+ 节点
- 后续可添加"角色-地点-组织"联合图谱

---

## 十二、分阶段开发计划

### 阶段 6A：卷 + 章节重构（预计 2-3 天）

```
目标：建立二层章节结构

□ Volume 数据模型 + 数据库迁移
□ Volume CRUD API（3 条路由）
□ Chapter 模型更新（volumeId, targetWordCount, status）
□ 卷创建/编辑页面
□ 章节列表按卷分组显示
□ 章节创建页新增"所属卷"选择器
□ 章节编辑页新增卷选择 + 目标字数
□ 旧数据兼容：无卷的章节显示在"未分类"区域
□ 学习点：数据库 migration 策略、向后兼容设计
```

### 阶段 6B：Markdown 编辑器 + 创作中心（预计 3-4 天）

```
目标：专业写作界面上线

□ 安装 @uiw/react-md-editor + next/dynamic SSR 兼容
□ MarkdownEditor 组件（封装自动保存 + 防抖）
□ EditorToolbar 组件（字数统计 + 模式切换）
□ 全屏写作模式
□ 专注写作模式（Zen Mode）
□ StructureTree 组件（卷/章树形结构 + 折叠）
□ InfoPanel 组件（右面板基础版：角色列表）
□ WritingLayout 三面板布局
□ 创作中心页面 /novels/[id]/write
□ 章节详情页 Markdown 渲染（替代纯文本）
□ 侧边栏新增"创作中心"导航项
□ 学习点：SSR 兼容处理、防抖实现、localStorage 草稿备份
```

### 阶段 6C：地点 + 组织实体（预计 2 天）

```
目标：扩展设定维度

□ Location 数据模型 + 迁移
□ Location CRUD API（5 条路由）
□ 地点列表页 + 创建/编辑/详情页
□ Organization 数据模型 + 迁移
□ Organization CRUD API（5 条路由）
□ 组织列表页 + 创建/编辑/详情页
□ 侧边栏新增"地点""组织"导航
□ InfoPanel 增强：显示当前章节的地点/组织
□ 学习点：新实体 CRUD 的快速复制模式、DRY vs 清晰度权衡
```

### 阶段 7A：AI 分析 Pipeline（预计 3-4 天）

```
目标：AI 自动识别上线

□ 安装 @anthropic-ai/sdk
□ AI 分析 API 路由（POST /api/novels/[id]/analyze）
□ Prompt 工程设计（7 种提取类型的 System Prompt）
□ JSON Schema 约束 AI 输出格式
□ PendingConfirmation 数据模型 + 迁移
□ PendingConfirmation CRUD API
□ 分析结果写入 Pending 表
□ 章节保存后自动触发分析
□ 前端分析状态指示器
□ 学习点：Claude API 集成、Prompt Engineering、
           Structured Output、异步任务处理
```

### 阶段 7B：待确认区 UI（预计 2-3 天）

```
目标：用户审核 AI 建议的完整交互

□ PendingList + PendingCard 组件
□ 待确认区页面 /novels/[id]/pending
□ 筛选功能（按类型/状态/章节）
□ 确认操作：创建实体 + 更新 pending 状态
□ 拒绝操作：标记为 REJECTED
□ 合并操作：选择目标实体合并
□ 编辑操作：修改 AI 建议后再确认
□ 批量确认功能
□ 侧边栏待确认数量徽章
□ 通知提示："发现 3 个新角色"
□ 学习点：复杂状态管理、多态操作设计、乐观更新
```

### 阶段 7C：AI 冲突检测（预计 2 天）

```
目标：设定一致性检查

□ 冲突检测 Prompt 设计
□ 对比已有设定（年龄、阵营、关系、世界观规则）
□ 冲突结果展示
□ 冲突不自动修改，仅提示
□ 学习点：AI 推理准确性、假阳性处理
```

### 阶段 8A：写作统计（预计 2 天）

```
目标：写作数据分析

□ WritingLog 数据模型 + 迁移
□ 章节保存时记录写作日志
□ 写作统计 API
□ WritingStats 组件
□ 统计仪表盘页面 /novels/[id]/statistics
□ 字数图表（简易 CSS 柱状图）
□ 连续天数计算
□ 学习点：数据聚合计算、无第三方图表库的纯 CSS 可视化
```

### 阶段 8B：进阶功能（预计 3 天）

```
目标：深度整合

□ ChapterReference 数据模型 + 迁移
□ AI 分析时自动填充引用关系
□ 角色出场统计
□ 地点/组织引用查询
□ 拖拽排序（HTML5 Drag & Drop）
□ 导入/导出增强（新实体支持）
□ 输入/总览模式切换
```

### 阶段 9：测试 + 打磨（预计 2-3 天）

```
目标：质量保证

□ Volume/Location/Organization API 测试
□ AI 分析 API Mock 测试
□ PendingConfirmation 业务流程测试
□ MarkdownEditor 组件测试
□ StructureTree 交互测试
□ 集成测试（完整 AI 分析流程）
□ 性能检查（Bundle 分析）
□ 文档更新
```

---

## 附录 A：面试亮点速查

### "这个项目最让你自豪的技术决策是什么？"

> **AI 安全机制——待确认区。** AI 分析结果不能直接写入数据库，而是进入独立的 `PendingConfirmation` 表等待人工审核。这个设计基于一个原则：AI 是辅助工具，不是决策者。技术上用多态关联（type + targetEntityType/targetEntityId）实现灵活的建议存储，用状态机（PENDING → CONFIRMED/REJECTED/MERGED）管理审核流程。

### "你怎么设计 AI 分析的 prompt？"

> 四个关键设计：1) System Prompt 明确定位（"你是分析助手，只提取明确出现的信息"）；2) 提供已有设定作上下文（known_characters, known_locations），降低误识别率；3) JSON Schema 约束输出格式，确保可解析；4) 每个识别项必须附带原文证据（evidence 字段），让用户能追溯到原文。

### "Markdown 编辑器怎么处理 SSR 问题？"

> 使用 Next.js 的 `dynamic import` + `ssr: false`。编辑器库（CodeMirror）依赖浏览器 API，不能在服务端渲染。关键是：1) 提供 loading skeleton 避免布局跳动；2) 编辑器内容用 localStorage 做离线备份防止数据丢失；3) 预览模式复用相同的 Markdown 渲染逻辑保证编辑/预览一致性。

### "自动保存怎么实现的？"

> 三层策略：1) 3 秒防抖的自动 POST 保存；2) `window.beforeunload` 事件在关闭前强制保存；3) localStorage 草稿备份作为最后防线。编辑器加载时检查 localStorage 是否有未同步的草稿并提示恢复。

---

## 附录 B：风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| AI API 费用过高 | 成本不可控 | 内容 hash 去重、字数分段、手动触发开关 |
| AI 分析质量不稳定 | 用户不信任 AI | 待确认区 + evidence 追溯，用户始终有最终决定权 |
| Markdown 编辑器性能 | 大章节（>1 万字）卡顿 | 虚拟滚动（后续优化）、分段编辑 |
| 数据库迁移风险 | 现有数据丢失 | 所有新增字段有默认值或可选，不破坏现有数据 |
| 移动端三面板布局 | 小屏幕不可用 | 移动端默认只显示编辑器，左右面板切换为抽屉 |

---

> **文档版本：** v1.0  
> **编写日期：** 2026-06-02  
> **状态：** 等待审核
