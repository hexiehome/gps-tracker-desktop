import { GPSData, GPSDataQueryParams, GPSDataQueryResult } from './gps';
import { User, LoginRequest, LoginResponse } from './user';
import { PDFExportParams } from './pdf';
import { GeocodeResult } from './map';

/**
 * IPC通道名称枚举
 */
export enum IPCChannel {
  // 数据库操作
  DB_QUERY = 'db:query',
  DB_INSERT = 'db:insert',
  DB_UPDATE = 'db:update',
  DB_DELETE = 'db:delete',
  DB_BATCH_INSERT = 'db:batchInsert',

  // 用户操作
  USER_LOGIN = 'user:login',
  USER_LOGOUT = 'user:logout',
  USER_GET_CURRENT = 'user:getCurrent',
  USER_LIST = 'user:list',
  USER_CREATE = 'user:create',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',

  // 文件操作
  FILE_OPEN_DIALOG = 'file:openDialog',
  FILE_SAVE_DIALOG = 'file:saveDialog',
  FILE_READ_EXCEL = 'file:readExcel',
  FILE_WRITE_EXCEL = 'file:writeExcel',
  FILE_OPEN_PATH = 'file:openPath',

  // 地图服务
  MAP_GEOCODE = 'map:geocode',
  MAP_REVERSE_GEOCODE = 'map:reverseGeocode',

  // PDF导出
  PDF_EXPORT = 'pdf:export',

  // 应用配置
  APP_GET_CONFIG = 'app:getConfig',
  APP_SET_CONFIG = 'app:setConfig',
  APP_GET_PATH = 'app:getPath',
}

/**
 * 暴露给渲染进程的API接口
 */
export interface ElectronAPI {
  // 数据库操作
  dbQuery: (params: GPSDataQueryParams) => Promise<GPSDataQueryResult>;
  dbInsert: (data: GPSData | GPSData[]) => Promise<number>;
  dbUpdate: (id: number, data: Partial<GPSData>) => Promise<boolean>;
  dbDelete: (id: number | number[]) => Promise<boolean>;
  dbBatchInsert: (data: GPSData[]) => Promise<{ success: number; failed: number }>;

  // 用户操作
  userLogin: (req: LoginRequest) => Promise<LoginResponse>;
  userLogout: (token: string) => Promise<boolean>;
  userGetCurrent: (token: string) => Promise<User | null>;
  userList: () => Promise<User[]>;
  userCreate: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => Promise<User>;
  userUpdate: (id: number, user: Partial<User>) => Promise<User>;
  userDelete: (id: number) => Promise<boolean>;

  // 文件操作
  fileOpenDialog: (options?: any) => Promise<string[] | null>;
  fileSaveDialog: (options?: any) => Promise<string | null>;
  fileReadExcel: (filePath: string) => Promise<GPSData[]>;
  fileWriteExcel: (filePath: string, data: GPSData[]) => Promise<boolean>;
  fileOpenPath: (filePath: string) => Promise<void>;

  // 地图服务
  mapGeocode: (address: string) => Promise<GeocodeResult | null>;
  mapReverseGeocode: (lng: number, lat: number) => Promise<GeocodeResult | null>;

  // PDF导出
  pdfExport: (params: PDFExportParams) => Promise<string>;

  // 应用配置
  appGetConfig: (key: string) => Promise<any>;
  appSetConfig: (key: string, value: any) => Promise<boolean>;
  appGetPath: (name: 'userData' | 'temp' | 'downloads') => Promise<string>;
}

/**
 * 在window对象上挂载
 */
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
