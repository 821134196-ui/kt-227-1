# DIY 手工平台 - 项目目录结构说明

## 总览

```
diy-craft-platform/
├── backend/                 # 后端服务
├── frontend/                # 前端应用（三端）
│   ├── pc/                  # PC 端
│   ├── mobile/              # 移动端 H5
│   └── miniapp/             # 小程序端
├── shared/                  # 前后端共享模块
├── deploy/                  # 部署配置
├── scripts/                 # 脚本工具
└── docs/                    # 项目文档
```

---

## 一、后端目录结构

### 1.1 后端总览

```
backend/
├── src/
│   ├── modules/             # 业务模块
│   │   ├── user/            # 用户模块
│   │   ├── product/         # 商品模块
│   │   ├── order/           # 订单模块
│   │   ├── category/        # 分类模块
│   │   ├── comment/         # 评论模块
│   │   ├── material/        # 材料模块
│   │   └── tutorial/        # 教程模块
│   ├── common/              # 公共模块
│   ├── config/              # 配置文件
│   ├── database/            # 数据库相关
│   ├── uploads/             # 上传文件存储
│   └── main.ts              # 应用入口
├── tests/                   # 测试文件
├── package.json
├── tsconfig.json
└── .env
```

### 1.2 业务模块标准结构

每个业务模块（如 `user`、`product`）都遵循以下统一结构：

```
modules/{module-name}/
├── entities/                # 数据库实体
├── controllers/             # 控制器（处理 HTTP 请求）
├── services/                # 业务逻辑层
├── repositories/            # 数据访问层
├── dto/                     # 数据传输对象
└── routes/                  # 路由定义
```

#### 各子目录职责说明

| 目录 | 职责 | 文件示例 |
|------|------|----------|
| **entities/** | 定义数据库表对应的实体类，包含字段定义、关联关系 | `user.entity.ts`, `product.entity.ts` |
| **controllers/** | 接收 HTTP 请求，调用 Service 层，返回响应结果，负责参数校验和响应格式化 | `user.controller.ts`, `product.controller.ts` |
| **services/** | 核心业务逻辑实现，处理复杂业务规则，调用 Repository 层进行数据操作 | `user.service.ts`, `product.service.ts` |
| **repositories/** | 数据访问层，封装数据库操作（CRUD），与 ORM 框架交互 | `user.repository.ts`, `product.repository.ts` |
| **dto/** | 数据传输对象，定义接口请求和响应的数据结构，包含校验规则 | `create-user.dto.ts`, `update-product.dto.ts` |
| **routes/** | 路由定义，配置 URL 路径与 Controller 方法的映射关系 | `user.routes.ts`, `product.routes.ts` |

### 1.3 后端各模块职责

| 模块 | 职责说明 |
|------|----------|
| **user** | 用户管理：注册、登录、个人信息、收货地址、收藏夹、关注 |
| **product** | 商品管理：手工制品列表、详情、搜索、筛选、上下架 |
| **order** | 订单管理：创建订单、支付、发货、收货、退款、订单状态 |
| **category** | 分类管理：商品分类、层级结构、分类导航 |
| **comment** | 评论管理：商品评价、晒图、点赞、回复 |
| **material** | 材料管理：手工材料库、材料配方、材料推荐 |
| **tutorial** | 教程管理：手工教程、步骤说明、视频教程、教程收藏 |

### 1.4 公共模块 (common/)

```
src/common/
├── middleware/              # 中间件（鉴权、日志、CORS 等）
├── guards/                  # 守卫（权限控制）
├── decorators/              # 自定义装饰器
├── filters/                 # 异常过滤器
├── interceptors/            # 拦截器（响应转换、日志）
└── pipes/                   # 管道（参数验证、转换）
```

### 1.5 配置与数据库

```
src/
├── config/                  # 配置文件
│   ├── database.config.ts   # 数据库配置
│   ├── jwt.config.ts        # JWT 配置
│   └── upload.config.ts     # 上传配置
├── database/                # 数据库相关
│   ├── migrations/          # 数据库迁移
│   └── seeders/             # 数据种子
└── uploads/                 # 上传文件
    ├── images/              # 商品图片
    ├── avatars/             # 用户头像
    └── tutorials/           # 教程图片
```

---

## 二、前端目录结构

前端包含三个端：PC 端、移动端 H5、小程序端，三端采用相似的目录结构。

### 2.1 前端通用目录结构

```
frontend/{platform}/
├── public/                  # 静态资源
├── src/
│   ├── pages/               # 页面组件
│   ├── components/          # 公共组件
│   ├── store/               # 状态管理
│   ├── api/                 # API 接口
│   ├── router/              # 路由配置
│   ├── assets/              # 资源文件
│   │   ├── images/          # 图片资源
│   │   └── styles/          # 全局样式
│   ├── utils/               # 工具函数
│   ├── hooks/               # 自定义 Hooks
│   ├── types/               # TypeScript 类型定义
│   ├── App.vue / App.tsx    # 根组件
│   └── main.ts              # 入口文件
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### 2.2 各端目录结构详解

#### 2.2.1 PC 端 (frontend/pc/)

**pages/ - 页面组件**
```
pages/
├── home/                    # 首页
├── product/                 # 商品相关
│   ├── list/                # 商品列表
│   ├── detail/              # 商品详情
│   └── publish/             # 发布商品
├── order/                   # 订单相关
│   ├── list/                # 订单列表
│   ├── detail/              # 订单详情
│   └── confirm/             # 确认订单
├── user/                    # 用户中心
│   ├── profile/             # 个人资料
│   ├── address/             # 收货地址
│   ├── favorite/            # 我的收藏
│   └── setting/             # 设置
├── tutorial/                # 教程相关
│   ├── list/                # 教程列表
│   ├── detail/              # 教程详情
│   └── create/              # 创建教程
├── material/                # 材料库
│   ├── list/                # 材料列表
│   └── detail/              # 材料详情
└── auth/                    # 认证页面
    ├── login/               # 登录
    └── register/            # 注册
```

**components/ - 公共组件**
```
components/
├── layout/                  # 布局组件
│   ├── Header/              # 顶部导航
│   ├── Footer/              # 底部信息
│   └── Sidebar/             # 侧边栏
├── product/                 # 商品组件
│   ├── ProductCard/         # 商品卡片
│   ├── ProductList/         # 商品列表
│   └── ProductFilter/       # 商品筛选
├── common/                  # 通用组件
│   ├── Button/              # 按钮
│   ├── Modal/               # 弹窗
│   ├── Pagination/          # 分页
│   ├── Upload/              # 上传
│   └── Empty/               # 空状态
└── form/                    # 表单组件
    ├── FormItem/            # 表单项
    └── FormValidator/       # 表单验证
```

**store/ - 状态管理**
```
store/
├── index.ts                 # Store 入口
├── modules/
│   ├── user.ts              # 用户状态
│   ├── product.ts           # 商品状态
│   ├── cart.ts              # 购物车
│   └── app.ts               # 应用全局状态
└── types.ts                 # 状态类型定义
```

**api/ - 接口请求**
```
api/
├── index.ts                 # 请求实例封装
├── user.ts                  # 用户接口
├── product.ts               # 商品接口
├── order.ts                 # 订单接口
├── tutorial.ts              # 教程接口
├── material.ts              # 材料接口
└── comment.ts               # 评论接口
```

**router/ - 路由配置**
```
router/
├── index.ts                 # 路由入口
├── routes.ts                # 路由表
└── guards.ts                # 路由守卫
```

#### 2.2.2 移动端 H5 (frontend/mobile/)

移动端目录结构与 PC 端类似，但针对移动端特性进行调整：

**pages/ - 移动端页面**
```
pages/
├── home/                    # 首页（移动端适配）
├── category/                # 分类页
├── cart/                    # 购物车
├── user/                    # 个人中心
├── product/                 # 商品相关
│   ├── list/                # 商品列表（瀑布流）
│   ├── detail/              # 商品详情
│   └── search/              # 搜索页
├── order/                   # 订单相关
│   ├── list/                # 订单列表（Tab 切换）
│   └── detail/              # 订单详情
└── ...                      # 其他页面同 PC 端结构
```

**components/ - 移动端组件**
```
components/
├── mobile/
│   ├── TabBar/              # 底部导航栏
│   ├── NavBar/              # 顶部导航栏
│   ├── PullRefresh/         # 下拉刷新
│   ├── InfiniteScroll/      # 无限滚动
│   ├── SwipeCell/           # 滑动单元格
│   └── ImagePreview/        # 图片预览
└── ...                      # 其他公共组件同 PC 端
```

#### 2.2.3 小程序端 (frontend/miniapp/)

小程序端遵循小程序框架规范，目录结构略有不同：

**pages/ - 小程序页面**
```
pages/
├── index/                   # 首页
│   ├── index.wxml           # 页面结构
│   ├── index.wxss           # 页面样式
│   ├── index.js             # 页面逻辑
│   └── index.json           # 页面配置
├── product/list/            # 商品列表
├── product/detail/          # 商品详情
├── cart/                    # 购物车
├── user/                    # 个人中心
├── order/list/              # 订单列表
├── order/detail/            # 订单详情
├── tutorial/list/           # 教程列表
├── tutorial/detail/         # 教程详情
└── ...                      # 其他页面
```

**components/ - 小程序自定义组件**
```
components/
├── product-card/            # 商品卡片
│   ├── product-card.wxml
│   ├── product-card.wxss
│   ├── product-card.js
│   └── product-card.json
├── tab-bar/                 # 自定义 TabBar
├── nav-bar/                 # 自定义导航栏
├── loading/                 # 加载组件
└── empty/                   # 空状态组件
```

**store/ - 小程序状态管理**
```
store/
├── index.js                 # Store 入口
├── user.js                  # 用户状态
├── cart.js                  # 购物车状态
└── app.js                   # 全局状态
```

**api/ - 小程序接口**
```
api/
├── request.js               # 请求封装（wx.request）
├── user.js                  # 用户接口
├── product.js               # 商品接口
└── ...                      # 其他接口
```

---

## 三、配置文件与公共模块

### 3.1 根目录配置文件

```
diy-craft-platform/
├── .gitignore               # Git 忽略文件
├── .editorconfig            # 编辑器配置
├── .prettierrc              # Prettier 配置
├── .eslintrc.js             # ESLint 配置
├── package.json             # 根项目配置（monorepo）
├── pnpm-workspace.yaml      # pnpm workspace 配置
├── tsconfig.base.json       # TypeScript 基础配置
└── README.md                # 项目说明
```

### 3.2 后端配置文件

```
backend/
├── .env                     # 环境变量
├── .env.development         # 开发环境变量
├── .env.production          # 生产环境变量
├── package.json             # 后端依赖
├── tsconfig.json            # TypeScript 配置
├── nest-cli.json            # NestJS CLI 配置（如使用 NestJS）
├── ormconfig.json           # ORM 配置（TypeORM）
└── Dockerfile               # Docker 镜像构建
```

### 3.3 前端配置文件

```
frontend/{platform}/
├── .env                     # 环境变量
├── .env.development         # 开发环境
├── .env.production          # 生产环境
├── package.json             # 前端依赖
├── tsconfig.json            # TypeScript 配置
├── vite.config.ts           # Vite 构建配置
├── index.html               # HTML 入口
└── Dockerfile               # Docker 镜像构建
```

**小程序端特有配置：**
```
frontend/miniapp/
├── app.js                   # 小程序入口
├── app.json                 # 小程序全局配置
├── app.wxss                 # 全局样式
├── project.config.json      # 项目配置
└── sitemap.json             # 搜索配置
```

### 3.4 共享模块 (shared/)

前后端共享的代码和类型定义：

```
shared/
├── types/                   # 共享类型定义
│   ├── user.ts              # 用户相关类型
│   ├── product.ts           # 商品相关类型
│   ├── order.ts             # 订单相关类型
│   └── index.ts             # 类型导出
├── constants/               # 共享常量
│   ├── api.ts               # API 路径常量
│   ├── status.ts            # 状态码常量
│   └── config.ts            # 配置常量
├── utils/                   # 共享工具函数
│   ├── validator.ts         # 验证工具
│   ├── formatter.ts         # 格式化工具
│   └── date.ts              # 日期处理
├── enums/                   # 枚举定义
│   ├── order-status.ts      # 订单状态枚举
│   ├── user-role.ts         # 用户角色枚举
│   └── product-status.ts    # 商品状态枚举
└── schemas/                 # 数据校验 Schema
    ├── user.schema.ts       # 用户数据校验
    └── product.schema.ts    # 商品数据校验
```

### 3.5 部署配置 (deploy/)

```
deploy/
├── docker/                  # Docker 相关
│   ├── docker-compose.yml   # 容器编排
│   ├── nginx/               # Nginx 配置
│   │   └── nginx.conf
│   └── mysql/               # MySQL 配置
│       └── my.cnf
├── k8s/                     # Kubernetes 配置
│   ├── deployment.yaml      # 部署配置
│   ├── service.yaml         # 服务配置
│   └── ingress.yaml         # 路由配置
└── ci/                      # CI/CD 配置
    ├── github-actions.yml   # GitHub Actions
    └── .gitlab-ci.yml       # GitLab CI
```

### 3.6 脚本工具 (scripts/)

```
scripts/
├── db/                      # 数据库脚本
│   ├── init-db.sh           # 初始化数据库
│   ├── backup.sh            # 备份数据库
│   └── restore.sh           # 恢复数据库
├── deploy/                  # 部署脚本
│   ├── deploy-backend.sh    # 部署后端
│   ├── deploy-frontend.sh   # 部署前端
│   └── deploy-all.sh        # 一键部署
├── dev/                     # 开发脚本
│   ├── start-dev.sh         # 启动开发环境
│   └── generate-module.sh   # 生成模块模板
└── build/                   # 构建脚本
    ├── build-all.sh         # 构建全部
    └── build-image.sh       # 构建 Docker 镜像
```

---

## 四、命名规范

### 4.1 文件命名规范

| 类型 | 命名规范 | 示例 |
|------|----------|------|
| 组件/页面 | PascalCase | `UserProfile.vue`, `ProductCard.tsx` |
| 工具/类型 | camelCase | `dateUtils.ts`, `userTypes.ts` |
| 常量/枚举 | UPPER_SNAKE_CASE | `API_CONSTANTS.ts`, `ORDER_STATUS.ts` |
| 配置文件 | kebab-case | `vite.config.ts`, `docker-compose.yml` |
| 数据库实体 | PascalCase + entity 后缀 | `UserEntity.ts`, `ProductEntity.ts` |
| DTO | camelCase + dto 后缀 | `createUser.dto.ts`, `updateProduct.dto.ts` |
| Controller/Service | camelCase + 后缀 | `user.controller.ts`, `product.service.ts` |
| 路由 | camelCase + routes 后缀 | `user.routes.ts`, `product.routes.ts` |

### 4.2 目录命名规范

- 全小写，使用 kebab-case
- 业务模块使用名词单数形式
- 示例：`user/`, `product/`, `order-detail/`

---

## 五、模块依赖关系

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Routes     │────▶│ Controllers │────▶│  Services   │
└─────────────┘     └─────────────┘     └─────────────┘
                                                  │
                                                  ▼
                                        ┌─────────────┐
                                        │Repositories │
                                        └─────────────┘
                                                  │
                                                  ▼
                                        ┌─────────────┐
                                        │  Entities   │
                                        └─────────────┘
                                                  │
                                                  ▼
                                        ┌─────────────┐
                                        │  Database   │
                                        └─────────────┘
```

- **Routes** → **Controllers**: 路由将请求分发到对应的控制器
- **Controllers** → **Services**: 控制器调用服务层处理业务逻辑
- **Services** → **Repositories**: 服务层调用数据访问层进行数据操作
- **Repositories** → **Entities**: 数据访问层基于实体类进行数据库操作
- **Entities** → **Database**: 实体类与数据库表映射

---

## 六、快速参考

| 操作 | 路径 |
|------|------|
| 新增后端接口 | `backend/src/modules/{module}/` |
| 新增用户模块功能 | `backend/src/modules/user/` |
| 新增商品模块功能 | `backend/src/modules/product/` |
| 新增订单模块功能 | `backend/src/modules/order/` |
| 新增课程模块功能 | `backend/src/modules/course/` |
| 新增社区模块功能 | `backend/src/modules/community/` |
| 新增统计功能 | `backend/src/modules/stats/` |
| 新增 PC 端页面 | `frontend/pc/src/pages/` |
| 新增移动端页面 | `frontend/mobile/src/pages/` |
| 新增小程序页面 | `frontend/miniapp/src/pages/` |
| 新增管理后台页面 | `frontend/admin/src/pages/` |
| 新增讲师端页面 | `frontend/instructor/src/pages/` |
| 新增学员端页面 | `frontend/student/src/pages/` |
| 修改全局样式 | `frontend/{platform}/src/assets/styles/` |
| 修改环境变量 | 各端根目录 `.env.*` |
| 新增共享类型 | `shared/types/` |
| 新增共享常量 | `shared/constants/` |
| 部署配置 | `deploy/` |
| Docker 配置 | `deploy/docker/` |
| K8s 配置 | `deploy/k8s/` |
| 数据库脚本 | `scripts/db/` |
| 部署脚本 | `scripts/deploy/` |
| 项目文档 | `docs/` |
