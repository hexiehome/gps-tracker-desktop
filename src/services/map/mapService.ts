import type { GeocodeResult } from '../../types/map';

/**
 * 地图服务类 - 百度地图API集成
 */
export class MapService {
  private apiKey: string;
  private baseUrl = 'https://api.map.baidu.com';
  private maxRetries = 3;
  private retryDelay = 1000;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * 地理编码 - 将地址转换为经纬度
   */
  async geocode(address: string, city?: string): Promise<GeocodeResult> {
    const params = new URLSearchParams({
      address,
      output: 'json',
      ak: this.apiKey,
    });

    if (city) {
      params.append('city', city);
    }

    const url = `${this.baseUrl}/geocoding/v3/?${params.toString()}`;

    return this.fetchWithRetry(url, async (response) => {
      const data = await response.json();

      if (data.status !== 0) {
        throw new Error(`地理编码失败: ${data.message || '未知错误'}`);
      }

      return {
        longitude: data.result.location.lng,
        latitude: data.result.location.lat,
        address: data.result.formatted_address || address,
        confidence: data.result.confidence,
        level: data.result.level,
      };
    });
  }

  /**
   * 逆地理编码 - 将经纬度转换为地址
   */
  async reverseGeocode(longitude: number, latitude: number): Promise<GeocodeResult> {
    const params = new URLSearchParams({
      location: `${latitude},${longitude}`,
      output: 'json',
      ak: this.apiKey,
    });

    const url = `${this.baseUrl}/reverse_geocoding/v3/?${params.toString()}`;

    return this.fetchWithRetry(url, async (response) => {
      const data = await response.json();

      if (data.status !== 0) {
        throw new Error(`逆地理编码失败: ${data.message || '未知错误'}`);
      }

      return {
        longitude,
        latitude,
        address: data.result.formatted_address,
        confidence: data.result.confidence,
        level: data.result.level,
      };
    });
  }

  /**
   * 批量逆地理编码
   */
  async batchReverseGeocode(
    coordinates: Array<{ longitude: number; latitude: number }>
  ): Promise<GeocodeResult[]> {
    const results: GeocodeResult[] = [];

    // 百度地图API限制每次请求数量，这里分批处理
    const batchSize = 10;
    for (let i = 0; i < coordinates.length; i += batchSize) {
      const batch = coordinates.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map((coord) => this.reverseGeocode(coord.longitude, coord.latitude))
      );
      results.push(...batchResults);

      // 避免请求过快
      if (i + batchSize < coordinates.length) {
        await this.delay(200);
      }
    }

    return results;
  }

  /**
   * 带重试的fetch请求
   */
  private async fetchWithRetry<T>(
    url: string,
    handler: (response: Response) => Promise<T>,
    retries = this.maxRetries
  ): Promise<T> {
    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP错误: ${response.status}`);
      }

      return await handler(response);
    } catch (error: any) {
      if (retries > 0) {
        console.warn(`请求失败，${this.retryDelay}ms后重试... (剩余重试次数: ${retries})`);
        await this.delay(this.retryDelay);
        return this.fetchWithRetry(url, handler, retries - 1);
      }

      throw error;
    }
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * 更新API密钥
   */
  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
  }

  /**
   * 设置重试参数
   */
  setRetryConfig(maxRetries: number, retryDelay: number): void {
    this.maxRetries = maxRetries;
    this.retryDelay = retryDelay;
  }
}

// 创建单例实例
let mapServiceInstance: MapService | null = null;

/**
 * 获取地图服务实例
 */
export function getMapService(apiKey?: string): MapService {
  if (!mapServiceInstance) {
    if (!apiKey) {
      throw new Error('首次调用必须提供API密钥');
    }
    mapServiceInstance = new MapService(apiKey);
  } else if (apiKey) {
    mapServiceInstance.setApiKey(apiKey);
  }

  return mapServiceInstance;
}

/**
 * 重置地图服务实例
 */
export function resetMapService(): void {
  mapServiceInstance = null;
}
