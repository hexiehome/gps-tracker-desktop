import type { GPSData } from '../types/gps';
import type { User } from '../types/user';

/**
 * GPS数据验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * 验证GPS数据
 */
export function validateGPSData(data: Partial<GPSData>): ValidationResult {
  const errors: string[] = [];

  // 验证车牌号
  if (!data.vehicleNumber || data.vehicleNumber.trim() === '') {
    errors.push('车牌号不能为空');
  } else if (data.vehicleNumber.length > 20) {
    errors.push('车牌号长度不能超过20个字符');
  }

  // 验证经度
  if (data.longitude === undefined || data.longitude === null) {
    errors.push('经度不能为空');
  } else if (typeof data.longitude !== 'number' || isNaN(data.longitude)) {
    errors.push('经度必须是有效数字');
  } else if (data.longitude < -180 || data.longitude > 180) {
    errors.push('经度必须在-180到180之间');
  }

  // 验证纬度
  if (data.latitude === undefined || data.latitude === null) {
    errors.push('纬度不能为空');
  } else if (typeof data.latitude !== 'number' || isNaN(data.latitude)) {
    errors.push('纬度必须是有效数字');
  } else if (data.latitude < -90 || data.latitude > 90) {
    errors.push('纬度必须在-90到90之间');
  }

  // 验证时间戳
  if (!data.timestamp) {
    errors.push('时间戳不能为空');
  } else {
    const timestamp = new Date(data.timestamp);
    if (isNaN(timestamp.getTime())) {
      errors.push('时间戳格式无效');
    }
  }

  // 验证速度（可选）
  if (data.speed !== undefined && data.speed !== null) {
    if (typeof data.speed !== 'number' || isNaN(data.speed)) {
      errors.push('速度必须是有效数字');
    } else if (data.speed < 0) {
      errors.push('速度不能为负数');
    } else if (data.speed > 500) {
      errors.push('速度值异常（超过500km/h）');
    }
  }

  // 验证方向（可选）
  if (data.direction !== undefined && data.direction !== null) {
    if (typeof data.direction !== 'number' || isNaN(data.direction)) {
      errors.push('方向必须是有效数字');
    } else if (data.direction < 0 || data.direction > 360) {
      errors.push('方向必须在0到360之间');
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 批量验证GPS数据
 */
export function validateGPSDataBatch(
  dataList: Partial<GPSData>[]
): Array<{ index: number; result: ValidationResult }> {
  return dataList.map((data, index) => ({
    index,
    result: validateGPSData(data),
  }));
}

/**
 * 验证用户数据
 */
export function validateUser(user: Partial<User>): ValidationResult {
  const errors: string[] = [];

  // 验证用户名
  if (!user.username || user.username.trim() === '') {
    errors.push('用户名不能为空');
  } else if (user.username.length < 3) {
    errors.push('用户名长度不能少于3个字符');
  } else if (user.username.length > 50) {
    errors.push('用户名长度不能超过50个字符');
  } else if (!/^[a-zA-Z0-9_]+$/.test(user.username)) {
    errors.push('用户名只能包含字母、数字和下划线');
  }

  // 验证密码（仅在创建或修改密码时）
  if (user.password !== undefined) {
    if (!user.password || user.password.trim() === '') {
      errors.push('密码不能为空');
    } else if (user.password.length < 6) {
      errors.push('密码长度不能少于6个字符');
    } else if (user.password.length > 100) {
      errors.push('密码长度不能超过100个字符');
    }
  }

  // 验证真实姓名
  if (!user.realName || user.realName.trim() === '') {
    errors.push('真实姓名不能为空');
  } else if (user.realName.length > 50) {
    errors.push('真实姓名长度不能超过50个字符');
  }

  // 验证角色
  if (user.role && !['admin', 'user'].includes(user.role)) {
    errors.push('角色必须是admin或user');
  }

  // 验证状态
  if (user.status && !['active', 'inactive'].includes(user.status)) {
    errors.push('状态必须是active或inactive');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 验证经纬度范围
 */
export function validateCoordinateRange(
  startLng: number,
  endLng: number,
  startLat: number,
  endLat: number
): ValidationResult {
  const errors: string[] = [];

  if (startLng >= endLng) {
    errors.push('起始经度必须小于结束经度');
  }

  if (startLat >= endLat) {
    errors.push('起始纬度必须小于结束纬度');
  }

  if (startLng < -180 || startLng > 180) {
    errors.push('起始经度必须在-180到180之间');
  }

  if (endLng < -180 || endLng > 180) {
    errors.push('结束经度必须在-180到180之间');
  }

  if (startLat < -90 || startLat > 90) {
    errors.push('起始纬度必须在-90到90之间');
  }

  if (endLat < -90 || endLat > 90) {
    errors.push('结束纬度必须在-90到90之间');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 验证时间范围
 */
export function validateTimeRange(startTime: string, endTime: string): ValidationResult {
  const errors: string[] = [];

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime())) {
    errors.push('起始时间格式无效');
  }

  if (isNaN(end.getTime())) {
    errors.push('结束时间格式无效');
  }

  if (start.getTime() >= end.getTime()) {
    errors.push('起始时间必须早于结束时间');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 验证文件路径
 */
export function validateFilePath(filePath: string, allowedExtensions: string[]): ValidationResult {
  const errors: string[] = [];

  if (!filePath || filePath.trim() === '') {
    errors.push('文件路径不能为空');
  } else {
    const extension = filePath.split('.').pop()?.toLowerCase();
    if (!extension || !allowedExtensions.includes(extension)) {
      errors.push(`文件扩展名必须是: ${allowedExtensions.join(', ')}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
