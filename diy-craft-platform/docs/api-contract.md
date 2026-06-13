# DIY Craft Platform API 契约文档

## 1. 全局规范

### 1.1 基础 URL
所有 API 请求的基础 URL 为：`/api/v1`

### 1.2 统一响应格式
所有 API 响应采用统一的 JSON 格式：

| 字段 | 类型 | 说明 |
|------|------|------|
| `code` | number | 状态码，0 表示成功，其他表示错误 |
| `message` | string | 响应消息 |
| `data` | any | 响应数据，成功时返回 |
| `timestamp` | number | 响应时间戳（毫秒） |

**成功响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-xxx",
    "name": "示例数据"
  },
  "timestamp": 1718150400000
}
```

**分页响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [...],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  },
  "timestamp": 1718150400000
}
```

### 1.3 分页参数
所有列表接口支持以下分页参数：

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `page` | number | 否 | 1 | 页码，从 1 开始 |
| `pageSize` | number | 否 | 10 | 每页条数，最大 100 |
| `sort` | string | 否 | - | 排序字段，格式：`field:asc/desc`，支持多字段逗号分隔 |

### 1.4 认证方式
需要认证的接口需在请求头中携带：
```
Authorization: Bearer <access_token>
```

### 1.5 全局错误码

| 错误码 | HTTP 状态码 | 说明 |
|--------|-------------|------|
| 0 | 200 | 成功 |
| 40000 | 400 | 请求参数错误 |
| 40001 | 400 | 参数缺失 |
| 40002 | 400 | 参数格式错误 |
| 40100 | 401 | 未授权 |
| 40101 | 401 | Token 已过期 |
| 40102 | 401 | Token 无效 |
| 40300 | 403 | 无权限访问 |
| 40301 | 403 | 角色权限不足 |
| 40400 | 404 | 资源不存在 |
| 40900 | 409 | 资源冲突 |
| 40901 | 409 | 唯一键冲突 |
| 50000 | 500 | 服务器内部错误 |

---

## 2. 认证模块 API

### 2.1 用户注册

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/auth/register` |
| **权限** | 公开 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `phone` | string | 是* | 手机号（与邮箱二选一） |
| `email` | string | 是* | 邮箱（与手机号二选一） |
| `password` | string | 是 | 密码（6-20位） |
| `nickname` | string | 是 | 昵称（2-20字符） |
| `role` | string | 否 | 角色：`STUDENT`/`LECTURER`，默认 `STUDENT` |

**响应示例：**
```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "userId": "uuid-123",
    "nickname": "craft_lover",
    "role": "STUDENT"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 手机号或邮箱必填 |
| 40002 | 密码格式不正确 |
| 40901 | 手机号已注册 |
| 40901 | 邮箱已注册 |

---

### 2.2 用户登录

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/auth/login` |
| **权限** | 公开 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `phone` | string | 是* | 手机号（与邮箱二选一） |
| `email` | string | 是* | 邮箱（与手机号二选一） |
| `password` | string | 是 | 密码 |

**响应示例：**
```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 7200,
    "user": {
      "id": "uuid-123",
      "nickname": "craft_lover",
      "role": "STUDENT",
      "avatar": "https://..."
    }
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 手机号或邮箱必填 |
| 40100 | 用户名或密码错误 |
| 40300 | 账号已被禁用 |

---

### 2.3 登出

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/auth/logout` |
| **权限** | 已登录用户 |

**响应示例：**
```json
{
  "code": 0,
  "message": "登出成功",
  "data": null,
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40100 | 未登录 |

---

### 2.4 刷新 Token

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/auth/refresh` |
| **权限** | 公开 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `refreshToken` | string | 是 | 刷新令牌 |

**响应示例：**
```json
{
  "code": 0,
  "message": "刷新成功",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 7200
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | refreshToken 必填 |
| 40102 | refreshToken 无效 |
| 40101 | refreshToken 已过期 |

---

### 2.5 获取当前用户信息

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/auth/profile` |
| **权限** | 已登录用户 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-123",
    "phone": "138****1234",
    "email": "user@example.com",
    "nickname": "craft_lover",
    "avatar": "https://...",
    "role": "STUDENT",
    "status": "ACTIVE",
    "profile": {
      "gender": "FEMALE",
      "birthday": "1990-01-01",
      "address": "北京市朝阳区"
    },
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40100 | 未登录 |

---

## 3. 课程模块 API

### 3.1 课程列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/courses` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `keyword` | string | 否 | 搜索关键词（标题/描述） |
| `categoryId` | string | 否 | 分类 ID |
| `difficulty` | string | 否 | 难度：`BEGINNER`/`INTERMEDIATE`/`ADVANCED` |
| `instructorId` | string | 否 | 讲师 ID |
| `priceMin` | number | 否 | 最低价格 |
| `priceMax` | number | 否 | 最高价格 |
| `status` | string | 否 | 状态：`DRAFT`/`PUBLISHED`/`ARCHIVED` |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |
| `sort` | string | 否 | 排序：`price:asc`/`createdAt:desc` 等 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-1",
        "title": "手工皮具基础课程",
        "description": "学习皮具制作的基本技巧...",
        "price": 299.00,
        "duration": 8.0,
        "difficulty": "BEGINNER",
        "coverImage": "https://...",
        "category": {
          "id": "uuid-cat1",
          "name": "皮具"
        },
        "instructor": {
          "id": "uuid-ins1",
          "name": "张老师",
          "avatar": "https://..."
        },
        "status": "PUBLISHED",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 10,
    "totalPages": 5
  },
  "timestamp": 1718150400000
}
```

---

### 3.2 课程详情

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/courses/:id` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 课程 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-1",
    "title": "手工皮具基础课程",
    "description": "学习皮具制作的基本技巧，包括裁皮、打孔、缝制等...",
    "price": 299.00,
    "duration": 8.0,
    "difficulty": "BEGINNER",
    "coverImage": "https://...",
    "gallery": ["https://...", "https://..."],
    "tools": ["裁皮刀", "菱斩", "蜡线"],
    "materials": ["植鞣革", "五金配件"],
    "works": ["短钱包", "卡包"],
    "category": {
      "id": "uuid-cat1",
      "name": "皮具",
      "description": "皮革手工制品"
    },
    "instructor": {
      "id": "uuid-ins1",
      "name": "张老师",
      "title": "高级皮具讲师",
      "avatar": "https://...",
      "rating": 4.8,
      "reviewCount": 120
    },
    "schedules": [
      {
        "id": "uuid-sch1",
        "startDate": "2024-07-01",
        "endDate": "2024-07-08",
        "startTime": "14:00:00",
        "endTime": "17:00:00",
        "capacity": 12,
        "enrolledCount": 8,
        "price": 299.00,
        "status": "SCHEDULED",
        "classroom": {
          "id": "uuid-room1",
          "name": "A101 教室",
          "capacity": 15
        }
      }
    ],
    "materialPackages": [
      {
        "id": "uuid-mp1",
        "name": "皮具基础材料包",
        "price": 129.00,
        "stock": 50
      }
    ],
    "status": "PUBLISHED",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 课程不存在 |

---

### 3.3 课程分类列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/courses/categories` |
| **权限** | 公开 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "uuid-cat1",
      "name": "皮具",
      "description": "皮革手工制品",
      "icon": "https://...",
      "sort": 1,
      "courseCount": 15
    },
    {
      "id": "uuid-cat2",
      "name": "陶艺",
      "description": "陶瓷手工制作",
      "icon": "https://...",
      "sort": 2,
      "courseCount": 12
    }
  ],
  "timestamp": 1718150400000
}
```

---

### 3.4 课程排期列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/courses/:id/schedules` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 课程 ID |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `status` | string | 否 | 状态：`SCHEDULED`/`IN_PROGRESS`/`COMPLETED`/`CANCELLED` |
| `startDateFrom` | string | 否 | 开始日期起（YYYY-MM-DD） |
| `startDateTo` | string | 否 | 开始日期止（YYYY-MM-DD） |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "uuid-sch1",
      "startDate": "2024-07-01",
      "endDate": "2024-07-08",
      "startTime": "14:00:00",
      "endTime": "17:00:00",
      "capacity": 12,
      "enrolledCount": 8,
      "price": 299.00,
      "status": "SCHEDULED",
      "classroom": {
        "id": "uuid-room1",
        "name": "A101 教室",
        "capacity": 15
      }
    }
  ],
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 课程不存在 |

---

### 3.5 创建课程

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/courses` |
| **权限** | 讲师 / 管理员 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `title` | string | 是 | 课程标题（2-255字符） |
| `description` | string | 否 | 课程描述 |
| `price` | number | 是 | 课程价格（≥0） |
| `duration` | number | 是 | 课程时长（小时，≥0） |
| `difficulty` | string | 是 | 难度：`BEGINNER`/`INTERMEDIATE`/`ADVANCED` |
| `categoryId` | string | 否 | 分类 ID |
| `coverImage` | string | 否 | 封面图 URL |
| `gallery` | string[] | 否 | 画廊图片 URL 数组 |
| `tools` | string[] | 否 | 所需工具列表 |
| `materials` | string[] | 否 | 所需材料列表 |
| `works` | string[] | 否 | 成品示例列表 |

**响应示例：**
```json
{
  "code": 0,
  "message": "创建成功",
  "data": {
    "id": "uuid-new",
    "title": "新课程",
    "status": "DRAFT"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 必填字段缺失 |
| 40002 | 价格不能为负数 |
| 40301 | 无权限创建课程 |
| 40400 | 分类不存在 |

---

### 3.6 更新课程

| 项 | 说明 |
|----|------|
| **请求方法** | PUT |
| **路径** | `/courses/:id` |
| **权限** | 课程所属讲师 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 课程 ID |

**请求参数（Body）：** 同创建课程，所有字段可选

**响应示例：**
```json
{
  "code": 0,
  "message": "更新成功",
  "data": {
    "id": "uuid-1",
    "title": "更新后的课程标题"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限修改此课程 |
| 40400 | 课程不存在 |

---

### 3.7 删除课程

| 项 | 说明 |
|----|------|
| **请求方法** | DELETE |
| **路径** | `/courses/:id` |
| **权限** | 课程所属讲师 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 课程 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "删除成功",
  "data": null,
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限删除此课程 |
| 40400 | 课程不存在 |
| 40900 | 课程已有学员报名，无法删除 |

---

### 3.8 排期日历

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/schedules` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `month` | string | 否 | 月份（YYYY-MM），默认当前月 |
| `courseId` | string | 否 | 课程 ID |
| `instructorId` | string | 否 | 讲师 ID |
| `classroomId` | string | 否 | 教室 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "month": "2024-07",
    "schedules": [
      {
        "id": "uuid-sch1",
        "date": "2024-07-01",
        "courseId": "uuid-1",
        "courseTitle": "手工皮具基础课程",
        "startTime": "14:00:00",
        "endTime": "17:00:00",
        "instructorName": "张老师",
        "classroomName": "A101 教室",
        "status": "SCHEDULED",
        "spotsLeft": 4
      }
    ]
  },
  "timestamp": 1718150400000
}
```

---

### 3.9 排期详情

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/schedules/:id` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 排期 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-sch1",
    "startDate": "2024-07-01",
    "endDate": "2024-07-08",
    "startTime": "14:00:00",
    "endTime": "17:00:00",
    "capacity": 12,
    "enrolledCount": 8,
    "price": 299.00,
    "status": "SCHEDULED",
    "course": {
      "id": "uuid-1",
      "title": "手工皮具基础课程",
      "coverImage": "https://..."
    },
    "classroom": {
      "id": "uuid-room1",
      "name": "A101 教室",
      "capacity": 15,
      "equipment": ["投影仪", "工具台"]
    },
    "instructor": {
      "id": "uuid-ins1",
      "name": "张老师"
    }
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 排期不存在 |

---

### 3.10 创建排期

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/schedules` |
| **权限** | 讲师 / 管理员 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `courseId` | string | 是 | 课程 ID |
| `startDate` | string | 是 | 开始日期（YYYY-MM-DD） |
| `endDate` | string | 是 | 结束日期（YYYY-MM-DD） |
| `startTime` | string | 是 | 开始时间（HH:mm:ss） |
| `endTime` | string | 是 | 结束时间（HH:mm:ss） |
| `capacity` | number | 是 | 容量（>0） |
| `price` | number | 否 | 排期价格，不传则使用课程价格 |
| `classroomId` | string | 是 | 教室 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "创建成功",
  "data": {
    "id": "uuid-sch-new",
    "startDate": "2024-07-01",
    "endDate": "2024-07-08"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 必填字段缺失 |
| 40002 | 日期格式错误 |
| 40400 | 课程不存在 |
| 40400 | 教室不存在 |
| 40900 | 教室该时间段已被占用 |

---

### 3.11 更新排期

| 项 | 说明 |
|----|------|
| **请求方法** | PUT |
| **路径** | `/schedules/:id` |
| **权限** | 课程所属讲师 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 排期 ID |

**请求参数（Body）：** 同创建排期，所有字段可选

**响应示例：**
```json
{
  "code": 0,
  "message": "更新成功",
  "data": {
    "id": "uuid-sch1",
    "startDate": "2024-07-05"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限修改此排期 |
| 40400 | 排期不存在 |
| 40900 | 已有学员报名，部分字段不可修改 |

---

### 3.12 教室列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/classrooms` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `capacityMin` | number | 否 | 最小容量 |
| `equipment` | string | 否 | 所需设备（逗号分隔） |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "uuid-room1",
      "name": "A101 皮具教室",
      "capacity": 15,
      "area": 60,
      "equipment": ["投影仪", "工具台", "缝纫机"],
      "description": "专业皮具制作教室"
    }
  ],
  "timestamp": 1718150400000
}
```

---

## 4. 材料包模块 API

### 4.1 材料包列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/material-packages` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `keyword` | string | 否 | 搜索关键词 |
| `courseId` | string | 否 | 关联课程 ID |
| `priceMin` | number | 否 | 最低价格 |
| `priceMax` | number | 否 | 最高价格 |
| `status` | string | 否 | 状态：`DRAFT`/`ON_SALE`/`OFF_SALE` |
| `isSoldSeparately` | boolean | 否 | 是否单独售卖 |
| `hasStock` | boolean | 否 | 是否有库存 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |
| `sort` | string | 否 | 排序 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-mp1",
        "name": "皮具基础材料包",
        "description": "包含制作短钱包所需的所有材料",
        "coverImage": "https://...",
        "originalPrice": 159.00,
        "salePrice": 129.00,
        "stock": 50,
        "isSoldSeparately": true,
        "status": "ON_SALE",
        "course": {
          "id": "uuid-1",
          "title": "手工皮具基础课程"
        },
        "skus": [
          {
            "id": "uuid-sku1",
            "name": "棕色",
            "price": 129.00,
            "stock": 30,
            "isDefault": true
          }
        ]
      }
    ],
    "total": 30,
    "page": 1,
    "pageSize": 10,
    "totalPages": 3
  },
  "timestamp": 1718150400000
}
```

---

### 4.2 材料包详情

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/material-packages/:id` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 材料包 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-mp1",
    "name": "皮具基础材料包",
    "description": "包含制作短钱包所需的所有材料...",
    "coverImage": "https://...",
    "originalPrice": 159.00,
    "salePrice": 129.00,
    "stock": 50,
    "isSoldSeparately": true,
    "status": "ON_SALE",
    "course": {
      "id": "uuid-1",
      "title": "手工皮具基础课程"
    },
    "items": [
      {
        "id": "uuid-item1",
        "name": "植鞣革皮料",
        "quantity": 1,
        "unit": "张",
        "spec": "20cm x 30cm"
      },
      {
        "id": "uuid-item2",
        "name": "蜡线",
        "quantity": 5,
        "unit": "米",
        "spec": "棕色"
      }
    ],
    "skus": [
      {
        "id": "uuid-sku1",
        "skuCode": "MP001-BROWN",
        "name": "棕色",
        "attributes": { "color": "棕色" },
        "price": 129.00,
        "stock": 30,
        "isDefault": true
      },
      {
        "id": "uuid-sku2",
        "skuCode": "MP001-BLACK",
        "name": "黑色",
        "attributes": { "color": "黑色" },
        "price": 129.00,
        "stock": 20,
        "isDefault": false
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 材料包不存在 |

---

### 4.3 材料包 SKU 列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/material-packages/:id/skus` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 材料包 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "uuid-sku1",
      "skuCode": "MP001-BROWN",
      "name": "棕色",
      "attributes": { "color": "棕色" },
      "price": 129.00,
      "stock": 30,
      "isDefault": true
    },
    {
      "id": "uuid-sku2",
      "skuCode": "MP001-BLACK",
      "name": "黑色",
      "attributes": { "color": "黑色" },
      "price": 129.00,
      "stock": 20,
      "isDefault": false
    }
  ],
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 材料包不存在 |

---

### 4.4 创建材料包

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/material-packages` |
| **权限** | 讲师 / 管理员 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | 材料包名称 |
| `description` | string | 否 | 描述 |
| `courseId` | string | 否 | 关联课程 ID |
| `coverImage` | string | 否 | 封面图 |
| `originalPrice` | number | 是 | 原价（≥0） |
| `salePrice` | number | 是 | 售价（≥0） |
| `stock` | number | 是 | 总库存（≥0） |
| `isSoldSeparately` | boolean | 否 | 是否单独售卖，默认 true |
| `status` | string | 否 | 状态：`DRAFT`/`ON_SALE`/`OFF_SALE` |
| `skus` | array | 否 | SKU 列表 |
| `items` | array | 否 | 材料明细列表 |

**skus 子字段：**
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `skuCode` | string | 是 | SKU 编码（唯一） |
| `name` | string | 是 | SKU 名称 |
| `attributes` | object | 否 | 属性（如颜色、规格） |
| `price` | number | 是 | 价格 |
| `stock` | number | 是 | 库存 |
| `isDefault` | boolean | 否 | 是否默认 |

**items 子字段：**
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `name` | string | 是 | 材料名称 |
| `quantity` | number | 是 | 数量 |
| `unit` | string | 是 | 单位 |
| `spec` | string | 否 | 规格 |

**响应示例：**
```json
{
  "code": 0,
  "message": "创建成功",
  "data": {
    "id": "uuid-mp-new",
    "name": "新材料包",
    "status": "DRAFT"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 必填字段缺失 |
| 40002 | 价格不能为负数 |
| 40400 | 关联课程不存在 |
| 40901 | SKU 编码重复 |

---

### 4.5 更新材料包

| 项 | 说明 |
|----|------|
| **请求方法** | PUT |
| **路径** | `/material-packages/:id` |
| **权限** | 讲师 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 材料包 ID |

**请求参数（Body）：** 同创建材料包，所有字段可选

**响应示例：**
```json
{
  "code": 0,
  "message": "更新成功",
  "data": {
    "id": "uuid-mp1",
    "name": "更新后的材料包名称"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限修改 |
| 40400 | 材料包不存在 |

---

### 4.6 库存调整

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/material-packages/:id/stock-adjust` |
| **权限** | 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 材料包 ID |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `skuId` | string | 否 | SKU ID，不传则调整总库存 |
| `quantity` | number | 是 | 调整数量（正数增加，负数减少） |
| `type` | string | 是 | 调整类型：`PURCHASE`/`SALE`/`REFUND`/`MANUAL`/`DAMAGE` |
| `remark` | string | 否 | 备注 |
| `operator` | string | 否 | 操作人 |

**响应示例：**
```json
{
  "code": 0,
  "message": "库存调整成功",
  "data": {
    "id": "uuid-log1",
    "beforeStock": 50,
    "afterStock": 70,
    "change": 20
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 必填字段缺失 |
| 40002 | 调整数量不能为0 |
| 40301 | 无权限调整库存 |
| 40400 | 材料包不存在 |
| 40400 | SKU 不存在 |
| 40900 | 库存不足 |

---

### 4.7 库存变动日志

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stock-logs` |
| **权限** | 讲师 / 管理员 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `materialPackageId` | string | 否 | 材料包 ID |
| `skuId` | string | 否 | SKU ID |
| `type` | string | 否 | 调整类型 |
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-log1",
        "materialPackageId": "uuid-mp1",
        "materialPackageName": "皮具基础材料包",
        "skuId": "uuid-sku1",
        "skuName": "棕色",
        "type": "PURCHASE",
        "beforeStock": 50,
        "afterStock": 70,
        "change": 20,
        "remark": "采购入库",
        "operator": "管理员",
        "createdAt": "2024-06-01T10:00:00Z"
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  },
  "timestamp": 1718150400000
}
```

---

### 4.8 删除材料包

| 项 | 说明 |
|----|------|
| **请求方法** | DELETE |
| **路径** | `/material-packages/:id` |
| **权限** | 讲师 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 材料包 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "删除成功",
  "data": null,
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限删除 |
| 40400 | 材料包不存在 |
| 40900 | 材料包已被订单使用，无法删除 |

---

## 5. 订单报名模块 API

### 5.1 创建订单

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/orders` |
| **权限** | 已登录用户 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `type` | string | 是 | 订单类型：`COURSE`/`MATERIAL`/`COMBINED` |
| `scheduleId` | string | 是* | 排期 ID（课程报名必填） |
| `materialItems` | array | 否 | 材料包明细 |
| `couponCode` | string | 否 | 优惠码 |
| `contactName` | string | 是 | 联系人姓名 |
| `contactPhone` | string | 是 | 联系人电话 |
| `remark` | string | 否 | 备注 |

**materialItems 子字段：**
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `materialPackageId` | string | 是 | 材料包 ID |
| `skuId` | string | 否 | SKU ID |
| `quantity` | number | 是 | 数量（>0） |

**响应示例：**
```json
{
  "code": 0,
  "message": "订单创建成功",
  "data": {
    "orderId": "uuid-order1",
    "orderNo": "ORD202406120001",
    "totalAmount": 428.00,
    "discountAmount": 0,
    "payAmount": 428.00,
    "expireTime": "2024-06-12T10:30:00Z",
    "items": [
      {
        "type": "COURSE",
        "scheduleId": "uuid-sch1",
        "courseName": "手工皮具基础课程",
        "price": 299.00
      },
      {
        "type": "MATERIAL",
        "materialPackageId": "uuid-mp1",
        "name": "皮具基础材料包",
        "quantity": 1,
        "price": 129.00
      }
    ]
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 必填字段缺失 |
| 40002 | 数量必须大于0 |
| 40400 | 排期不存在 |
| 40400 | 材料包不存在 |
| 40900 | 排期已满 |
| 40900 | 库存不足 |
| 40901 | 已报名该课程 |

---

### 5.2 订单列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/orders` |
| **权限** | 已登录用户（管理员可查看所有） |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `status` | string | 否 | 订单状态：`PENDING`/`PAID`/`CANCELLED`/`REFUNDING`/`REFUNDED`/`COMPLETED` |
| `type` | string | 否 | 订单类型 |
| `orderNo` | string | 否 | 订单号搜索 |
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |
| `userId` | string | 否 | 用户 ID（仅管理员） |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |
| `sort` | string | 否 | 排序 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-order1",
        "orderNo": "ORD202406120001",
        "type": "COMBINED",
        "status": "PAID",
        "totalAmount": 428.00,
        "payAmount": 428.00,
        "paidAt": "2024-06-12T10:05:00Z",
        "items": [
          {
            "type": "COURSE",
            "courseName": "手工皮具基础课程",
            "price": 299.00
          }
        ],
        "createdAt": "2024-06-12T10:00:00Z"
      }
    ],
    "total": 50,
    "page": 1,
    "pageSize": 10,
    "totalPages": 5
  },
  "timestamp": 1718150400000
}
```

---

### 5.3 订单详情

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/orders/:id` |
| **权限** | 订单所属用户 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 订单 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-order1",
    "orderNo": "ORD202406120001",
    "type": "COMBINED",
    "status": "PAID",
    "totalAmount": 428.00,
    "discountAmount": 0,
    "payAmount": 428.00,
    "contactName": "张三",
    "contactPhone": "138****1234",
    "remark": "请准备好工具",
    "paidAt": "2024-06-12T10:05:00Z",
    "paymentMethod": "ALIPAY",
    "items": [
      {
        "id": "uuid-item1",
        "type": "COURSE",
        "scheduleId": "uuid-sch1",
        "courseId": "uuid-1",
        "courseName": "手工皮具基础课程",
        "price": 299.00
      },
      {
        "id": "uuid-item2",
        "type": "MATERIAL",
        "materialPackageId": "uuid-mp1",
        "skuId": "uuid-sku1",
        "name": "皮具基础材料包（棕色）",
        "quantity": 1,
        "price": 129.00
      }
    ],
    "enrollment": {
      "id": "uuid-enroll1",
      "status": "ENROLLED"
    },
    "createdAt": "2024-06-12T10:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限查看此订单 |
| 40400 | 订单不存在 |

---

### 5.4 支付（沙箱）

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/orders/:id/pay` |
| **权限** | 订单所属用户 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 订单 ID |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `paymentMethod` | string | 是 | 支付方式：`ALIPAY`/`WECHAT`/`BALANCE` |
| `mockSuccess` | boolean | 否 | 是否模拟支付成功，默认 true |

**响应示例：**
```json
{
  "code": 0,
  "message": "支付成功",
  "data": {
    "orderId": "uuid-order1",
    "status": "PAID",
    "paidAt": "2024-06-12T10:05:00Z",
    "transactionId": "MOCK-TXN-123456",
    "enrollmentId": "uuid-enroll1"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40002 | 支付方式不支持 |
| 40301 | 无权限支付此订单 |
| 40400 | 订单不存在 |
| 40900 | 订单状态不允许支付 |
| 40900 | 订单已过期 |

---

### 5.5 取消订单

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/orders/:id/cancel` |
| **权限** | 订单所属用户 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 订单 ID |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `reason` | string | 否 | 取消原因 |

**响应示例：**
```json
{
  "code": 0,
  "message": "取消成功",
  "data": {
    "orderId": "uuid-order1",
    "status": "CANCELLED",
    "cancelledAt": "2024-06-12T10:10:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限取消此订单 |
| 40400 | 订单不存在 |
| 40900 | 订单状态不允许取消 |

---

### 5.6 申请退款

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/orders/:id/refund` |
| **权限** | 订单所属用户 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 订单 ID |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `reason` | string | 是 | 退款原因 |
| `refundAmount` | number | 否 | 退款金额，默认全额 |

**响应示例：**
```json
{
  "code": 0,
  "message": "退款申请已提交",
  "data": {
    "orderId": "uuid-order1",
    "status": "REFUNDING",
    "refundAmount": 428.00,
    "refundAppliedAt": "2024-06-12T11:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 退款原因必填 |
| 40301 | 无权限申请退款 |
| 40400 | 订单不存在 |
| 40900 | 订单状态不允许退款 |

---

### 5.7 我的报名

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/enrollments` |
| **权限** | 已登录用户 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `status` | string | 否 | 状态：`ENROLLED`/`CANCELLED`/`COMPLETED` |
| `startDateFrom` | string | 否 | 课程开始日期起 |
| `startDateTo` | string | 否 | 课程开始日期止 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-enroll1",
        "orderId": "uuid-order1",
        "status": "ENROLLED",
        "schedule": {
          "id": "uuid-sch1",
          "startDate": "2024-07-01",
          "startTime": "14:00:00",
          "endTime": "17:00:00",
          "classroomName": "A101 教室"
        },
        "course": {
          "id": "uuid-1",
          "title": "手工皮具基础课程",
          "coverImage": "https://..."
        },
        "instructor": {
          "id": "uuid-ins1",
          "name": "张老师"
        },
        "enrolledAt": "2024-06-12T10:05:00Z"
      }
    ],
    "total": 10,
    "page": 1,
    "pageSize": 10,
    "totalPages": 1
  },
  "timestamp": 1718150400000
}
```

---

### 5.8 报名详情

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/enrollments/:id` |
| **权限** | 报名所属用户 / 讲师 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 报名 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-enroll1",
    "orderId": "uuid-order1",
    "status": "ENROLLED",
    "attendanceStatus": "PENDING",
    "user": {
      "id": "uuid-user1",
      "nickname": "craft_lover",
      "avatar": "https://...",
      "phone": "138****1234"
    },
    "schedule": {
      "id": "uuid-sch1",
      "startDate": "2024-07-01",
      "endDate": "2024-07-08",
      "startTime": "14:00:00",
      "endTime": "17:00:00",
      "classroom": {
        "id": "uuid-room1",
        "name": "A101 教室",
        "address": "北京市朝阳区xxx"
      }
    },
    "course": {
      "id": "uuid-1",
      "title": "手工皮具基础课程",
      "coverImage": "https://...",
      "tools": ["裁皮刀", "菱斩"],
      "materials": ["植鞣革"]
    },
    "instructor": {
      "id": "uuid-ins1",
      "name": "张老师",
      "phone": "139****5678"
    },
    "materialItems": [
      {
        "id": "uuid-item1",
        "name": "皮具基础材料包（棕色）",
        "quantity": 1,
        "pickupStatus": "PENDING"
      }
    ],
    "enrolledAt": "2024-06-12T10:05:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限查看此报名 |
| 40400 | 报名不存在 |

---

### 5.9 退课

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/enrollments/:id/cancel` |
| **权限** | 报名所属用户 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 报名 ID |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `reason` | string | 是 | 退课原因 |

**响应示例：**
```json
{
  "code": 0,
  "message": "退课成功",
  "data": {
    "enrollmentId": "uuid-enroll1",
    "status": "CANCELLED",
    "refundAmount": 269.10,
    "refundRuleApplied": "7天前退课，退款90%"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 退课原因必填 |
| 40301 | 无权限退课 |
| 40400 | 报名不存在 |
| 40900 | 退课时间已过，不允许退课 |

---

### 5.10 退课规则

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/refund-rules` |
| **权限** | 公开 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "uuid-rule1",
      "name": "开课前7天以上",
      "condition": "daysBefore >= 7",
      "refundRate": 0.9,
      "description": "开课前7天及以上退课，退款90%"
    },
    {
      "id": "uuid-rule2",
      "name": "开课前3-7天",
      "condition": "daysBefore >= 3 && daysBefore < 7",
      "refundRate": 0.7,
      "description": "开课前3-7天退课，退款70%"
    },
    {
      "id": "uuid-rule3",
      "name": "开课前1-3天",
      "condition": "daysBefore >= 1 && daysBefore < 3",
      "refundRate": 0.5,
      "description": "开课前1-3天退课，退款50%"
    },
    {
      "id": "uuid-rule4",
      "name": "开课前24小时内",
      "condition": "daysBefore < 1",
      "refundRate": 0,
      "description": "开课前24小时内退课，不予退款"
    }
  ],
  "timestamp": 1718150400000
}
```

---

## 6. 社区模块 API

### 6.1 作品列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/artworks` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `keyword` | string | 否 | 搜索关键词 |
| `tagId` | string | 否 | 标签 ID |
| `tagName` | string | 否 | 标签名称 |
| `userId` | string | 否 | 用户 ID |
| `courseId` | string | 否 | 关联课程 ID |
| `sort` | string | 否 | 排序：`createdAt:desc`/`likesCount:desc` |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-art1",
        "title": "我的第一个皮艺作品",
        "description": "第一次做皮具，虽然有点粗糙但是很有成就感！",
        "images": ["https://..."],
        "likesCount": 128,
        "commentsCount": 23,
        "isLiked": false,
        "user": {
          "id": "uuid-user1",
          "nickname": "craft_lover",
          "avatar": "https://..."
        },
        "course": {
          "id": "uuid-1",
          "title": "手工皮具基础课程"
        },
        "tags": [
          { "id": "uuid-tag1", "name": "皮具" },
          { "id": "uuid-tag2", "name": "新手作品" }
        ],
        "createdAt": "2024-06-10T12:00:00Z"
      }
    ],
    "total": 100,
    "page": 1,
    "pageSize": 10,
    "totalPages": 10
  },
  "timestamp": 1718150400000
}
```

---

### 6.2 作品详情

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/artworks/:id` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 作品 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-art1",
    "title": "我的第一个皮艺作品",
    "description": "第一次做皮具，虽然有点粗糙但是很有成就感！",
    "images": ["https://...", "https://..."],
    "likesCount": 128,
    "commentsCount": 23,
    "isLiked": false,
    "user": {
      "id": "uuid-user1",
      "nickname": "craft_lover",
      "avatar": "https://..."
    },
    "course": {
      "id": "uuid-1",
      "title": "手工皮具基础课程",
      "coverImage": "https://..."
    },
    "tags": [
      { "id": "uuid-tag1", "name": "皮具" }
    ],
    "createdAt": "2024-06-10T12:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 作品不存在 |

---

### 6.3 上传作品

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/artworks` |
| **权限** | 已登录用户 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `title` | string | 是 | 作品标题 |
| `description` | string | 否 | 作品描述 |
| `images` | string[] | 是 | 图片 URL 数组（至少1张） |
| `courseId` | string | 否 | 关联课程 ID |
| `tagIds` | string[] | 否 | 标签 ID 数组 |
| `tagNames` | string[] | 否 | 标签名称数组（自动创建） |

**响应示例：**
```json
{
  "code": 0,
  "message": "上传成功",
  "data": {
    "id": "uuid-art-new",
    "title": "我的新作品"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 必填字段缺失 |
| 40400 | 关联课程不存在 |

---

### 6.4 更新作品

| 项 | 说明 |
|----|------|
| **请求方法** | PUT |
| **路径** | `/artworks/:id` |
| **权限** | 作品作者 / 管理员 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 作品 ID |

**请求参数（Body）：** 同上，所有字段可选

**响应示例：**
```json
{
  "code": 0,
  "message": "更新成功",
  "data": {
    "id": "uuid-art1",
    "title": "更新后的标题"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限修改此作品 |
| 40400 | 作品不存在 |

---

### 6.5 点赞/取消点赞

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/artworks/:id/like` |
| **权限** | 已登录用户 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 作品 ID |

**响应示例（点赞）：**
```json
{
  "code": 0,
  "message": "点赞成功",
  "data": {
    "liked": true,
    "likesCount": 129
  },
  "timestamp": 1718150400000
}
```

**响应示例（取消点赞）：**
```json
{
  "code": 0,
  "message": "取消点赞成功",
  "data": {
    "liked": false,
    "likesCount": 128
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 作品不存在 |

---

### 6.6 评论列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/artworks/:id/comments` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 作品 ID |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-cmt1",
        "content": "做得真好！",
        "likesCount": 5,
        "user": {
          "id": "uuid-user2",
          "nickname": "手工达人",
          "avatar": "https://..."
        },
        "createdAt": "2024-06-10T13:00:00Z"
      }
    ],
    "total": 23,
    "page": 1,
    "pageSize": 10,
    "totalPages": 3
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 作品不存在 |

---

### 6.7 发表评论

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/artworks/:id/comments` |
| **权限** | 已登录用户 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 作品 ID |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `content` | string | 是 | 评论内容（1-500字符） |
| `parentId` | string | 否 | 回复的评论 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "评论成功",
  "data": {
    "id": "uuid-cmt-new",
    "content": "做得真好！"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 评论内容不能为空 |
| 40400 | 作品不存在 |
| 40400 | 父评论不存在 |

---

### 6.8 热门标签

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/tags` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `limit` | number | 否 | 返回数量，默认20 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": [
    {
      "id": "uuid-tag1",
      "name": "皮具",
      "artworksCount": 156,
      "sort": 1
    },
    {
      "id": "uuid-tag2",
      "name": "陶艺",
      "artworksCount": 98,
      "sort": 2
    }
  ],
  "timestamp": 1718150400000
}
```

---

## 7. 讲师模块 API

### 7.1 讲师列表

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/instructors` |
| **权限** | 公开 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `keyword` | string | 否 | 搜索关键词（姓名/简介） |
| `level` | string | 否 | 级别：`BEGINNER`/`INTERMEDIATE`/`ADVANCED`/`EXPERT` |
| `isCertified` | boolean | 否 | 是否认证 |
| `specialty` | string | 否 | 专长 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |
| `sort` | string | 否 | 排序：`rating:desc`/`reviewCount:desc` |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-ins1",
        "userId": "uuid-user1",
        "name": "张老师",
        "title": "高级皮具讲师",
        "avatar": "https://...",
        "level": "ADVANCED",
        "rating": 4.8,
        "reviewCount": 120,
        "isCertified": true,
        "specialties": ["皮具", "雕刻"],
        "courseCount": 8,
        "studentCount": 256
      }
    ],
    "total": 30,
    "page": 1,
    "pageSize": 10,
    "totalPages": 3
  },
  "timestamp": 1718150400000
}
```

---

### 7.2 讲师主页

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/instructors/:id` |
| **权限** | 公开 |

**路径参数：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | 是 | 讲师 ID |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": "uuid-ins1",
    "userId": "uuid-user1",
    "name": "张老师",
    "title": "高级皮具讲师",
    "avatar": "https://...",
    "bio": "从事皮具制作10年，曾在意大利学习传统皮艺...",
    "level": "ADVANCED",
    "rating": 4.8,
    "reviewCount": 120,
    "isCertified": true,
    "specialties": ["皮具", "雕刻"],
    "courses": [
      {
        "id": "uuid-1",
        "title": "手工皮具基础课程",
        "coverImage": "https://...",
        "price": 299.00,
        "studentCount": 128
      }
    ],
    "reviews": [
      {
        "id": "uuid-review1",
        "rating": 5,
        "content": "老师讲得非常仔细！",
        "userName": "学员A",
        "createdAt": "2024-05-01T00:00:00Z"
      }
    ],
    "stats": {
      "totalCourses": 8,
      "totalStudents": 256,
      "avgRating": 4.8,
      "totalReviews": 120
    }
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40400 | 讲师不存在 |

---

### 7.3 我的课程

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/instructors/me/courses` |
| **权限** | 讲师 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `status` | string | 否 | 状态：`DRAFT`/`PUBLISHED`/`ARCHIVED` |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-1",
        "title": "手工皮具基础课程",
        "coverImage": "https://...",
        "price": 299.00,
        "status": "PUBLISHED",
        "totalEnrollments": 128,
        "schedules": [
          {
            "id": "uuid-sch1",
            "startDate": "2024-07-01",
            "enrolledCount": 8,
            "capacity": 12
          }
        ],
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "total": 8,
    "page": 1,
    "pageSize": 10,
    "totalPages": 1
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 非讲师角色 |

---

### 7.4 我的学员

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/instructors/me/enrollments` |
| **权限** | 讲师 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `courseId` | string | 否 | 课程 ID |
| `scheduleId` | string | 否 | 排期 ID |
| `status` | string | 否 | 状态：`ENROLLED`/`CANCELLED`/`COMPLETED` |
| `keyword` | string | 否 | 搜索学员昵称 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-enroll1",
        "userId": "uuid-user1",
        "userNickname": "craft_lover",
        "userAvatar": "https://...",
        "userPhone": "138****1234",
        "courseId": "uuid-1",
        "courseTitle": "手工皮具基础课程",
        "scheduleId": "uuid-sch1",
        "scheduleDate": "2024-07-01",
        "status": "ENROLLED",
        "attendanceStatus": "PENDING",
        "enrolledAt": "2024-06-12T10:05:00Z"
      }
    ],
    "total": 256,
    "page": 1,
    "pageSize": 10,
    "totalPages": 26
  },
  "timestamp": 1718150400000
}
```

---

### 7.5 查看评价

| 项 | 说明 |
|----|------|
| **请求方法** | POST |
| **路径** | `/instructors/me/reviews` |
| **权限** | 讲师 |

**请求参数（Body）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `courseId` | string | 否 | 课程 ID |
| `rating` | number | 否 | 评分筛选（1-5） |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "id": "uuid-review1",
        "rating": 5,
        "content": "老师讲得非常仔细，零基础也能学会！",
        "course": {
          "id": "uuid-1",
          "title": "手工皮具基础课程"
        },
        "user": {
          "id": "uuid-user1",
          "nickname": "craft_lover",
          "avatar": "https://..."
        },
        "createdAt": "2024-05-01T00:00:00Z"
      }
    ],
    "total": 120,
    "page": 1,
    "pageSize": 10,
    "totalPages": 12
  },
  "timestamp": 1718150400000
}
```

---

### 7.6 讲师数据统计

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/instructors/me/stats` |
| **权限** | 讲师 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `startDate` | string | 否 | 开始日期（YYYY-MM-DD） |
| `endDate` | string | 否 | 结束日期（YYYY-MM-DD） |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "overview": {
      "totalCourses": 8,
      "publishedCourses": 6,
      "totalStudents": 256,
      "totalReviews": 120,
      "avgRating": 4.8
    },
    "revenue": {
      "totalAmount": 76500.00,
      "thisMonth": 12800.00,
      "lastMonth": 10500.00
    },
    "enrollmentTrend": [
      { "date": "2024-01", "count": 45 },
      { "date": "2024-02", "count": 52 }
    ],
    "topCourses": [
      {
        "id": "uuid-1",
        "title": "手工皮具基础课程",
        "enrollmentCount": 128,
        "revenue": 38272.00
      }
    ]
  },
  "timestamp": 1718150400000
}
```

---

## 8. 数据统计 API

### 8.1 仪表盘数据

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stats/dashboard` |
| **权限** | 管理员 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "today": {
      "newUsers": 25,
      "newOrders": 18,
      "paidOrders": 15,
      "revenue": 6420.00
    },
    "total": {
      "users": 2580,
      "courses": 45,
      "orders": 1856,
      "revenue": 568000.00
    },
    "growth": {
      "users": 12.5,
      "orders": 8.3,
      "revenue": 15.2
    },
    "recentOrders": [
      {
        "id": "uuid-order1",
        "orderNo": "ORD202406120001",
        "userName": "张三",
        "amount": 428.00,
        "status": "PAID",
        "createdAt": "2024-06-12T10:00:00Z"
      }
    ],
    "topCourses": [
      {
        "id": "uuid-1",
        "title": "手工皮具基础课程",
        "enrollmentCount": 256,
        "revenue": 76544.00
      }
    ]
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40301 | 无权限访问 |

---

### 8.2 课程统计

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stats/courses` |
| **权限** | 管理员 / 讲师 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `categoryId` | string | 否 | 分类 ID |
| `instructorId` | string | 否 | 讲师 ID（讲师只能看自己） |
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "courseId": "uuid-1",
        "courseTitle": "手工皮具基础课程",
        "categoryName": "皮具",
        "instructorName": "张老师",
        "totalSchedules": 5,
        "totalCapacity": 60,
        "totalEnrollments": 48,
        "fillRate": 0.8,
        "revenue": 14352.00,
        "avgRating": 4.8
      }
    ],
    "summary": {
      "totalCourses": 45,
      "totalEnrollments": 1856,
      "avgFillRate": 0.72,
      "totalRevenue": 554400.00
    },
    "total": 45,
    "page": 1,
    "pageSize": 10,
    "totalPages": 5
  },
  "timestamp": 1718150400000
}
```

---

### 8.3 材料包销量统计

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stats/materials` |
| **权限** | 管理员 / 讲师 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `courseId` | string | 否 | 关联课程 ID |
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |
| `page` | number | 否 | 页码 |
| `pageSize` | number | 否 | 每页条数 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "list": [
      {
        "materialPackageId": "uuid-mp1",
        "name": "皮具基础材料包",
        "skuCount": 2,
        "totalStock": 50,
        "soldQuantity": 128,
        "revenue": 16512.00,
        "refundCount": 3
      }
    ],
    "summary": {
      "totalPackages": 30,
      "totalSold": 856,
      "totalRevenue": 110208.00,
      "avgStock": 45
    },
    "total": 30,
    "page": 1,
    "pageSize": 10,
    "totalPages": 3
  },
  "timestamp": 1718150400000
}
```

---

### 8.4 用户统计

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stats/users` |
| **权限** | 管理员 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "overview": {
      "totalUsers": 2580,
      "newUsers": 156,
      "activeUsers": 892,
      "inactiveUsers": 1688
    },
    "roleDistribution": [
      { "role": "STUDENT", "count": 2450, "ratio": 0.95 },
      { "role": "LECTURER", "count": 80, "ratio": 0.03 },
      { "role": "ADMIN", "count": 50, "ratio": 0.02 }
    ],
    "purchaseStats": {
      "noPurchase": 1200,
      "onePurchase": 850,
      "twoPurchases": 320,
      "threePlusPurchases": 210,
      "repurchaseRate": 0.34
    },
    "dailyNewUsers": [
      { "date": "2024-06-01", "count": 25 }
    ],
    "retentionRate": {
      "day1": 0.65,
      "day7": 0.42,
      "day30": 0.28
    }
  },
  "timestamp": 1718150400000
}
```

---

### 8.5 收入统计

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stats/revenue` |
| **权限** | 管理员 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |
| `groupBy` | string | 否 | 分组：`day`/`week`/`month`，默认 `day` |

**响应示例：**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "overview": {
      "totalRevenue": 568000.00,
      "courseRevenue": 445000.00,
      "materialRevenue": 123000.00,
      "refundAmount": 25000.00,
      "netRevenue": 543000.00,
      "orderCount": 1856,
      "avgOrderAmount": 306.00
    },
    "trend": [
      {
        "date": "2024-06-01",
        "totalRevenue": 12800.00,
        "courseRevenue": 9800.00,
        "materialRevenue": 3000.00,
        "orderCount": 35
      }
    ],
    "categoryDistribution": [
      { "category": "皮具", "revenue": 284000.00, "ratio": 0.5 },
      { "category": "陶艺", "revenue": 142000.00, "ratio": 0.25 }
    ]
  },
  "timestamp": 1718150400000
}
```

---

### 8.6 数据导出

| 项 | 说明 |
|----|------|
| **请求方法** | GET |
| **路径** | `/stats/export` |
| **权限** | 管理员 |

**请求参数（Query）：**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `type` | string | 是 | 导出类型：`orders`/`enrollments`/`users`/`revenue`/`courses` |
| `startDate` | string | 否 | 开始日期 |
| `endDate` | string | 否 | 结束日期 |
| `format` | string | 否 | 格式：`csv`/`excel`，默认 `csv` |

**响应示例：**
```json
{
  "code": 0,
  "message": "导出成功",
  "data": {
    "downloadUrl": "https://example.com/exports/orders_20240612.csv",
    "fileName": "orders_20240612.csv",
    "fileSize": 1024000,
    "recordCount": 1856,
    "expiresAt": "2024-06-19T00:00:00Z"
  },
  "timestamp": 1718150400000
}
```

**错误码：**
| 错误码 | 说明 |
|--------|------|
| 40001 | 导出类型必填 |
| 40002 | 不支持的导出类型 |
| 40301 | 无权限导出 |

---

## 附录：枚举值说明

### 用户角色 (UserRole)
| 值 | 说明 |
|----|------|
| `STUDENT` | 学员 |
| `LECTURER` | 讲师 |
| `ADMIN` | 管理员 |

### 课程难度 (CourseDifficulty)
| 值 | 说明 |
|----|------|
| `BEGINNER` | 入门 |
| `INTERMEDIATE` | 进阶 |
| `ADVANCED` | 高级 |

### 课程状态 (CourseStatus)
| 值 | 说明 |
|----|------|
| `DRAFT` | 草稿 |
| `PUBLISHED` | 已发布 |
| `ARCHIVED` | 已归档 |

### 排期状态 (CourseScheduleStatus)
| 值 | 说明 |
|----|------|
| `SCHEDULED` | 已排期 |
| `IN_PROGRESS` | 进行中 |
| `COMPLETED` | 已完成 |
| `CANCELLED` | 已取消 |

### 材料包状态 (MaterialPackageStatus)
| 值 | 说明 |
|----|------|
| `DRAFT` | 草稿 |
| `ON_SALE` | 售卖中 |
| `OFF_SALE` | 已下架 |
| `DELETED` | 已删除 |

### 库存变动类型 (StockLogType)
| 值 | 说明 |
|----|------|
| `PURCHASE` | 采购入库 |
| `SALE` | 销售出库 |
| `REFUND` | 退货入库 |
| `MANUAL` | 手动调整 |
| `DAMAGE` | 报损 |

### 订单状态 (OrderStatus)
| 值 | 说明 |
|----|------|
| `PENDING` | 待支付 |
| `PAID` | 已支付 |
| `CANCELLED` | 已取消 |
| `REFUNDING` | 退款中 |
| `REFUNDED` | 已退款 |
| `COMPLETED` | 已完成 |

### 报名状态 (EnrollmentStatus)
| 值 | 说明 |
|----|------|
| `ENROLLED` | 已报名 |
| `CANCELLED` | 已取消 |
| `COMPLETED` | 已完成 |

### 讲师级别 (InstructorLevel)
| 值 | 说明 |
|----|------|
| `BEGINNER` | 初级讲师 |
| `INTERMEDIATE` | 中级讲师 |
| `ADVANCED` | 高级讲师 |
| `EXPERT` | 专家讲师 |