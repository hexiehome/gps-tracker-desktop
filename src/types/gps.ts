/**
 * GPS数据实体类型
 */
export interface GPSData {
  id?: number;
  vehicleNumber: string;
  longitude: number; // -180 到 180
  latitude: number; // -90 到 90
  altitude?: number; // 海拔，单位米
  speed?: number; // 速度，单位km/h
  direction?: number; // 方向角，0-360度
  timestamp: string; // 格式: YYYY-MM-DD HH:mm:ss
  gpsStatus?: string; // GPS状态: '有效' | '无效'
  address?: string; // 逆地理编码后的地址
  createdAt?: string;
}

/**
 * GPS数据查询参数
 */
export interface GPSDataQueryParams {
  vehicleNumber?: string;
  startTime?: string;
  endTime?: string;
  page: number;
  pageSize: number;
  sortBy?: 'timestamp' | 'speed' | 'altitude';
  sortOrder?: 'asc' | 'desc';
}

/**
 * GPS数据查询结果
 */
export interface GPSDataQueryResult {
  data: GPSData[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * GPS数据导入结果
 */
export interface GPSDataImportResult {
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    reason: string;
  }>;
}
