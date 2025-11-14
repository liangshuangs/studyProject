# studyProject - 学习网站

一个基于 SvelteKit + Fastify + Prisma + SQLite 的学习网站项目，支持小学/初中/高中三个年级的英语/语文/数学课程学习。

## 技术栈

### 前端
- **SvelteKit** - 现代化的 Svelte 全栈框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Skeleton UI** - Svelte 组件库

### 后端
- **Node.js** - JavaScript 运行时
- **Fastify** - 高性能 Web 框架
- **TypeScript** - 类型安全
- **Prisma** - 现代化的 ORM
- **SQLite** - 轻量级数据库
- **JWT** - 身份认证
- **bcryptjs** - 密码加密

## 项目结构

```
studyProject/
├── apps/
│   ├── web/                      # SvelteKit 前端应用
│   │   ├── src/
│   │   │   ├── routes/           # 路由页面
│   │   │   ├── lib/
│   │   │   │   ├── api/          # API 客户端
│   │   │   │   ├── components/   # 组件
│   │   │   │   └── stores/       # 状态管理
│   │   │   └── app.postcss       # 全局样式
│   │   └── package.json
│   └── api/                      # Fastify 后端应用
│       ├── src/
│       │   ├── routes/           # API 路由
│       │   └── index.ts          # 入口文件
│       └── package.json
└── packages/
    └── db/                       # 数据库包
        ├── prisma/
        │   ├── schema.prisma     # 数据模型
        │   └── seed.ts           # 种子数据
        └── package.json
```

## 快速开始

### 前置要求
- Node.js >= 18
- pnpm >= 8

### 安装依赖

```bash
pnpm install
```

### 数据库初始化

```bash
# 进入数据库包目录
cd packages/db

# 生成 Prisma 客户端（如果网络问题，多尝试几次）
pnpm prisma generate

# 运行数据库迁移
pnpm prisma migrate dev --name init

# 填充种子数据
pnpm db:seed
```

### 启动开发服务器

**方式一：分别启动（推荐）**

```bash
# 终端 1 - 启动后端 API (端口 4000)
cd apps/api
pnpm dev

# 终端 2 - 启动前端 Web (端口 3000)
cd apps/web
pnpm dev
```

**方式二：从根目录启动**

```bash
# 终端 1 - 启动后端
pnpm dev:api

# 终端 2 - 启动前端
pnpm dev:web
```

### 访问应用

- 前端: http://localhost:3000
- 后端 API: http://localhost:4000

## 功能特性

- ✅ 用户注册/登录（本地账号密码）
- ✅ 学科分类（英语/语文/数学）
- ✅ 年级分类（小学/初中/高中）
- ✅ 课程管理
- ✅ 课节内容展示
- 🚧 用户选课
- 🚧 学习进度跟踪

## API 端点

### 认证
- `POST /auth/register` - 用户注册
- `POST /auth/login` - 用户登录

### 学科与年级
- `GET /subjects` - 获取学科列表
- `GET /subjects/grades` - 获取年级列表

### 课程
- `GET /courses` - 获取课程列表（支持 subject 和 grade 查询参数）
- `GET /courses/:id` - 获取课程详情

### 课节
- `GET /lessons/:id` - 获取课节详情

## 环境变量

### 后端 (apps/api/.env)
```env
PORT=4000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
DATABASE_URL=file:../../packages/db/prisma/dev.db
```

### 前端 (apps/web/.env)
```env
PUBLIC_API_BASE_URL=http://localhost:4000
```

## 数据模型

- **User** - 用户
- **Subject** - 学科
- **GradeLevel** - 年级
- **Course** - 课程
- **Lesson** - 课节
- **Enrollment** - 选课记录
- **Progress** - 学习进度

## 常见问题

### Prisma 网络问题

如果遇到 Prisma 下载二进制文件失败，可以：

1. 配置代理
2. 多次重试 `pnpm prisma generate`
3. 或手动下载对应平台的二进制文件

### Node.js 版本问题

确保使用 Node.js 18 或更高版本：
```bash
node --version  # 应该 >= v18.0.0
```

## 开发说明

- 前端使用 Svelte 5 的 runes 语法
- 后端使用 ESM 模块格式
- 数据库文件位于 `packages/db/prisma/dev.db`（本地开发）
- JWT Token 存储在浏览器 localStorage

## 许可

MIT
# studyProject
