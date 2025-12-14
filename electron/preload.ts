import { contextBridge, ipcRenderer } from 'electron';

/**
 * Preload脚本
 * 使用contextBridge暴露受控的API给渲染进程
 */

// IPC通道常量（直接定义以避免导入问题）
const IPCChannel = {
  // 数据库操作
  DB_QUERY: 'db:query',
  DB_INSERT: 'db:insert',
  DB_UPDATE: 'db:update',
  DB_DELETE: 'db:delete',
  DB_BATCH_INSERT: 'db:batchInsert',
  // 用户操作
  USER_LOGIN: 'user:login',
  USER_LOGOUT: 'user:logout',
  USER_GET_CURRENT: 'user:getCurrent',
  USER_LIST: 'user:list',
  USER_CREATE: 'user:create',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  // 文件操作
  FILE_OPEN_DIALOG: 'file:openDialog',
  FILE_SAVE_DIALOG: 'file:saveDialog',
  FILE_READ_EXCEL: 'file:readExcel',
  FILE_WRITE_EXCEL: 'file:writeExcel',
  FILE_OPEN_PATH: 'file:openPath',
  // 地图服务
  MAP_GEOCODE: 'map:geocode',
  MAP_REVERSE_GEOCODE: 'map:reverseGeocode',
  // PDF导出
  PDF_EXPORT: 'pdf:export',
  // 应用配置
  APP_GET_CONFIG: 'app:getConfig',
  APP_SET_CONFIG: 'app:setConfig',
  APP_GET_PATH: 'app:getPath',
} as const;

const electronAPI = {
  // ==================== 数据库操作 ====================
  db: {
    query: (params: any) => ipcRenderer.invoke(IPCChannel.DB_QUERY, params),
    insert: (data: any) => ipcRenderer.invoke(IPCChannel.DB_INSERT, data),
    update: (id: any, data: any) => ipcRenderer.invoke(IPCChannel.DB_UPDATE, id, data),
    delete: (id: any) => ipcRenderer.invoke(IPCChannel.DB_DELETE, id),
    batchInsert: (data: any) => ipcRenderer.invoke(IPCChannel.DB_BATCH_INSERT, data),
  },

  // ==================== 用户操作 ====================
  user: {
    login: (req: any) => ipcRenderer.invoke(IPCChannel.USER_LOGIN, req),
    logout: (token: any) => ipcRenderer.invoke(IPCChannel.USER_LOGOUT, token),
    getCurrent: (token: any) => ipcRenderer.invoke(IPCChannel.USER_GET_CURRENT, token),
    list: () => ipcRenderer.invoke(IPCChannel.USER_LIST),
    create: (user: any) => ipcRenderer.invoke(IPCChannel.USER_CREATE, user),
    update: (id: any, user: any) => ipcRenderer.invoke(IPCChannel.USER_UPDATE, id, user),
    delete: (id: any) => ipcRenderer.invoke(IPCChannel.USER_DELETE, id),
  },

  // ==================== 文件操作 ====================
  file: {
    openDialog: (options?: any) => ipcRenderer.invoke(IPCChannel.FILE_OPEN_DIALOG, options),
    saveDialog: (options?: any) => ipcRenderer.invoke(IPCChannel.FILE_SAVE_DIALOG, options),
    readExcel: (filePath: any) => ipcRenderer.invoke(IPCChannel.FILE_READ_EXCEL, filePath),
    writeExcel: (filePath: any, data: any) =>
      ipcRenderer.invoke(IPCChannel.FILE_WRITE_EXCEL, filePath, data),
    openPath: (filePath: any) => ipcRenderer.invoke(IPCChannel.FILE_OPEN_PATH, filePath),
  },

  // ==================== 地图服务 ====================
  map: {
    geocode: (address: any) => ipcRenderer.invoke(IPCChannel.MAP_GEOCODE, address),
    reverseGeocode: (lng: any, lat: any) =>
      ipcRenderer.invoke(IPCChannel.MAP_REVERSE_GEOCODE, lng, lat),
  },

  // ==================== PDF导出 ====================
  pdf: {
    export: (params: any) => ipcRenderer.invoke(IPCChannel.PDF_EXPORT, params),
  },

  // ==================== 应用配置 ====================
  app: {
    getConfig: (key: any) => ipcRenderer.invoke(IPCChannel.APP_GET_CONFIG, key),
    setConfig: (key: any, value: any) => ipcRenderer.invoke(IPCChannel.APP_SET_CONFIG, key, value),
    getPath: (name: any) => ipcRenderer.invoke(IPCChannel.APP_GET_PATH, name),
  },

  // 保持向后兼容的扁平API（用于 userStore 等）
  userLogin: (req: any) => ipcRenderer.invoke(IPCChannel.USER_LOGIN, req),
  userLogout: (token: any) => ipcRenderer.invoke(IPCChannel.USER_LOGOUT, token),
  userGetCurrent: (token: any) => ipcRenderer.invoke(IPCChannel.USER_GET_CURRENT, token),
  userList: () => ipcRenderer.invoke(IPCChannel.USER_LIST),
  userCreate: (user: any) => ipcRenderer.invoke(IPCChannel.USER_CREATE, user),
  userUpdate: (id: any, user: any) => ipcRenderer.invoke(IPCChannel.USER_UPDATE, id, user),
  userDelete: (id: any) => ipcRenderer.invoke(IPCChannel.USER_DELETE, id),
};

// 暴露API到渲染进程
try {
  contextBridge.exposeInMainWorld('electronAPI', electronAPI);
  console.log('✅ electronAPI exposed successfully');
} catch (error) {
  console.error('❌ Failed to expose electronAPI:', error);
}
