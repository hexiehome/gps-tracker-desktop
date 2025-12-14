import * as ExcelJS from 'exceljs';
import type { GPSData } from '../types/gps';
import type { ExcelGenerateConfig, ExcelParseResult } from '../types/excel';

/**
 * 生成随机GPS数据并导出为Excel
 */
export async function generateGPSDataExcel(
  config: ExcelGenerateConfig,
  filePath: string
): Promise<void> {
  // 生成数据
  const data = generateGPSData(config);

  // 通过IPC调用主进程写入Excel文件
  await window.electronAPI.file.writeExcel(filePath, data);
}

/**
 * 生成随机GPS数据
 */
export function generateGPSData(config: ExcelGenerateConfig): GPSData[] {
  const data: GPSData[] = [];
  const {
    count,
    vehiclePrefix,
    startLongitude,
    endLongitude,
    startLatitude,
    endLatitude,
    startTime,
    endTime,
    intervalSeconds,
  } = config;

  const startTimestamp = new Date(startTime).getTime();
  const endTimestamp = new Date(endTime).getTime();
  const timeRange = endTimestamp - startTimestamp;

  // 生成车牌号列表
  const vehicleCount = Math.ceil(count / 100); // 假设每辆车100条数据
  const vehicles: string[] = [];
  for (let i = 0; i < vehicleCount; i++) {
    vehicles.push(`${vehiclePrefix}${String(i + 1).padStart(4, '0')}`);
  }

  let currentTime = startTimestamp;
  let vehicleIndex = 0;
  let pointsForCurrentVehicle = 0;
  const pointsPerVehicle = Math.floor(count / vehicleCount);

  for (let i = 0; i < count; i++) {
    // 切换车辆
    if (pointsForCurrentVehicle >= pointsPerVehicle && vehicleIndex < vehicleCount - 1) {
      vehicleIndex++;
      pointsForCurrentVehicle = 0;
      currentTime = startTimestamp + Math.random() * timeRange;
    }

    const longitude =
      startLongitude + Math.random() * (endLongitude - startLongitude);
    const latitude = startLatitude + Math.random() * (endLatitude - startLatitude);
    const speed = Math.floor(Math.random() * 120); // 0-120 km/h
    const direction = Math.floor(Math.random() * 360); // 0-360度

    data.push({
      vehicleNumber: vehicles[vehicleIndex],
      longitude: Number(Number(longitude).toFixed(6)),
      latitude: Number(Number(latitude).toFixed(6)),
      timestamp: new Date(currentTime).toISOString(),
      speed,
      direction,
      address: `位置${i + 1}`,
    });

    currentTime += intervalSeconds * 1000;
    pointsForCurrentVehicle++;

    // 如果超过结束时间，重置到开始时间
    if (currentTime > endTimestamp) {
      currentTime = startTimestamp + Math.random() * timeRange;
    }
  }

  // 按车牌号和时间排序
  data.sort((a, b) => {
    if (a.vehicleNumber !== b.vehicleNumber) {
      return a.vehicleNumber.localeCompare(b.vehicleNumber);
    }
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });

  return data;
}

/**
 * 从Excel文件读取GPS数据
 */
export async function readGPSDataFromExcel(filePath: string): Promise<ExcelParseResult> {
  // 通过IPC调用主进程读取Excel文件
  const result = await window.electronAPI.file.readExcel(filePath);
  return result;
}

/**
 * 导出GPS数据到Excel
 */
export async function exportGPSDataToExcel(
  data: GPSData[],
  filePath: string
): Promise<void> {
  // 通过IPC调用主进程写入Excel文件
  await window.electronAPI.file.writeExcel(filePath, data);
}

/**
 * 验证GPS数据
 */
function validateGPSData(data: Partial<GPSData>): string | null {
  if (!data.vehicleNumber || data.vehicleNumber.trim() === '') {
    return '车牌号不能为空';
  }

  if (typeof data.longitude !== 'number' || isNaN(data.longitude)) {
    return '经度必须是有效数字';
  }

  if (data.longitude < -180 || data.longitude > 180) {
    return '经度必须在-180到180之间';
  }

  if (typeof data.latitude !== 'number' || isNaN(data.latitude)) {
    return '纬度必须是有效数字';
  }

  if (data.latitude < -90 || data.latitude > 90) {
    return '纬度必须在-90到90之间';
  }

  if (!data.timestamp) {
    return '时间戳不能为空';
  }

  const timestamp = new Date(data.timestamp);
  if (isNaN(timestamp.getTime())) {
    return '时间戳格式无效';
  }

  return null;
}
