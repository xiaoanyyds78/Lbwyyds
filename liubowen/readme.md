# 星河书阁 · 校园图书借阅平台

网页设计课程作业（项目类别：自选）

| 项目 | 内容 |
| --- | --- |
| 姓名 | 柳博文 |
| 学号 | 24002120602 |
| 项目名称 | 星河书阁 · 校园图书借阅平台 |
| 项目类别 | 自选 |
| 访问端口 | 8602 |

## 技术栈

- 前端：原生 HTML、CSS、JavaScript（不使用任何第三方库、框架与 CDN）
- 后端：Node.js + Express（RESTful + MVC，接口统一以 `/api` 为前缀）
- 数据库：MySQL

## 目录结构

```
liubowen/
├── frontend/          # 前端静态资源（由 express.static 托管）
│   ├── css/           # 样式文件
│   ├── js/            # 脚本文件
│   ├── fonts/         # iconfont 图标文件
│   ├── images/        # 图片资源
│   └── index.html     # 项目首页（页面导航）
├── backend/           # 后端服务
│   ├── app.js         # 服务入口
│   ├── config/        # 数据库等配置
│   ├── controllers/   # 控制器
│   ├── models/        # 数据模型
│   ├── routes/        # 路由
│   ├── .env           # 数据库凭据（不纳入版本管理）
│   └── wy_interface.md / wy_database.md  # 接口与数据库记录
├── AGENTS.md          # 项目开发规范
└── readme.md
```

## 运行方式

1. 安装依赖

   ```bash
   npm config set registry https://registry.npmmirror.com
   cd backend
   npm install
   ```

2. 在 `backend/.env` 中配置数据库连接（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）

3. 启动服务

   ```bash
   npm start
   ```

4. 浏览器访问 http://localhost:8602

## 记录文件

- `wangyao_prompt.md`：开发指令记录
- `backend/wy_interface.md`：接口文档记录
- `backend/wy_database.md`：数据库 SQL 记录
