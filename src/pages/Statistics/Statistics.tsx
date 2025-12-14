import React, { useState, useEffect } from 'react';
import { Card, Form, Select, DatePicker, Button, Row, Col, Statistic, Space, message } from 'antd';
import { SearchOutlined, DownloadOutlined, CarOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useGPSDataStore } from '../../store/gpsDataStore';
import {
  TimeDistributionChart,
  SpeedTrendChart,
  MileageComparisonChart,
} from '../../components/Chart/StatisticsChart';
import { calculateVehicleStatistics } from '../../utils/statistics';
import type { VehicleStatistics } from '../../types/gps';

const { RangePicker } = DatePicker;

/**
 * 统计分析页面
 */
export const Statistics: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data, query, isLoading } = useGPSDataStore();
  const [vehicles, setVehicles] = useState<string[]>([]);
  const [statistics, setStatistics] = useState<VehicleStatistics | null>(null);
  const [allVehicleStats, setAllVehicleStats] = useState<VehicleStatistics[]>([]);

  useEffect(() => {
    // 加载车辆列表
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      // TODO: 从数据库加载车辆列表
      setVehicles([]);
    } catch (error) {
      console.error('加载车辆列表失败:', error);
    }
  };

  const handleSearch = async (values: any) => {
    try {
      const params = {
        vehicleNumber: values.vehicleNumber,
        startTime: values.timeRange?.[0]?.toISOString(),
        endTime: values.timeRange?.[1]?.toISOString(),
        page: 1,
        pageSize: 10000,
      };

      await query(params);

      if (data.length === 0) {
        message.warning('没有找到数据');
        setStatistics(null);
        return;
      }

      // 计算统计信息
      if (values.vehicleNumber) {
        // 单车统计
        const stats = calculateVehicleStatistics(data);
        setStatistics(stats);
        setAllVehicleStats([]);
      } else {
        // 多车对比统计
        const vehicleGroups: Record<string, any[]> = {};
        data.forEach((point) => {
          if (!vehicleGroups[point.vehicleNumber]) {
            vehicleGroups[point.vehicleNumber] = [];
          }
          vehicleGroups[point.vehicleNumber].push(point);
        });

        const stats = Object.entries(vehicleGroups).map(([_, points]) =>
          calculateVehicleStatistics(points)
        );
        setAllVehicleStats(stats);
        setStatistics(stats[0] || null);
      }

      message.success('统计完成');
    } catch (error: any) {
      message.error(error.message || '统计失败');
    }
  };

  const handleExport = async () => {
    if (!statistics) {
      message.warning('没有可导出的统计数据');
      return;
    }

    try {
      // TODO: 导出统计报表
      message.info('导出功能开发中');
    } catch (error: any) {
      message.error('导出失败');
    }
  };

  return (
    <div>
      <Card title={t('statistics.title')} style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          onFinish={handleSearch}
          initialValues={{
            vehicleNumber: undefined,
            timeRange: [dayjs().subtract(7, 'day'), dayjs()],
          }}
        >
          <Form.Item name="vehicleNumber" label="选择车辆">
            <Select
              placeholder="全部车辆"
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

          <Form.Item name="timeRange" label="时间范围">
            <RangePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: 400 }}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SearchOutlined />}
                loading={isLoading}
              >
                统计分析
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExport}
                disabled={!statistics}
              >
                导出报表
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {statistics && (
        <>
          <Card title={t('statistics.vehicleStatistics')} style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title={t('statistics.totalMileage')}
                    value={statistics.totalMileage.toFixed(2)}
                    suffix="km"
                    prefix={<CarOutlined />}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title={t('statistics.totalDuration')}
                    value={statistics.totalDuration.toFixed(2)}
                    suffix="小时"
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title={t('statistics.averageSpeed')}
                    value={statistics.averageSpeed.toFixed(2)}
                    suffix="km/h"
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title={t('statistics.maxSpeed')}
                    value={statistics.maxSpeed.toFixed(2)}
                    suffix="km/h"
                    valueStyle={{ color: '#cf1322' }}
                  />
                </Card>
              </Col>
            </Row>

            <Row gutter={16} style={{ marginTop: 16 }}>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <Statistic
                    title={t('statistics.stayPoints')}
                    value={statistics.stayPoints.length}
                    suffix="个"
                  />
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <div style={{ marginBottom: 8 }}>
                    <strong>开始时间</strong>
                  </div>
                  <div style={{ fontSize: 14 }}>
                    {new Date(statistics.startTime).toLocaleString('zh-CN')}
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <div style={{ marginBottom: 8 }}>
                    <strong>结束时间</strong>
                  </div>
                  <div style={{ fontSize: 14 }}>
                    {new Date(statistics.endTime).toLocaleString('zh-CN')}
                  </div>
                </Card>
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <Card>
                  <div style={{ marginBottom: 8 }}>
                    <strong>车辆编号</strong>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 'bold' }}>
                    {statistics.vehicleNumber}
                  </div>
                </Card>
              </Col>
            </Row>
          </Card>

          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col xs={24} lg={12}>
              <Card title={t('statistics.timeDistribution')}>
                <TimeDistributionChart data={statistics.timeDistribution} height={300} />
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card title="速度趋势">
                <SpeedTrendChart
                  data={data.map((d) => ({
                    timestamp: d.timestamp,
                    speed: d.speed || 0,
                  }))}
                  height={300}
                />
              </Card>
            </Col>
          </Row>

          {allVehicleStats.length > 1 && (
            <Card title="车辆里程对比">
              <MileageComparisonChart
                data={allVehicleStats.map((s) => ({
                  vehicleNumber: s.vehicleNumber,
                  mileage: s.totalMileage,
                }))}
                height={300}
              />
            </Card>
          )}
        </>
      )}

      {!statistics && (
        <Card>
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#999' }}>
            请选择查询条件进行统计分析
          </div>
        </Card>
      )}
    </div>
  );
};
