import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Button, Space } from 'antd';
import {
  DatabaseOutlined,
  CarOutlined,
  ClockCircleOutlined,
  FileAddOutlined,
  ImportOutlined,
  SearchOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store/userStore';
import { useGPSDataStore } from '../../store/gpsDataStore';
import { message } from 'antd';

/**
 * 仪表盘页面
 */
export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useUserStore();
  const { batchInsert, query, data, total } = useGPSDataStore();
  const [stats, setStats] = useState({
    totalData: 0,
    totalVehicles: 0,
    todayData: 0,
  });

  const testDirectImport = async () => {
    console.log('🧪 TEST: Starting direct import test...');
    try {
      // 创建测试数据
      const testData = [
        {
          vehicleNumber: '测试001',
          longitude: 116.404,
          latitude: 39.915,
          timestamp: new Date().toISOString(),
          speed: 60,
          direction: 90,
          address: '测试地址1',
        },
        {
          vehicleNumber: '测试002',
          longitude: 116.405,
          latitude: 39.916,
          timestamp: new Date().toISOString(),
          speed: 70,
          direction: 180,
          address: '测试地址2',
        },
      ];

      console.log('🧪 TEST: Test data created:', testData);
      console.log('🧪 TEST: Calling batchInsert...');
      
      const count = await batchInsert(testData);
      
      console.log('🧪 TEST: Import completed, count:', count);
      message.success(`测试导入成功！导入了 ${count} 条数据`);
      
      // 重新查询
      console.log('🧪 TEST: Querying data...');
      await query({ page: 1, pageSize: 50, sortBy: 'timestamp', sortOrder: 'desc' });
      console.log('🧪 TEST: Query completed. Total:', total, 'Data count:', data.length);
      
    } catch (error: any) {
      console.error('🧪 TEST: Import failed:', error);
      message.error('测试导入失败: ' + error.message);
    }
  };

  useEffect(() => {
    // 加载统计数据
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      // TODO: 从数据库加载实际统计数据
      // 这里使用模拟数据
      setStats({
        totalData: 0,
        totalVehicles: 0,
        todayData: 0,
      });
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  };

  const quickActions = [
    {
      title: t('menu.dataGenerate'),
      icon: <FileAddOutlined style={{ fontSize: 24 }} />,
      path: '/data/generate',
      color: '#1890ff',
    },
    {
      title: t('menu.dataImport'),
      icon: <ImportOutlined style={{ fontSize: 24 }} />,
      path: '/data/import',
      color: '#52c41a',
    },
    {
      title: t('menu.dataQuery'),
      icon: <SearchOutlined style={{ fontSize: 24 }} />,
      path: '/data/query',
      color: '#faad14',
    },
    {
      title: t('menu.mapView'),
      icon: <EnvironmentOutlined style={{ fontSize: 24 }} />,
      path: '/map',
      color: '#f5222d',
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>
          {t('dashboard.welcome')}
        </h1>
        <p style={{ color: '#666' }}>
          欢迎回来，{user?.realName || user?.username}！
        </p>
        <Button 
          type="primary" 
          danger 
          onClick={testDirectImport}
          style={{ marginTop: 16 }}
        >
          🧪 测试直接导入（调试用）
        </Button>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title={t('dashboard.totalData')}
              value={stats.totalData}
              prefix={<DatabaseOutlined />}
              suffix="条"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title={t('dashboard.totalVehicles')}
              value={stats.totalVehicles}
              prefix={<CarOutlined />}
              suffix="辆"
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={8}>
          <Card>
            <Statistic
              title={t('dashboard.todayData')}
              value={stats.todayData}
              prefix={<ClockCircleOutlined />}
              suffix="条"
            />
          </Card>
        </Col>
      </Row>

      {/* 快速操作 */}
      <Card title={t('dashboard.quickActions')}>
        <Row gutter={[16, 16]}>
          {quickActions.map((action) => (
            <Col xs={24} sm={12} lg={6} key={action.path}>
              <Card
                hoverable
                onClick={() => navigate(action.path)}
                style={{
                  textAlign: 'center',
                  borderColor: action.color,
                }}
              >
                <div style={{ color: action.color, marginBottom: 12 }}>
                  {action.icon}
                </div>
                <div style={{ fontSize: 16, fontWeight: 500 }}>
                  {action.title}
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {/* 最近活动 */}
      <Card
        title="最近活动"
        style={{ marginTop: 24 }}
        extra={
          <Button type="link" onClick={() => navigate('/data/query')}>
            查看全部
          </Button>
        }
      >
        <div style={{ textAlign: 'center', padding: '40px 0', color: '#999' }}>
          暂无数据
        </div>
      </Card>
    </div>
  );
};
