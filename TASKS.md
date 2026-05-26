# Tasks

## 阶段 1 — 基础搭建（已完成 ✅）

- [x] Next.js + TypeScript + TailwindCSS 初始化
- [x] Prisma + PostgreSQL 配置
- [x] Novel 数据模型
- [x] Novel CRUD API（GET/POST/PUT/DELETE）
- [x] 小说列表页（Server Component）
- [x] 小说创建页（Client Component）
- [x] 小说编辑页（Client Component）
- [x] API 边界处理（404 / 400）
- [x] 首页入口页面

## 阶段 2 — 角色系统（已完成 ✅）

- [x] Character 数据模型设计
- [x] Character ↔ Novel 外键关联（Cascade 删除）
- [x] Character CRUD API（嵌套 + 扁平混合路由）
- [x] 角色列表页（小说详情页内嵌，Server Component）
- [x] 角色创建/编辑页（Client Component）
- [x] 角色表单字段设计（姓名、性格标签、背景故事）
- [x] 导航流优化（列表 → 详情 → 角色管理）

## 阶段 3 — 世界观 + 大纲 + 时间线（已完成 ✅）

- [x] WorldSetting 数据模型（邻接表树形结构，parentId 自引用）
- [x] Chapter 数据模型 + order 排序
- [x] TimelineEvent 数据模型（初版 eventTime 字符串）
- [x] 三个模块 CRUD API（6 条路由，嵌套+扁平混合）
- [x] 小说详情页升级为创作仪表盘（四模块一览）
- [x] 世界观创建/编辑页（含父级选择器）
- [x] 章节创建/编辑页（含序号设置）
- [x] 时间线创建/编辑页（含时间参考字段）

## 阶段 4 — 产品级 UI/UX 架构重构（已完成 ✅）

### 4.1 基础设施
- [x] 安装 lucide-react、framer-motion、d3-force
- [x] 深色模式系统（CSS 变量 + ThemeProvider + 默认暗色）
- [x] 侧边栏导航布局（app/novels/[id]/layout.tsx）
- [x] 小说列表页暗色模式适配

### 4.2 数据层
- [x] Character 模型加 alignment 字段
- [x] CharacterRelation 数据模型（多对多自引用 + @@unique）
- [x] CharacterRelation CRUD API（5 条路由）
- [x] 角色表单加入 alignment 字段

### 4.3 角色系统重构
- [x] 角色列表独立页面（搜索/筛选）
- [x] 角色详情页（完整档案 + 关系列表）
- [x] 角色关系图谱（D3-force SVG，点击高亮连线 + tooltip）
- [x] 角色关系添加页（关系类型选择器）
- [x] 角色关系删除功能

### 4.4 世界观系统重构
- [x] 世界观树状视图（展开/折叠层级 + 递归缩进）
- [x] 世界观条目详情页（面包屑导航，parentId 链构建路径）
- [x] 树节点悬停操作（添加子级按钮，?parentId= 参数）
- [x] 世界观创建页支持 URL 参数预选父级

### 4.5 剧情与时间线重构
- [x] 大纲章节列表独立页面（按 order 排序，字数统计）
- [x] 章节详情页（前后章导航 + 目录入口）
- [x] CSS 垂直时间线可视化（圆点连线 + 展开/折叠）
- [x] 时间线事件详情页

### 4.6 动画与体验
- [x] 页面过渡动画（framer-motion template.tsx，fade + slide）
- [x] StaggerList 交错入场列表组件
- [x] Skeleton 骨架屏（Line/Card/List 三变体）
- [x] EmptyState 空状态插画组件
- [x] ChapterList 集成动画和空状态

### 4.7 完善
- [x] 移动端响应式（ResponsiveLayout，侧边栏变抽屉 + 遮罩 + 滚动锁定）
- [x] 全局错误边界（app/error.tsx）
- [x] 小说级错误边界（app/novels/[id]/error.tsx）
- [x] 键盘快捷键（Ctrl+Shift+C/W/O/T/D，输入框内自动禁用）
- [x] Bug 修复：ThemeProvider SSR 条件渲染导致 useTheme() 报错

## 阶段 4.5 — 产品审查与体验优化（已完成 ✅）

### 4.5.1 表单样式统一
- [x] 创建全局表单 CSS 类（.form-input, .form-textarea, .form-select）
- [x] 创建全局按钮 CSS 类（.form-btn-primary, .form-btn-danger, .form-link）
- [x] 创建全局文本 CSS 类（.form-label, .form-hint, .form-error）
- [x] 11 个表单页面全部迁移到新 CSS 类
- [x] 首页硬编码颜色替换为 CSS 变量

### 4.5.2 导航一致性
- [x] 所有模块创建/编辑/删除后返回来源模块页面（非仪表盘）
- [x] 角色详情页添加返回角色列表按钮
- [x] 角色编辑页添加返回上级按钮
- [x] 角色关系页面添加返回上级按钮

### 4.5.3 仪表盘优化
- [x] 抽取 DashboardSections.tsx 组件（accordion 折叠面板）
- [x] 小说详情页重构为薄 Server Component
- [x] 四模块默认折叠，点击展开

### 4.5.4 角色系统增强
- [x] 新增角色关系编辑页面（修复 404）
- [x] 自定义关系类型支持（预设 + 自定义输入）
- [x] 编辑时自动识别预设/自定义关系类型
- [x] RelationList 添加编辑链接

### 4.5.5 角色关系图谱增强
- [x] 关系连线标注关系类型文字
- [x] 点击角色显示侧边信息面板
- [x] 选中角色时未连接节点半透明（dimming）
- [x] 面板显示角色完整信息 + 所有关系

### 4.5.6 统一细节
- [x] 空状态统一使用 EmptyState 组件
- [x] 编辑按钮统一 Pencil 图标 + "编辑"文字
- [x] 移除 WorldTreeView 无意义 "叶子" 标签

## 阶段 4.6 — 时间线排序重构（已完成 ✅）

- [x] TimelineEvent 数据模型变更（eventTime → year + month + order）
- [x] Schema 同步（db push + prisma generate）
- [x] API GET 支持 ?year= 查询参数筛选
- [x] API POST/PUT 接受 year/month 替代 eventTime
- [x] 时间线列表页改造为历年表（年份分组卡片）
- [x] 年内时间线视图（months 排序，?year=XXXX）
- [x] TimelineView 组件适配年月标签
- [x] 创建表单：年份输入 + 月份下拉替代自由文本
- [x] 编辑表单：加载并保存 year/month
- [x] 详情页：显示 "YYYY年 M月" 标签
- [x] 仪表盘 DashboardSections 适配年月字段
- [x] 旧数据迁移（修复 null year）

## 阶段 4.7 — 时间线系统重构：年号 + 统一时间线（已完成 ✅）

- [x] Timeline 数据模型（年号/纪元，order 排序）
- [x] TimelineEvent 新增 timelineId FK（Cascade 删除）
- [x] Novel 新增 timelines 关联
- [x] 数据迁移：为每部小说创建默认年号"未分类"并归入现有事件
- [x] Timeline CRUD API（`/api/novels/[id]/timelines` + `/api/timelines/[id]`）
- [x] TimelineEvent API 改造：POST 必填 timelineId，GET 支持 ?timelineId= 筛选，全局排序
- [x] 年号创建/编辑页面（`/timeline-events/timelines/new` + `/timelines/[timelineId]/edit`）
- [x] 时间线主页重构：年号标签栏（横向 tabs）+ 统一 CSS 垂直时间线
- [x] 事件创建/编辑表单新增"所属年号"下拉选择器
- [x] 事件详情页显示所属年号标签
- [x] TimelineView 组件：年号变更时插入分隔条（era divider）
- [x] DashboardSections 适配（事件摘要显示年号名）
- [x] 全局排序规则：timeline.order → year → month → event.order → createdAt

## 阶段 4.8 — 产品打磨与体验深化（已完成 ✅）

### 4.8.1 UI 原子标准化
- [x] 创建 BackButton 统一返回组件（替换 16 个文件中的 3 种不一致风格）
- [x] 新增 `.btn-primary` / `.btn-ghost` 按钮 CSS class（8 个列表页迁移）
- [x] 新增 `.page-title` / `.section-title` 排版 CSS class（20+ 页面迁移）
- [x] 修复 EditRelationForm 缺失 `useRouter()` 调用
- [x] 修复 timeline-events/new 缺失 `Link` 导入
- [x] 修复 EmptyState children→action 属性错误
- [x] tsconfig 排除 scripts 目录（过期的迁移脚本）

### 4.8.2 首页改版
- [x] 空状态：BookOpen 图标 + 入驻引导文案 + "创建第一部小说"入口
- [x] 最近项目网格：显示最新 5 部小说卡片（含角色/设定/章节/事件统计）
- [x] "查看全部"入口（当小说数 > 5 时显示）

### 4.8.3 仪表盘重设计
- [x] 从 accordion 折叠面板改为统计卡片（4 卡）+ 最近动态列表
- [x] 统计卡片：角色数/世界观数/章节数/事件数，点击跳转对应模块
- [x] 每个模块显示最近 3 条记录 + "添加"/"全部"链接
- [x] DashboardSections.tsx 保留但不再引用（内部组件可后续清理）

### 4.8.4 加载状态
- [x] 创建 LoadingSkeleton 组件（脉冲动画骨架）
- [x] 新增 6 个 loading.tsx（/novels, /novels/[id], /characters, /chapters, /world-settings, /timeline-events）

### 4.8.5 章节阅读器
- [x] 正文字号 17px + leading-relaxed
- [x] 段落间距 mb-5
- [x] 页头显示字数统计

### 4.8.6 角色图谱缩放
- [x] 安装 d3-zoom + d3-selection（含 @types/）
- [x] 滚轮缩放（scaleExtent 0.3–3x）+ 拖拽平移
- [x] 所有图形元素包裹 `<g>` 受 zoom transform 控制
- [x] 底部提示更新："滚轮缩放 · 拖拽平移 · 点击节点查看详情"

### 4.8.7 数据导出
- [x] JSON 导出 API（`/api/novels/[id]/export`）：含全部 7 表数据
- [x] Markdown 导出 API（`/api/novels/[id]/export/markdown`）：结构化可读文档
- [x] 仪表盘页头添加 "JSON" + "MD" 导出按钮

### 4.8.8 数据导入
- [x] 导入 API（`POST /api/novels/import`）：含 ID 重新映射 + 世界观父子关系重建
- [x] 导入页面（`/novels/import`）：文件上传 + 粘贴 JSON
- [x] 小说列表页添加 "导入" 入口

### 4.8.9 时间线筛选持久化
- [x] 创建事件页：返回按钮 + 提交重定向保留 `?timelineId=`
- [x] 事件详情页：返回按钮带上事件所属年号筛选
- [x] 编辑事件页：删除后重定向带筛选；提交后返回详情页

### 4.8.10 移动端打磨
- [x] 侧边栏抽屉 slide-in/out 过渡动画 + 遮罩 fade
- [x] 关闭按钮改为固定浮层圆形按钮（不遮挡侧边栏内容）
- [x] 表单控件 `@media (max-width:640px)` 适配（padding + font-size）

### 4.8.11 表单体验
- [x] 7 个创建表单首字段添加 autoFocus（小说/角色/章节/世界观/年号/事件/关系）

## 阶段 4.9 — 批量操作 + 图谱折叠 + 启动优化（已完成 ✅）

### 4.9.1 批量删除 API
- [x] `DELETE /api/characters/batch` — 角色批量删除
- [x] `DELETE /api/chapters/batch` — 章节批量删除
- [x] `DELETE /api/timeline-events/batch` — 时间线事件批量删除
- [x] `DELETE /api/world-settings/batch` — 世界观设定批量删除
- [x] 统一使用 Prisma `deleteMany` 单次 SQL 完成

### 4.9.2 共享批量操作组件
- [x] 创建 `BatchActionBar.tsx`（framer-motion spring 动画 + confirm 防误操作）
- [x] 底部浮动设计（`fixed bottom-6`），不占用列表空间
- [x] 支持自定义标签（"角色"/"章节"/"事件"/"设定"）

### 4.9.3 角色列表批量选择
- [x] CharacterListView 添加复选框（与导航链接分离）
- [x] 选中项蓝色边框高亮
- [x] 集成 BatchActionBar

### 4.9.4 章节列表批量选择
- [x] ChapterList 添加复选框
- [x] 选中项序号区高亮
- [x] 集成 BatchActionBar

### 4.9.5 时间线事件批量选择
- [x] TimelineView 添加复选框（在时间节点圆点前）
- [x] 选中状态沿 TimelineItem 传递
- [x] 集成 BatchActionBar

### 4.9.6 世界观设定批量选择
- [x] WorldTreeView 添加复选框（在展开按钮前）
- [x] selectedIds/onToggle 沿递归树传递
- [x] 选中节点左边框高亮
- [x] 集成 BatchActionBar

### 4.9.7 关系图谱折叠优化
- [x] 创建 `CharacterGraphSection.tsx` 可折叠包装组件
- [x] 默认折叠（渐进式披露，不遮挡角色列表）
- [x] 折叠栏显示概览（图标 + badge "N个角色 · M个关系"）
- [x] 展开后 500px 画布（原 400px）
- [x] CharacterGraph 新增 `height?` prop（默认 400，向后兼容）

### 4.9.8 一键启动优化
- [x] 安装 `concurrently` 统一管理双进程
- [x] `npm run dev` 同时启动 Prisma Dev + Next.js
- [x] 创建 `启动.bat`（可见终端 + 自动安装依赖 + 打开浏览器）
- [x] 创建 `启动.vbs`（后台静默 + 自动打开浏览器）
- [x] 创建 `停止.bat`（精准端口关闭，不影响其他 Node 应用）
- [x] 更新 README.md 启动说明

### 4.9.9 决策变更
- [x] 移除 AI 集成计划（用户决定不纳入当前开发路线）
- [x] 将测试体系提升为下一阶段最高优先级

## 阶段 5 — 测试体系（已完成 ✅）

### 5.1 测试框架搭建
- [x] 安装 Vitest + @testing-library/react + @testing-library/jest-dom + jsdom + @vitejs/plugin-react + @testing-library/user-event
- [x] 创建 `vitest.config.ts`（jsdom 环境 + @ alias + setup file）
- [x] 创建 `tests/setup.ts`（jest-dom matcher 扩展）
- [x] `package.json` 添加 `npm test` / `npm run test:watch` 脚本

### 5.2 API 路由测试（15 个）
- [x] 小说 GET 列表（有数据 + 空数组）
- [x] 小说 POST 创建（成功 + 空标题 + 缺字段）
- [x] 小说 GET 单个（找到 + 404）
- [x] 小说 PUT 更新（成功 + 404）
- [x] 小说 DELETE 删除（成功 + 404）
- [x] 批量删除（成功 + 空数组 + 缺字段 + 非数字过滤）

### 5.3 组件测试（10 个）
- [x] BatchActionBar（隐藏/显示/confirm 确认/confirm 取消/清空选择）
- [x] ThemeProvider（默认暗色/双向切换/localStorage 持久化/DOM class 同步）

### 5.4 纯函数测试（6 个）
- [x] buildTree（空数组/单根/两层/三层/多根/孤儿节点）

### 5.5 测试统计
- [x] 6 个测试文件，31 个测试用例，全部通过
- [x] TypeScript 零错误

## 阶段 6 — Markdown 编辑器（计划中）

### 6.1 编辑器集成
- [ ] 选择 Markdown 编辑器库（@uiw/react-md-editor / milkdown / 自研）
- [ ] 替换章节编辑页的纯 `<textarea>`
- [ ] 暗色模式适配
- [ ] 移动端适配

### 6.2 预览模式
- [ ] 实时预览（编辑/预览左右分栏或切换）
- [ ] 预览样式与阅读器一致

### 6.3 工具栏
- [ ] 标题（H1-H3）、加粗、斜体
- [ ] 快捷键支持（Ctrl+B 加粗等）

## 阶段 7 — 章节阅读器增强（计划中）

### 7.1 字体设置
- [ ] 字体大小切换（小/中/大），localStorage 持久化
- [ ] CSS 自定义属性动态切换

### 7.2 阅读进度
- [ ] 阅读进度追踪（当前章节 + 滚动位置百分比）
- [ ] IntersectionObserver 自动标记已读章节

## 阶段 8 — 测试补充（计划中）

### 8.1 其余 API 测试
- [ ] 角色 CRUD API（含批量删除）
- [ ] 章节 API（含批量删除）
- [ ] 世界观 API（含树形结构 + 批量删除）
- [ ] 时间线 API（含年号筛选 + 批量删除）
- [ ] 角色关系 API
- [ ] 导入导出 API

### 8.2 其余组件测试
- [ ] CharacterGraph（D3 渲染 + 节点点击 + zoom 行为）
- [ ] WorldTreeView 渲染（checkbox 交互 + 展开/折叠）
- [ ] CharacterListView（搜索筛选 + 批量选择流程）
- [ ] TimelineView（年号分隔条 + 展开/折叠）

### 8.3 集成测试
- [ ] 完整用户流程：创建小说 → 添加角色 → 建立关系 → 批量删除 → 导出

## 阶段 9 — 长期规划（待定）

- [ ] 自动备份机制（定时 + 关闭前 beforeunload 提醒）
- [ ] 导入去重检测（基于标题 + 数据指纹）
- [ ] 性能优化（Bundle 分析 + next/dynamic 懒加载）
- [ ] 图谱节点 label 碰撞检测（>30 角色时）
- [ ] 用户认证系统
- [ ] 版本历史与回滚
- [ ] 多设备同步
