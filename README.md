# 跨平台桌面端GPS数据管理与分析工具

一个基于Electron + React + SQLite的跨平台桌面应用程序，用于GPS轨迹数据的管理、可视化展示、数据分析和报表导出。

## 技术栈

- **桌面框架**: Electron 28.0+
- **前端框架**: React 18.2+ with TypeScript 5.0+
- **数据库**: better-sqlite3 9.0+
- **地图服务**: 高德地图JavaScript API 2.0
- **UI框架**: Ant Design 5.12+
- **状态管理**: Zustand 4.4+
- **构建工具**: Vite 5.0+
- **PDF生成**: jsPDF 2.5+ + html2canvas 1.4+
- **Excel处理**: exceljs 4.4+
- **国际化**: react-i18next 14.0+
- **图表库**: echarts 5.4+

## 功能特性

- ✅ GPS数据模拟生成和Excel导出
- ✅ Excel数据批量导入
- ✅ 地图服务集成（百度地图）
- ✅ 车辆轨迹地图展示和回放
- ✅ GPS数据查询和筛选
- ✅ 车辆轨迹统计分析
- ✅ PDF报表导出
- ✅ 自定义PDF模板
- ✅ 用户登录认证
- ✅ 用户管理（管理员）
- ✅ 基于角色的权限控制
- ✅ 国际化支持（中文、英文、日文）

## 安装

### 前置要求

- Node.js 20.0+
- npm 10.0+ 或 yarn 1.22+

### 安装依赖

```bash
npm install
# 或
yarn install
```

## 开发

### 启动开发服务器

```bash
npm run electron:dev
```

这将同时启动Vite开发服务器和Electron应用。

### 代码检查

```bash
# ESLint检查
npm run lint

# 自动修复
npm run lint:fix

# 代码格式化
npm run format

# TypeScript类型检查
npm run type-check
```

### 运行测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch

# 生成覆盖率报告
npm run test:coverage
```

## 构建

### 构建应用

```bash
# 构建所有平台
npm run electron:build

# 仅构建Windows
npm run electron:build:win

# 仅构建macOS
npm run electron:build:mac
```

构建产物将输出到 `release/` 目录。

## 项目结构

```
gps-tracker-desktop/
├── electron/                    # Electron主进程代码
│   ├── main.ts                  # 主进程入口
│   ├── preload.ts               # 预加载脚本
│   └── utils/                   # 主进程工具类
│       ├── database.ts          # SQLite数据库操作
│       └── ipc-handlers.ts      # IPC通信处理
├── src/                         # React渲染进程代码
│   ├── components/              # 公共组件
│   ├── pages/                   # 页面组件
│   ├── services/                # 业务服务层
│   ├── store/                   # 状态管理
│   ├── hooks/                   # 自定义Hooks
│   ├── utils/                   # 工具函数
│   ├── types/                   # TypeScript类型定义
│   ├── i18n/                    # 国际化配置
│   ├── assets/                  # 静态资源
│   ├── App.tsx                  # 根组件
│   └── main.tsx                 # 渲染进程入口
├── database/                    # 数据库文件目录
│   └── migrations/              # 数据库迁移脚本
├── build/                       # 构建配置
│   └── icons/                   # 打包图标资源
├── public/                      # 公共资源
├── tests/                       # 测试文件
├── package.json
├── tsconfig.json
├── vite.config.ts
└── electron-builder.yml
```

## 配置

### 环境变量

复制 `.env.example` 到 `.env` 并配置：

```bash
# 地图服务API密钥（高德地图）
VITE_AMAP_KEY=your_amap_api_key_here

# 应用配置
VITE_APP_NAME=跨平台桌面端GPS数据管理与分析工具
VITE_APP_VERSION=1.0.0

# 开发环境配置
VITE_DEV_PORT=5173
```

### 应用配置

编辑 `config/app.config.json` 配置应用参数。

## 默认账户

- **用户名**: admin
- **密码**: admin

首次登录后建议修改密码。

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！
