# Novel Studio 部署指南

三种部署方案，按需选择。

## 方案对比

| | VPS 自部署 | Railway / Render | Docker |
|---|---|---|---|
| 难度 | 中等 | 简单 | 中等 |
| 月费 | ~$5-10 | 免费额度 / ~$5 | 取决于宿主机 |
| 可控性 | 高 | 中 | 高 |
| 适合场景 | 长期使用 | 快速展示 | 统一运维 |

---

## 方案一：VPS 自部署（推荐）

### 环境准备（以 Ubuntu 22.04 为例）

```bash
# 安装 Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PostgreSQL（生产环境使用独立 PG）
sudo apt-get install -y postgresql

# 创建数据库和用户
sudo -u postgres psql
postgres=# CREATE USER novel_studio WITH PASSWORD '你的密码';
postgres=# CREATE DATABASE novel_studio OWNER novel_studio;
postgres=# \q
```

### 部署步骤

```bash
# 1. 克隆项目
git clone <repo-url> /opt/novel-studio
cd /opt/novel-studio

# 2. 安装依赖
npm ci --omit=dev

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env，设置 DATABASE_URL
# DATABASE_URL="postgresql://novel_studio:你的密码@localhost:5432/novel_studio?sslmode=disable"

# 4. 构建
npm run build

# 5. 同步数据库
npx prisma db push

# 6. 启动
npm start
# 默认监听 http://localhost:3000
```

### 使用 PM2 守护进程

```bash
# 安装 PM2
npm install -g pm2

# 启动并命名
pm2 start npm --name "novel-studio" -- start

# 开机自启
pm2 save
pm2 startup

# 常用命令
pm2 status          # 查看状态
pm2 logs novel-studio  # 查看日志
pm2 restart novel-studio  # 重启
```

### Nginx 反向代理

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# 测试并重载 Nginx
sudo nginx -t
sudo systemctl reload nginx
```

### HTTPS（Let's Encrypt）

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## 方案二：Railway / Render（零运维）

### Railway

1. 在 [railway.app](https://railway.app) 创建新项目
2. 选择 "Deploy from GitHub repo"
3. 添加 PostgreSQL 服务（Railway 自动注入 `DATABASE_URL`）
4. 设置 Build Command: `npm run build && npx prisma db push`
5. 设置 Start Command: `npm start`

### Render

1. 在 [render.com](https://render.com) 创建 Web Service
2. 连接 GitHub 仓库
3. 环境变量：Render 的 PostgreSQL 会自动提供 `DATABASE_URL`
4. Build Command: `npm ci && npm run build && npx prisma db push`
5. Start Command: `npm start`

> 两个平台都提供 PostgreSQL 并自动注入连接字符串，无需手动配置数据库。

---

## 方案三：Docker

### Dockerfile

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package*.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV DATABASE_URL="postgresql://user:pass@host:5432/db"
RUN npx prisma generate
RUN npm run build

FROM base AS runner
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
```

### docker-compose.yml

```yaml
version: "3.9"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://novel_studio:password@db:5432/novel_studio
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: novel_studio
      POSTGRES_PASSWORD: password
      POSTGRES_DB: novel_studio
    volumes:
      - pgdata:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  pgdata:
```

```bash
docker compose up -d
```

---

## 生产环境检查清单

- [ ] 修改默认密码（如有）
- [ ] 配置 HTTPS
- [ ] 设置防火墙（仅开放 80/443）
- [ ] 配置数据库定期备份
- [ ] 设置日志轮转
- [ ] 测试导出/导入功能
- [ ] 确认文件上传大小限制

### 数据库备份（VPS）

```bash
# 每日备份脚本
#!/bin/bash
pg_dump novel_studio > "/backup/novel-studio-$(date +%Y%m%d).sql"

# 添加到 crontab（每天凌晨 3 点）
0 3 * * * /opt/backup.sh

# 保留最近 7 天的备份
find /backup -name "*.sql" -mtime +7 -delete
```
