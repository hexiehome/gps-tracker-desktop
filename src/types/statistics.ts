import { GPSData } from './gps';

/**
 * 停留点
 */
export interface StayPoint {
  longitude: number;
  latitude: number;
  address?: string;
  startTime: string;
  endTime: string;
  duration: number; // 停留时长，单位：分钟
}

/**
 * 时段分布
 */
export interface TimeDistribution {
  morning: number; // 6:00-12:00，单位：小时
  afternoon: number; // 12:00-18:00，单位：小时
  evening: number; // 18:00-24:00，单位：小时
  night: number; // 0:00-6:00，单位：小时
}

/**
 * 车辆统计信息
 */
export interface VehicleStatistics {
  vehicleNumber: string;
  totalMileage: number; // 总里程，单位：公里
  totalDuration: number; // 总时长，单位：小时
  averageSpeed: number; // 平均速度，单位：km/h
  maxSpeed: number; // 最高速度，单位：km/h
  maxSpeedPoint?: GPSData; // 最高速度点
  stayPoints: StayPoint[]; // 停留点列表
  timeDistribution: TimeDistribution; // 时段分布
}

/**
 * 统计查询参数
 */
export interface StatisticsQueryParams {
  vehicleNumber?: string;
  startTime: string;
  endTime: string;
}
