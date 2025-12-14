import { app, BrowserWindow } from 'electron';
import * as path from 'path';
import { DatabaseManager } from './utils/database';
import { MockDatabaseManager } from './utils/mock-database';
import { setupIPCHandlers } from './utils/ipc-handlers';

let mainWindow: BrowserWindow | null = null;
let dbManager: DatabaseManager | MockDatabaseManager | null = null;

/**
 * 获取数据库路径
 */
function getDatabasePath(): string {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, 'gps_tracker.db');
}

/**
 * 创建主窗口
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: '跨平台桌面端GPS数据管理与分析工具',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../build/icons/icon.png'),
  });

  // 开发环境加载本地服务器，生产环境加载打包后的文件
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * 应用初始化
 */
app.whenReady().then(() => {
  // 初始化数据库（优先使用 SQLite，失败则使用内存数据库）
  try {
    const dbPath = getDatabasePath();
    dbManager = new DatabaseManager(dbPath);
    dbManager.initialize();
    console.log('✅ SQLite database initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize SQLite database:', error);
    console.log('🔄 Falling back to in-memory database...');
    try {
      dbManager = new MockDatabaseManager();
      console.log('✅ In-memory database initialized successfully');
      console.log('⚠️  Note: Data will not persist after application restart');
    } catch (mockError) {
      console.error('❌ Failed to initialize mock database:', mockError);
      console.error('Application cannot continue without a database');
    }
  }

  // 设置IPC处理器
  setupIPCHandlers(dbManager!);

  // 创建窗口
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * 所有窗口关闭时退出应用（macOS除外）
 */
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (dbManager) {
      dbManager.close();
    }
    app.quit();
  }
});

/**
 * 应用退出前清理
 */
app.on('before-quit', () => {
  if (dbManager) {
    dbManager.close();
  }
});
