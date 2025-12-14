import React, { useEffect, useRef, useState } from 'react';
import { Spin, message } from 'antd';
import { useAppStore } from '../../store/appStore';
import type { GPSData } from '../../types/gps';

interface MapViewProps {
  data: GPSData[];
  height?: number | string;
  showTrajectory?: boolean;
  vehicleColors?: Record<string, string>;
  onMarkerClick?: (data: GPSData) => void;
}

// 高德地图类型声明
declare global {
  interface Window {
    AMap: any;
  }
}

/**
 * 地图视图组件 - 集成高德地图
 */
export const MapView: React.FC<MapViewProps> = ({
  data,
  height = 600,
  showTrajectory = true,
  vehicleColors = {},
  onMarkerClick,
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const overlaysRef = useRef<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { mapConfig } = useAppStore();

  // 默认颜色列表
  const defaultColors = [
    '#FF5733',
    '#33FF57',
    '#3357FF',
    '#FF33F5',
    '#F5FF33',
    '#33FFF5',
    '#FF8C33',
    '#8C33FF',
  ];

  // 获取车辆颜色
  const getVehicleColor = (vehicleNumber: string, index: number): string => {
    return vehicleColors[vehicleNumber] || defaultColors[index % defaultColors.length];
  };

  // 初始化地图
  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = () => {
      try {
        const AMap = window.AMap;
        if (!AMap) {
          message.error('高德地图API未加载');
          setLoading(false);
          return;
        }

        console.log('🗺️ Initializing AMap...');

        // 创建地图实例
        const map = new AMap.Map(mapRef.current, {
          center: [mapConfig.center.longitude, mapConfig.center.latitude],
          zoom: mapConfig.zoom,
          resizeEnable: true,
        });

        console.log('🗺️ Map instance created');

        mapInstanceRef.current = map;
        setLoading(false);
        message.success('地图加载成功');
      } catch (error) {
        console.error('❌ 地图初始化失败:', error);
        message.error('地图初始化失败: ' + (error as Error).message);
        setLoading(false);
      }
    };

    // 检查高德地图API是否已加载
    if (window.AMap) {
      console.log('🗺️ AMap already loaded');
      initMap();
    } else {
      console.log('🗺️ Loading AMap script...');
      
      // 动态加载高德地图API
      const script = document.createElement('script');
      script.src = `https://webapi.amap.com/maps?v=1.4.15&key=${mapConfig.apiKey}`;
      script.async = true;
      script.onload = () => {
        console.log('🗺️ AMap script loaded successfully');
        initMap();
      };
      script.onerror = (error) => {
        console.error('❌ Failed to load AMap script:', error);
        message.error('地图脚本加载失败');
        setLoading(false);
      };
      document.head.appendChild(script);
    }

    return () => {
      // 清理地图实例
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
    };
  }, [mapConfig]);

  // 更新地图数据
  useEffect(() => {
    if (!mapInstanceRef.current || !window.AMap) {
      console.log('🗺️ Skip update: map not ready');
      return;
    }

    if (!data || data.length === 0) {
      console.log('🗺️ No data to display');
      return;
    }

    const AMap = window.AMap;
    const map = mapInstanceRef.current;

    console.log('🗺️ Updating map with', data.length, 'points');

    try {
      // 清除旧的覆盖物
      if (overlaysRef.current.length > 0) {
        console.log('🗺️ Clearing', overlaysRef.current.length, 'overlays');
        overlaysRef.current.forEach(overlay => {
          try {
            map.remove(overlay);
          } catch (e) {
            console.warn('Failed to remove overlay:', e);
          }
        });
        overlaysRef.current = [];
      }

      // 按车辆分组
      const vehicleGroups: Record<string, GPSData[]> = {};
      data.forEach((point) => {
        if (!vehicleGroups[point.vehicleNumber]) {
          vehicleGroups[point.vehicleNumber] = [];
        }
        vehicleGroups[point.vehicleNumber].push(point);
      });

      console.log('🗺️ Vehicle groups:', Object.keys(vehicleGroups).length);

      // 为每辆车创建标记和轨迹
      Object.entries(vehicleGroups).forEach(([vehicleNumber, points], index) => {
        const color = getVehicleColor(vehicleNumber, index);

        // 按时间排序
        const sortedPoints = [...points].sort(
          (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );

        console.log(`🗺️ Processing ${vehicleNumber}: ${sortedPoints.length} points`);

        // 创建轨迹线
        if (showTrajectory && sortedPoints.length > 1) {
          try {
            const path = sortedPoints.map(point => [point.longitude, point.latitude]);
            
            const polyline = new AMap.Polyline({
              path: path,
              strokeColor: color,
              strokeWeight: 3,
              strokeOpacity: 0.7,
            });
            
            map.add(polyline);
            overlaysRef.current.push(polyline);
            console.log(`✅ Created polyline for ${vehicleNumber}`);
          } catch (error) {
            console.error(`❌ Error creating polyline for ${vehicleNumber}:`, error);
          }
        }

        // 创建起点标记
        if (sortedPoints.length > 0) {
          try {
            const startPoint = sortedPoints[0];
            const startMarker = new AMap.Marker({
              position: [startPoint.longitude, startPoint.latitude],
              title: `${vehicleNumber} - 起点`,
            });
            
            if (onMarkerClick) {
              startMarker.on('click', () => onMarkerClick(startPoint));
            }
            
            map.add(startMarker);
            overlaysRef.current.push(startMarker);
            console.log(`✅ Created start marker for ${vehicleNumber}`);
          } catch (error) {
            console.error(`❌ Error creating start marker for ${vehicleNumber}:`, error);
          }
        }

        // 创建终点标记
        if (sortedPoints.length > 1) {
          try {
            const endPoint = sortedPoints[sortedPoints.length - 1];
            const endMarker = new AMap.Marker({
              position: [endPoint.longitude, endPoint.latitude],
              title: `${vehicleNumber} - 终点`,
            });
            
            if (onMarkerClick) {
              endMarker.on('click', () => onMarkerClick(endPoint));
            }
            
            map.add(endMarker);
            overlaysRef.current.push(endMarker);
            console.log(`✅ Created end marker for ${vehicleNumber}`);
          } catch (error) {
            console.error(`❌ Error creating end marker for ${vehicleNumber}:`, error);
          }
        }
      });

      console.log('🗺️ Total overlays created:', overlaysRef.current.length);

      // 自动调整视野
      if (data.length > 0) {
        try {
          const bounds = data.map(point => [point.longitude, point.latitude]);
          map.setFitView();
          console.log('✅ Map view adjusted');
        } catch (error) {
          console.error('❌ Error adjusting map view:', error);
        }
      }

    } catch (error) {
      console.error('❌ Error updating map:', error);
      message.error('地图更新失败');
    }
  }, [data, showTrajectory, vehicleColors, onMarkerClick]);

  return (
    <div style={{ position: 'relative', width: '100%', height }}>
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.8)',
            zIndex: 1000,
          }}
        >
          <Spin size="large" tip="地图加载中..." />
        </div>
      )}
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
};
