import type { GPSData, StayPoint, TimeDistribution, VehicleStatistics } from '../types/gps';

/**
 * 使用Haversine公式计算两点之间的距离（单位：米）
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000; // 地球半径（米）
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * 计算总里程（单位：公里）
 */
export function calculateTotalMileage(data: GPSData[]): number {
  if (data.length < 2) return 0;

  let totalDistance = 0;
  for (let i = 1; i < data.length; i++) {
    const distance = calculateDistance(
      data[i - 1].latitude,
      data[i - 1].longitude,
      data[i].latitude,
      data[i].longitude
    );
    totalDistance += distance;
  }

  return totalDistance / 1000; // 转换为公里
}

/**
 * 计算总时长（单位：小时）
 */
export function calculateTotalDuration(data: GPSData[]): number {
  if (data.length < 2) return 0;

  const startTime = new Date(data[0].timestamp).getTime();
  const endTime = new Date(data[data.length - 1].timestamp).getTime();

  return (endTime - startTime) / (1000 * 60 * 60); // 转换为小时
}

/**
 * 计算平均速度（单位：km/h）
 */
export function calculateAverageSpeed(data: GPSData[]): number {
  if (data.length < 2) return 0;

  const totalMileage = calculateTotalMileage(data);
  const totalDuration = calculateTotalDuration(data);

  if (totalDuration === 0) return 0;

  return totalMileage / totalDuration;
}

/**
 * 查找最高速度点
 */
export function findMaxSpeedPoint(data: GPSData[]): GPSData | null {
  if (data.length === 0) return null;

  return data.reduce((max, current) => {
    return (current.speed || 0) > (max.speed || 0) ? current : max;
  });
}

/**
 * 识别停留点
 * @param data GPS数据数组
 * @param distanceThreshold 距离阈值（米），默认100米
 * @param timeThreshold 时间阈值（分钟），默认5分钟
 */
export function identifyStayPoints(
  data: GPSData[],
  distanceThreshold: number = 100,
  timeThreshold: number = 5
): StayPoint[] {
  if (data.length < 2) return [];

  const stayPoints: StayPoint[] = [];
  let stayStart = 0;

  for (let i = 1; i < data.length; i++) {
    const distance = calculateDistance(
      data[stayStart].latitude,
      data[stayStart].longitude,
      data[i].latitude,
      data[i].longitude
    );

    if (distance > distanceThreshold) {
      // 检查是否满足停留时间阈值
      const duration =
        (new Date(data[i - 1].timestamp).getTime() -
          new Date(data[stayStart].timestamp).getTime()) /
        (1000 * 60);

      if (duration >= timeThreshold) {
        // 计算停留点的中心位置
        const centerLat =
          data.slice(stayStart, i).reduce((sum, d) => sum + d.latitude, 0) / (i - stayStart);
        const centerLng =
          data.slice(stayStart, i).reduce((sum, d) => sum + d.longitude, 0) / (i - stayStart);

        stayPoints.push({
          latitude: centerLat,
          longitude: centerLng,
          startTime: data[stayStart].timestamp,
          endTime: data[i - 1].timestamp,
          duration,
          address: data[stayStart].address,
        });
      }

      stayStart = i;
    }
  }

  // 检查最后一段
  const lastDuration =
    (new Date(data[data.length - 1].timestamp).getTime() -
      new Date(data[stayStart].timestamp).getTime()) /
    (1000 * 60);

  if (lastDuration >= timeThreshold) {
    const centerLat =
      data.slice(stayStart).reduce((sum, d) => sum + d.latitude, 0) /
      (data.length - stayStart);
    const centerLng =
      data.slice(stayStart).reduce((sum, d) => sum + d.longitude, 0) /
      (data.length - stayStart);

    stayPoints.push({
      latitude: centerLat,
      longitude: centerLng,
      startTime: data[stayStart].timestamp,
      endTime: data[data.length - 1].timestamp,
      duration: lastDuration,
      address: data[stayStart].address,
    });
  }

  return stayPoints;
}

/**
 * 计算时段分布
 */
export function calculateTimeDistribution(data: GPSData[]): TimeDistribution {
  const distribution: TimeDistribution = {
    morning: 0, // 6:00-12:00
    afternoon: 0, // 12:00-18:00
    evening: 0, // 18:00-24:00
    night: 0, // 0:00-6:00
  };

  data.forEach((point) => {
    const hour = new Date(point.timestamp).getHours();

    if (hour >= 6 && hour < 12) {
      distribution.morning++;
    } else if (hour >= 12 && hour < 18) {
      distribution.afternoon++;
    } else if (hour >= 18 && hour < 24) {
      distribution.evening++;
    } else {
      distribution.night++;
    }
  });

  return distribution;
}

/**
 * 计算车辆统计信息
 */
export function calculateVehicleStatistics(data: GPSData[]): VehicleStatistics {
  if (data.length === 0) {
    return {
      vehicleNumber: '',
      totalMileage: 0,
      totalDuration: 0,
      averageSpeed: 0,
      maxSpeed: 0,
      maxSpeedPoint: null,
      stayPoints: [],
      timeDistribution: {
        morning: 0,
        afternoon: 0,
        evening: 0,
        night: 0,
      },
      startTime: '',
      endTime: '',
      startLocation: null,
      endLocation: null,
    };
  }

  const totalMileage = calculateTotalMileage(data);
  const totalDuration = calculateTotalDuration(data);
  const averageSpeed = calculateAverageSpeed(data);
  const maxSpeedPoint = findMaxSpeedPoint(data);
  const stayPoints = identifyStayPoints(data);
  const timeDistribution = calculateTimeDistribution(data);

  return {
    vehicleNumber: data[0].vehicleNumber,
    totalMileage,
    totalDuration,
    averageSpeed,
    maxSpeed: maxSpeedPoint?.speed || 0,
    maxSpeedPoint,
    stayPoints,
    timeDistribution,
    startTime: data[0].timestamp,
    endTime: data[data.length - 1].timestamp,
    startLocation: {
      latitude: data[0].latitude,
      longitude: data[0].longitude,
      address: data[0].address,
    },
    endLocation: {
      latitude: data[data.length - 1].latitude,
      longitude: data[data.length - 1].longitude,
      address: data[data.length - 1].address,
    },
  };
}
