import React, { useState } from 'react';
import {
  Form,
  Input,
  InputNumber,
  DatePicker,
  Button,
  Card,
  message,
  Progress,
  Space,
  Row,
  Col,
} from 'antd';
import { DownloadOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import type { ExcelGenerateConfig } from '../../../types/excel';
import { generateGPSDataExcel } from '../../../utils/excel';
import { useGPSDataStore } from '../../../store/gpsDataStore';

const { RangePicker } = DatePicker;

/**
 * 数据生成页面
 */
export const DataGenerate: React.FC = () => {
  const { t } = useTranslation();
  const { batchInsert } = useGPSDataStore();
  const [form] = Form.useForm();
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedFile, setGeneratedFile] = useState<string | null>(null);

  const handleGenerate = async (values: any) => {
    setGenerating(true);
    setProgress(0);
    setGeneratedFile(null);

    try {
      // 构建配置
      const config: ExcelGenerateConfig = {
        count: values.count,
        vehiclePrefix: values.vehiclePrefix,
        startLongitude: values.longitudeRange[0],
        endLongitude: values.longitudeRange[1],
        startLatitude: values.latitudeRange[0],
        endLatitude: values.latitudeRange[1],
        startTime: values.timeRange[0].toISOString(),
        endTime: values.timeRange[1].toISOString(),
        intervalSeconds: values.intervalSeconds,
      };

      // 模拟进度
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // 选择保存路径
      const filePath = await window.electronAPI.file.saveDialog({
        defaultPath: `GPS数据_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`,
        filters: [{ name: 'Excel文件', extensions: ['xlsx'] }],
      });

      if (!filePath) {
        clearInterval(progressInterval);
        setGenerating(false);
        setProgress(0);
        return;
      }

      // 生成Excel文件
      await generateGPSDataExcel(config, filePath);

      clearInterval(progressInterval);
      setProgress(100);
      setGeneratedFile(filePath);
      message.success(t('dataGenerate.generateSuccess'));
    } catch (error: any) {
      console.error('生成失败:', error);
      message.error(error.message || t('dataGenerate.generateFailed'));
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateAndImport = async () => {
    const values = await form.validateFields();
    setGenerating(true);
    setProgress(0);

    try {
      console.log('🎯 Generate and Import - Start');
      
      // 构建配置
      const config: ExcelGenerateConfig = {
        count: values.count,
        vehiclePrefix: values.vehiclePrefix,
        startLongitude: values.longitudeRange[0],
        endLongitude: values.longitudeRange[1],
        startLatitude: values.latitudeRange[0],
        endLatitude: values.latitudeRange[1],
        startTime: values.timeRange[0].toISOString(),
        endTime: values.timeRange[1].toISOString(),
        intervalSeconds: values.intervalSeconds,
      };

      console.log('🎯 Config:', config);

      // 模拟进度
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // 直接生成数据（不保存到文件）
      const { generateGPSData } = await import('../../../utils/excel');
      const data = generateGPSData(config);
      
      console.log('🎯 Generated data count:', data.length);
      console.log('🎯 First record:', data[0]);

      // 直接导入到数据库
      console.log('🎯 Calling batchInsert...');
      const count = await batchInsert(data);
      console.log('🎯 Import completed, count:', count);

      clearInterval(progressInterval);
      setProgress(100);

      message.success(`成功生成并导入 ${count} 条数据`);
      
      // 重置进度
      setTimeout(() => {
        setProgress(0);
      }, 2000);
    } catch (error: any) {
      console.error('❌ 生成并导入失败:', error);
      message.error(error.message || '生成并导入失败');
    } finally {
      setGenerating(false);
    }
  };

  const handleOpenFile = async () => {
    if (generatedFile) {
      try {
        await window.electronAPI.file.openPath(generatedFile);
      } catch (error: any) {
        message.error('打开文件失败');
      }
    }
  };

  return (
    <div>
      <Card title={t('dataGenerate.title')}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleGenerate}
          initialValues={{
            count: 1000,
            vehiclePrefix: '京A',
            longitudeRange: [116.2, 116.6],
            latitudeRange: [39.8, 40.0],
            timeRange: [dayjs().subtract(7, 'day'), dayjs()],
            intervalSeconds: 60,
          }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label={t('dataGenerate.count')}
                name="count"
                rules={[
                  { required: true, message: '请输入生成数量' },
                  { type: 'number', min: 1, max: 100000, message: '数量范围: 1-100000' },
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="请输入生成数量"
                  min={1}
                  max={100000}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label={t('dataGenerate.vehiclePrefix')}
                name="vehiclePrefix"
                rules={[{ required: true, message: '请输入车牌前缀' }]}
              >
                <Input placeholder="例如: 京A, 沪B" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label={t('dataGenerate.longitudeRange')}
                name="longitudeRange"
                rules={[{ required: true, message: '请输入经度范围' }]}
              >
                <Space.Compact style={{ width: '100%' }}>
                  <InputNumber
                    style={{ width: '50%' }}
                    placeholder="起始经度"
                    min={-180}
                    max={180}
                    step={0.1}
                  />
                  <InputNumber
                    style={{ width: '50%' }}
                    placeholder="结束经度"
                    min={-180}
                    max={180}
                    step={0.1}
                  />
                </Space.Compact>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label={t('dataGenerate.latitudeRange')}
                name="latitudeRange"
                rules={[{ required: true, message: '请输入纬度范围' }]}
              >
                <Space.Compact style={{ width: '100%' }}>
                  <InputNumber
                    style={{ width: '50%' }}
                    placeholder="起始纬度"
                    min={-90}
                    max={90}
                    step={0.1}
                  />
                  <InputNumber
                    style={{ width: '50%' }}
                    placeholder="结束纬度"
                    min={-90}
                    max={90}
                    step={0.1}
                  />
                </Space.Compact>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                label={t('dataGenerate.timeRange')}
                name="timeRange"
                rules={[{ required: true, message: '请选择时间范围' }]}
              >
                <RangePicker
                  showTime
                  style={{ width: '100%' }}
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label={t('dataGenerate.intervalSeconds')}
                name="intervalSeconds"
                rules={[
                  { required: true, message: '请输入时间间隔' },
                  { type: 'number', min: 1, max: 3600, message: '间隔范围: 1-3600秒' },
                ]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  placeholder="数据点之间的时间间隔（秒）"
                  min={1}
                  max={3600}
                />
              </Form.Item>
            </Col>
          </Row>

          {generating && (
            <div style={{ marginBottom: 24 }}>
              <Progress percent={progress} status="active" />
              <div style={{ textAlign: 'center', marginTop: 8, color: '#666' }}>
                {t('dataGenerate.generating')}
              </div>
            </div>
          )}

          {generatedFile && !generating && (
            <div
              style={{
                marginBottom: 24,
                padding: 16,
                background: '#f6ffed',
                border: '1px solid #b7eb8f',
                borderRadius: 4,
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <strong>生成成功！</strong>
              </div>
              <div style={{ color: '#666', fontSize: 12, marginBottom: 12 }}>
                文件路径: {generatedFile}
              </div>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={handleOpenFile}
                size="small"
              >
                打开文件
              </Button>
            </div>
          )}

          <Form.Item>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Button
                type="primary"
                onClick={handleGenerateAndImport}
                loading={generating}
                icon={<ThunderboltOutlined />}
                size="large"
                block
              >
                生成并直接导入数据库
              </Button>
              <Button
                htmlType="submit"
                loading={generating}
                icon={<DownloadOutlined />}
                size="large"
                block
              >
                {t('dataGenerate.generateButton')}（导出Excel）
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card title="使用说明" style={{ marginTop: 16 }}>
        <ul style={{ paddingLeft: 20, color: '#666' }}>
          <li>生成数量：要生成的GPS数据点总数</li>
          <li>车牌前缀：生成的车牌号前缀，系统会自动添加数字后缀</li>
          <li>经纬度范围：GPS坐标的范围，北京市区大约在 116.2-116.6, 39.8-40.0</li>
          <li>时间范围：GPS数据的时间跨度</li>
          <li>时间间隔：相邻数据点之间的时间间隔（秒）</li>
        </ul>
      </Card>
    </div>
  );
};
