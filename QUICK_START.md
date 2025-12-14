# 快速启动指南

## ✅ 当前状态

- ✅ 项目依赖已安装
- ✅ Electron 应用已成功启动
- ✅ 前端界面正常显示
- ⚠️ 数据库功能需要 Python 环境（见下方解决方案）

## 前置要求

- Node.js 20.0+
- npm 10.0+
- **Python 3.x**（用于编译 better-sqlite3 原生模块）
- Windows: Visual Studio Build Tools 或 Windows SDK（可选，Python 通常已包含）

## 🚀 快速启动（当前可用）

### 启动应用（无需数据库）

```bash
cd gps-tracker-desktop

# 启动 Vite 开发服务器
npm run dev

# 在另一个终端启动 Electron
npx electron .
```

应用将启动，但数据库功能暂时不可用。

## 🔧 启用完整数据库功能

### 步骤 1: 安装 Python

1. 访问 https://www.python.org/downloads/
2. 下载并安装 Python 3.x（推荐 3.8 或更高版本）
3. **重要**: 安装时勾选 "Add Python to PATH"

### 步骤 2: 重新编译 better-sqlite3

```bash
cd gps-tracker-desktop

# 重新编译原生模块
npm rebuild better-sqlite3

# 或者使用 @electron/rebuild
npx @electron/rebuild -f -w better-sqlite3
```

### 步骤 3: 重启应用

```bash
# 方式 1: 使用组合命令（推荐）
npm run electron:dev

# 方式 2: 分别启动
# 终端 1
npm run dev

# 终端 2
npx electron .
```

## 安装步骤（完整版）

### 1. 安装依赖

```bash
cd gps-tracker-desktop
npm install
```

**注意**: 首次安装可能需要5-10分钟。如果 better-sqlite3 编译失败，应用仍可启动但数据库功能不可用。

### 2. 配置环境变量

复制`.env.example`到`.env`：

```bash
copy .env.example .env
```

编辑`.env`文件，配置百度地图API密钥：

```
VITE_BAIDU_MAP_AK=your_actual_api_key_here
```

### 3. 启动开发服务器

```bash
npm run electron:dev
```

这将同时启动：
- Vite开发服务器（http://localhost:5173）
- Electron应用窗口

## 默认账户

- **用户名**: admin
- **密码**: admin

## 项目结构

```
gps-tracker-desktop/
├── electron/          # Electron主进程
│   ├── main.ts       # 主进程入口
│   ├── preload.ts    # 预加载脚本
│   └── utils/        # 工具类
├── src/              # React渲染进程
│   ├── types/        # TypeScript类型
│   ├── components/   # 组件
│   ├── pages/        # 页面
│   ├── store/        # 状态管理
│   └── utils/        # 工具函数
├── database/         # 数据库
│   └── migrations/   # 迁移脚本
└── config/           # 配置文件
```

## 开发命令

```bash
# 启动开发服务器
npm run electron:dev

# 仅启动Vite（不启动Electron）
npm run dev

# 类型检查
npm run type-check

# 代码检查
npm run lint

# 代码格式化
npm run format

# 运行测试
npm test

# 构建应用
npm run electron:build

# 构建Windows安装包
npm run electron:build:win
```

## 常见问题

### 1. 数据库不可用错误

**错误消息**: "数据库不可用。请安装 Python 并运行 'npm rebuild better-sqlite3' 来启用数据库功能。"

**原因**: better-sqlite3 是一个原生 Node.js 模块，需要 Python 环境来编译。

**解决方案**:
1. 安装 Python 3.x（https://www.python.org/downloads/）
2. 确保安装时勾选了 "Add Python to PATH"
3. 运行 `npm rebuild better-sqlite3`
4. 重启 Electron 应用

**临时方案**: 应用可以在没有数据库的情况下运行，用于测试界面和其他功能。

### 2. better-sqlite3 编译失败

**问题**: 原生模块编译失败

**解决方案**:
- Windows: 确保 Python 已安装并在 PATH 中
- 尝试使用管理员权限运行
- 检查 Node.js 和 Electron 版本是否兼容
- 运行 `npx @electron/rebuild -f -w better-sqlite3`

### 3. Electron 窗口无法打开

**问题**: 窗口一闪而过或无法启动

**解决方案**:
- 检查 Vite 开发服务器是否在 5173 端口运行
- 查看控制台错误信息
- 确保没有其他进程占用 5173 端口
- 检查 `dist-electron/electron/main.js` 是否存在

### 4. window.electronAPI 未定义

**问题**: 前端代码无法访问 Electron API

**解决方案**:
- 确保 preload 脚本已编译（运行 `npm run build:electron`）
- 检查 `dist-electron/electron/preload.js` 是否存在
- 查看浏览器控制台是否有 "✅ electronAPI exposed successfully" 消息

### 5. 类型错误

**问题**: TypeScript 类型检查失败

**解决方案**:
- 运行 `npm run type-check` 查看详细错误
- 确保所有类型定义文件已创建
- 检查 tsconfig.json 配置

## 数据库位置

开发环境数据库位置：
- Windows: `%APPDATA%/gps-tracker-desktop/gps_tracker.db`
- macOS: `~/Library/Application Support/gps-tracker-desktop/gps_tracker.db`
- Linux: `~/.config/gps-tracker-desktop/gps_tracker.db`

## 下一步

1. 查看`PROJECT_STATUS.md`了解项目进度
2. 查看`.kiro/specs/gps-tracker-system/`了解完整需求和设计
3. 查看`tasks.md`了解待实现的任务

## 获取帮助

- 查看README.md获取详细文档
- 查看设计文档了解架构
- 查看任务列表了解实现计划
