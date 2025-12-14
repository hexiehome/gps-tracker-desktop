import { GPSData } from './gps';

/**
 * 地图配置
 */
export interface MapConfig {
  apiKey: string;
  provider: 'baidu' | 'ruiming';
  center: [number, number]; // [经度, 纬度]
  zoom: number;
  mapType?: 'normal' | 'satellite' | 'roadmap';
}

/**
 * 地图标记点
 */
export interface MapMarker {
  id: string;
  position: [number, number];
  title?: string;
  content?: string;
  icon?: string;
  data?: GPSData;
}

/**
 * 地图折线
 */
export interface MapPolyline {
  id: string;
  path: Array<[number, number]>;
  color?: string;
  weight?: number;
  opacity?: number;
  data?: GPSData[];
}

/**
 * 地址解析结果
 */
export interface GeocodeResult {
  address: string;
  province?: string;
  city?: string;
  district?: string;
  street?: string;
  formattedAddress: string;
}
