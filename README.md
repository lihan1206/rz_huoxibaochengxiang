# 活细胞成像类器官药物毒性实时评价系统

本项目为活细胞成像药物毒性评价提供完整的 Web 管理与分析平台，采用了现代化微服务架构并实现了 100% 的 Docker 容器化。

## 🛠 技术栈
- **Frontend**: React 18 + Vite + Ant Design 5 + ECharts
- **Backend**: Node.js 20 + Express + Prisma (PostgreSQL) + Socket.IO
- **Python Service**: FastAPI 0.110 + OpenCV + Scikit-Learn
- **Database / Storage**: PostgreSQL 15 + MinIO (S3)

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在项目根目录执行以下命令启动所有服务：
   ```bash
   docker compose up --build -d
   ```
3. 首次启动可能需要几分钟来下载依赖（特别是 Python 和 Java/Node 的库），请耐心等待。
4. 启动完成后，可以通过 `docker compose ps` 查看各容器状态。

## 🔗 服务地址 (Services)
- **Frontend (Web 界面)**: http://localhost:3000
- **Backend API**: http://localhost:3000/api
- **Python Image/Tox API**: http://localhost:8001
- **MinIO Console (存储管理)**: http://localhost:9091
- **PostgreSQL Database**: localhost:5432

## 🧪 测试账号
- 管理员: `admin` / `123456`
- 研究员: `researcher1` / `123456`

## 💡 开发亮点
1. **纯容器化部署**: 全栈（前端、后端、算法端、数据库、对象存储）均可以通过单条指令启动。
2. **前后端分离与微服务**: NodeJS 主体业务服务与 Python 算法服务物理隔离，通过 REST API 交互。
3. **真实数据库交互**: 包含 PostgreSQL 与 MinIO，分别管理业务数据与大体积图像，严禁 Mock。
4. **现代化 UI 体验**: Frontend 基于 AntDesign，实现了流畅的路由、卡片式管理视图、图表实时数据监控、Popconfirm 删除防呆设计。
