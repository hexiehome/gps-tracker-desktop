import React, { useState, useEffect } from 'react';
import { Card, Form, Select, DatePicker, Button, Space, message, Slider } from 'antd';
import { SearchOutlined, PlayCircleOutlined, PauseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useGPSDataStore } from '../../store/gpsDataStore';
import { MapView as MapComponent } from '../../components/Map/MapView';
import type { GPSData } from '../../types/gps';

const { RangePicker } = DatePicker;

/**
 * 地图视图页面
 */
export const MapView: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data, query, isLoading } = useGPSDataStore();
  const [mapData, setMapData] = useState<GPSData[]>([]);
  const [vehicles, setVehicles] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [playbackIndex, setPlaybackIndex] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  useEffect(() => {
    // 加载车辆列表
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      // TODO: 从数据库加载车辆列表
      // 这里使用模拟数据
      setVehicles([]);
    } catch (error) {
      console.error('加载车辆列表失败:', error);
    }
  };

  const handleSearch = async (values: any) => {
    try {
      console.log('🔍 Searching for trajectory data...');
      const params = {
        vehicleNumber: values.vehicleNumber,
        startTime: values.timeRange?.[0]?.toISOString(),
        endTime: values.timeRange?.[1]?.toISOString(),
        page: 1,
        pageSize: 10000, // 加载所有数据用于地图显示
        sortBy: 'timestamp',
        sortOrder: 'asc' as const,
      };

      console.log('🔍 Query params:', params);
      await query(params);
      console.log('🔍 Query completed, data count:', data.length);
      
      setPlaybackIndex(0);
      setPlaying(false);
      message.success(`找到 ${data.length} 条轨迹数据`);
    } catch (error: any) {
      console.error('❌ Query failed:', error);
      message.error(error.message || '查询失败');
    }
  };

  // 监听data变化，更新mapData
  useEffect(() => {
    console.log('📍 Data updated, count:', data.length);
    setMapData(data);
  }, [data]);

  const handlePlay = () => {
    if (mapData.length === 0) {
      message.warning('没有可播放的轨迹数据');
      return;
    }

    setPlaying(true);
  };

  const handlePause = () => {
    setPlaying(false);
  };

  const handleStop = () => {
    setPlaying(false);
    setPlaybackIndex(0);
  };

  // 轨迹回放
  useEffect(() => {
    if (!playing || mapData.length === 0) return;

    const interval = setInterval(() => {
      setPlaybackIndex((prev) => {
        if (prev >= mapData.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [playing, mapData, playbackSpeed]);

  // 获取当前播放的数据
  const currentMapData = playing ? mapData.slice(0, playbackIndex + 1) : mapData;

  return (
    <div>
      <Card title={t('mapView.title')} style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          onFinish={handleSearch}
          initialValues={{
            vehicleNumber: undefined,
            timeRange: [dayjs().subtract(1, 'day'), dayjs()],
          }}
        >
          <Form.Item name="vehicleNumber" label={t('mapView.selectVehicle')}>
            <Select
              placeholder="请选择车辆"
              style={{ width: 200 }}
              allowClear
              showSearch
            >
              {vehicles.map((vehicle) => (
                <Select.Option key={vehicle} value={vehicle}>
                  {vehicle}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="timeRange" label={t('mapView.selectTimeRange')}>
            <RangePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: 400 }}
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SearchOutlined />}
              loading={isLoading}
            >
              {t('mapView.showTrajectory')}
            </Button>
          </Form.Item>
        </Form>

        {mapData.length > 0 && (
          <div style={{ marginTop: 16, padding: 16, background: '#f5f5f5', borderRadius: 4 }}>
            <Space size="large">
              <div>
                <strong>轨迹回放控制</strong>
              </div>
              <Space>
                {!playing ? (
                  <Button
                    type="primary"
                    icon={<PlayCircleOutlined />}
                    onClick={handlePlay}
                  >
                    {t('mapView.play')}
                  </Button>
                ) : (
                  <Button icon={<PauseCircleOutlined />} onClick={handlePause}>
                    {t('mapView.pause')}
                  </Button>
                )}
                <Button icon={<ReloadOutlined />} onClick={handleStop}>
                  {t('mapView.stop')}
                </Button>
              </Space>
              <div style={{ width: 200 }}>
                <div style={{ marginBottom: 4 }}>播放速度: {playbackSpeed}x</div>
                <Slider
                  min={0.5}
                  max={5}
                  step={0.5}
                  value={playbackSpeed}
                  onChange={setPlaybackSpeed}
                />
              </div>
              <div>
                进度: {playbackIndex + 1} / {mapData.length}
              </div>
            </Space>
          </div>
        )}
      </Card>

      <Card>
        <MapComponent
          data={currentMapData}
          height={600}
          showTrajectory={true}
          onMarkerClick={(point) => {
            message.info(
              `车辆: ${point.vehicleNumber}\n时间: ${new Date(point.timestamp).toLocaleString()}\n速度: ${point.speed || 0} km/h`
            );
          }}
        />
      </Card>
    </div>
  );
};
