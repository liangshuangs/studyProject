# studyProject - 学习网站

一个基于 SvelteKit + Fastify + Prisma + SQLite 的在线学习平台，支持小学/初中/高中三个年级的英语/语文/数学课程学习，提供课程内容、练习题等完整学习功能。

## 技术栈

### 前端
- **SvelteKit 2.x** - 现代化的 Svelte 全栈框架
- **Svelte 5** - 使用最新的 runes 语法
- **TypeScript** - 类型安全开发
- **Tailwind CSS 3.x** - 实用优先的 CSS 框架
- **Skeleton UI** - Svelte 组件库
- **Vite** - 快速的构建工具

### 后端
- **Node.js** - JavaScript 运行时环境
- **Fastify** - 高性能 Web 框架
- **TypeScript** - 类型安全开发
- **Prisma** - 现代化的 ORM
- **SQLite** - 轻量级嵌入式数据库
- **JWT** - JSON Web Token 身份认证
- **bcryptjs** - 密码安全加密

## 项目结构

```
studyProject/
├── apps/
│   ├── web/                      # SvelteKit 前端应用
│   │   ├── src/
│   │   │   ├── routes/           # 路由页面
│   │   │   │   ├── admin/        # 管理后台
│   │   │   │   ├── course/       # 课程页面
│   │   │   │   ├── lesson/       # 课节页面
│   │   │   │   └── subjects/     # 学科页面
│   │   │   ├── lib/
│   │   │   │   ├── api/          # API 客户端
│   │   │   │   ├── components/   # 可复用组件
│   │   │   │   └── stores/       # Svelte 状态管理
│   │   │   └── app.postcss       # 全局样式
│   │   └── package.json
│   └── api/                      # Fastify 后端应用
│       ├── src/
│       │   ├── routes/           # API 路由
│       │   │   ├── admin.ts      # 管理接口
│       │   │   ├── lessons.ts    # 课节接口
│       │   │   └── ...
│       │   └── index.ts          # 应用入口
│       └── package.json
└── packages/
    └── db/                       # 数据库共享包
        ├── prisma/
        │   ├── schema.prisma     # 数据模型定义
        │   ├── seed.ts           # 种子数据脚本
        │   └── migrations/       # 数据库迁移文件
        └── package.json
```

## 快速开始

### 前置要求
- **Node.js** >= 18
- **pnpm** >= 8

### 安装依赖

```bash
pnpm install
```

### 数据库初始化

```bash
# 进入数据库包目录
cd packages/db

# 生成 Prisma 客户端（如遇网络问题可多次重试）
pnpm prisma generate

# 运行数据库迁移
pnpm prisma migrate dev

# 填充种子数据（创建测试数据）
pnpm db:seed
```

### 启动开发服务器

**方式一：分别启动（推荐）**

```bash
# 终端 1 - 启动后端 API 服务 (端口 4000)
cd apps/api
pnpm dev

# 终端 2 - 启动前端应用 (端口 3000)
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

- 前端应用: http://localhost:3000
- 后端 API: http://localhost:4000

## 功能特性

### 已实现功能
- ✅ 用户注册/登录系统（基于 JWT）
- ✅ 学科分类（英语/语文/数学）
- ✅ 年级分类（小学/初中/高中）
- ✅ 课程管理（按学科和年级筛选）
- ✅ 课节内容展示
- ✅ 练习题系统（填空题支持）
- ✅ 管理后台（课程、课节、练习管理）

### 开发中功能
- 🚧 用户选课功能
- 🚧 学习进度跟踪
- 🚧 更多题型支持（选择题、判断题等）
- 🚧 学习统计与报表

## API 端点

### 认证相关
- `POST /auth/register` - 用户注册
- `POST /auth/login` - 用户登录

### 学科与年级
- `GET /subjects` - 获取学科列表
- `GET /subjects/grades` - 获取年级列表

### 课程相关
- `GET /courses` - 获取课程列表（支持 `subject` 和 `grade` 查询参数）
- `GET /courses/:id` - 获取课程详情（包含课节列表）

### 课节相关
- `GET /lessons/:id` - 获取课节详情

### 练习相关
- `GET /lessons/:id/exercises` - 获取课节的所有练习题
- `GET /admin/exercises/:lessonId` - 获取指定课节的练习题（管理接口）
- `POST /admin/exercises` - 创建新练习题
- `PUT /admin/exercises/:id` - 更新练习题
- `DELETE /admin/exercises/:id` - 删除练习题

## 环境变量配置

### 后端配置 (apps/api/.env)
```env
PORT=4000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
DATABASE_URL=file:../../packages/db/prisma/dev.db
```

### 前端配置 (apps/web/.env)
```env
PUBLIC_API_BASE_URL=http://localhost:4000
```

## 数据模型

| 模型 | 说明 |
|------|------|
| **User** | 用户账户信息 |
| **Subject** | 学科（英语/语文/数学） |
| **GradeLevel** | 年级（小学/初中/高中） |
| **Course** | 课程（关联学科和年级） |
| **Lesson** | 课节（课程的子章节） |
| **Exercise** | 练习题（关联课节） |
| **Enrollment** | 选课记录（用户-课程关系） |
| **Progress** | 学习进度（用户-课节关系） |

## 常见问题

### Prisma 网络问题

如果遇到 Prisma 下载二进制文件失败：

1. 配置 npm 代理或 VPN
2. 多次重试 `pnpm prisma generate`
3. 手动下载对应平台的二进制文件到 `node_modules/@prisma/engines`

### Node.js 版本问题

确保使用 Node.js 18 或更高版本：
```bash
node --version  # 应输出 >= v18.0.0
```

推荐使用 [nvm](https://github.com/nvm-sh/nvm) 或 [fnm](https://github.com/Schniz/fnm) 管理 Node.js 版本。

### 数据库迁移失败

如果迁移失败，可以重置数据库：
```bash
cd packages/db
rm prisma/dev.db  # 删除现有数据库
pnpm prisma migrate reset  # 重新运行迁移
pnpm db:seed  # 重新填充种子数据
```

## 开发说明

### 技术要点
- 前端使用 **Svelte 5** 的最新 runes 语法（`$state`、`$derived`、`$effect` 等）
- 后端采用 **ESM** 模块格式
- 数据库文件位于 `packages/db/prisma/dev.db`（本地开发环境）
- JWT Token 存储在浏览器 `localStorage` 中
- API 请求通过 `lib/api` 目录下的客户端封装

### 代码风格
- 使用 TypeScript 确保类型安全
- 遵循 ESLint 和 Prettier 配置
- 组件命名采用 PascalCase
- 文件命名采用 kebab-case

### 数据库操作
```bash
# 查看数据库内容（使用 Prisma Studio）
cd packages/db
pnpm prisma studio

# 创建新的迁移
pnpm prisma migrate dev --name your_migration_name

# 重置数据库
pnpm prisma migrate reset
```

## 部署

### 生产环境构建
```bash
# 构建所有应用
pnpm build
```

### 环境变量
生产环境需要修改以下变量：
- `JWT_SECRET` - 使用强随机密钥
- `DATABASE_URL` - 使用生产数据库地址
- `PUBLIC_API_BASE_URL` - 设置为实际的 API 域名

## 许可证

MIT License
