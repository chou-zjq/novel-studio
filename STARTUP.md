# Novel Studio 启动指南

一分钟跑通项目，无需手动安装数据库。

## 前提条件

| 依赖 | 最低版本 | 说明 |
|------|---------|------|
| **Node.js** | 18+ | 推荐 20 LTS |
| **Git** | 任意 | 仅克隆项目需要 |
| **npm** | 9+ | 随 Node.js 自带 |

**不需要手动安装 PostgreSQL** — Prisma Dev 会自动启动一个本地实例。

## 快速启动（3 步）

```bash
# 1. 安装依赖
npm install

# 2. 同步数据库 Schema（首次执行，约 30 秒）
npx prisma db push

# 3. 一键启动
npm run dev
```

浏览器访问 **http://localhost:3000**。

> `npm run dev` 通过 `concurrently` 同时启动两个进程：
> - Prisma Dev（本地 PostgreSQL，端口 51214）
> - Next.js Dev Server（端口 3000）

## Windows 桌面快捷方式

| 文件 | 用途 |
|------|------|
| `启动.bat` | 可见终端启动，含完整日志，适合调试 |
| `启动.vbs` | 后台静默启动 + 自动打开浏览器，适合日常使用 |
| `停止.bat` | 精准关闭端口 3000 + 51214 的进程 |

推荐将 `启动.vbs` 发送到桌面快捷方式，像原生应用一样使用。

## 首次安装详细说明

```bash
# 克隆项目
git clone <repo-url> novel-studio
cd novel-studio

# 安装依赖（首次约 2-3 分钟）
npm install

# 同步数据库（创建表结构）
npx prisma db push

# 启动
npm run dev
```

## 故障排除

### 端口被占用

```
Error: listen EADDRINUSE: address already in use :::3000
```

双击运行 `停止.bat`，或手动：

```bash
# Windows
netstat -ano | findstr :3000
taskkill /F /PID <PID>

# macOS / Linux
lsof -i :3000
kill -9 <PID>
```

### Prisma Dev 启动失败

```bash
# 清理 Prisma Dev 缓存后重试
npx prisma dev --clean
```

### 依赖安装失败

```bash
# 清除 npm 缓存后重试
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### 数据库 Schema 不同步

```bash
# 重置数据库（会清空数据！）
npx prisma db push --force-reset
```

## 可用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发环境（DB + Next.js） |
| `npm run build` | 生产构建 |
| `npm start` | 启动生产服务器 |
| `npm test` | 运行全部 31 个测试 |
| `npm run test:watch` | 监视模式测试 |
| `npx prisma db push` | 同步数据库 Schema |
| `npx prisma studio` | 打开数据库管理界面 |

## 项目初始化数据

项目启动后没有任何数据。你可以：

1. 在首页点击"创建第一部小说"
2. 在仪表盘中添加角色、世界观、章节、时间线
3. 使用导入功能恢复之前的项目数据（JSON 格式）
