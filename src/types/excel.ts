/**
 * Excel生成配置
 */
export interface ExcelGenerateConfig {
  count: number; // 生成数量
  vehiclePrefix: string; // 车牌号前缀，如"京A"
  vehicleCount: number; // 车辆数量
  timeRange: {
    start: string; // 开始时间
    end: string; // 结束时间
  };
  locationRange?: {
    minLng: number; // 最小经度
    maxLng: number; // 最大经度
    minLat: number; // 最小纬度
    maxLat: number; // 最大纬度
  };
  speedRange?: {
    min: number; // 最小速度
    max: number; // 最大速度
  };
  altitudeRange?: {
    min: number; // 最小海拔
    max: number; // 最大海拔
  };
  includeDirection?: boolean; // 是否包含方向角
  includeGPSStatus?: boolean; // 是否包含GPS状态
}
