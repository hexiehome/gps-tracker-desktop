import React, { useState, useEffect } from 'react';
import {
  Card,
  Form,
  Select,
  DatePicker,
  Button,
  Checkbox,
  Space,
  message,
  Progress,
  InputNumber,
} from 'antd';
import { FilePdfOutlined, DownloadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useGPSDataStore } from '../../store/gpsDataStore';
import { calculateVehicleStatistics } from '../../utils/statistics';
import { exportPDFReport, generatePDFFileName } from '../../utils/pdf';
import type { PDFTemplate, PDFExportParams } from '../../types/pdf';

const { RangePicker } = DatePicker;

/**
 * 报表导出页面
 */
export const ReportExport: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data, query, isLoading } = useGPSDataStore();
  const [vehicles, setVehicles] = useState<string[]>([]);
  const [templates, setTemplates] = useState<PDFTemplate[]>([]);
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    loadVehicles();
    loadTemplates();
  }, []);

  const loadVehicles = async () => {
    try {
      // TODO: 从数据库加载车辆列表
      setVehicles([]);
    } catch (error) {
      console.error('加载车辆列表失败:', error);
    }
  };

  const loadTemplates = async () => {
    try {
      // TODO: 从数据库加载PDF模板
      // 使用默认模板
      const defaultTemplate: PDFTemplate = {
        id: 1,
        name: '默认模板',
        title: 'GPS轨迹数据报表',
        includeStatistics: true,
        includeDataTable: true,
        includeMap: false,
        includeCharts: true,
        maxDataRows: 100,
        isDefault: true,
      };
      setTemplates([defaultTemplate]);
    } catch (error) {
      console.error('加载模板失败:', error);
    }
  };

  const handleExport = async (values: any) => {
    setExporting(true);
    setProgress(0);

    try {
      // 查询数据
      const params = {
        vehicleNumber: values.vehicleNumber,
        startTime: values.timeRange?.[0]?.toISOString(),
        endTime: values.timeRange?.[1]?.toISOString(),
        page: 1,
        pageSize: 10000,
      };

      setProgress(20);
      await query(params);

      if (data.length === 0) {
        message.warning('没有找到数据');
        setExporting(false);
        return;
      }

      setProgress(40);

      // 计算统计信息
      const statistics = calculateVehicleStatistics(data);

      setProgress(60);

      // 获取模板
      const template = templates.find((t) => t.id === values.templateId) || templates[0];

      // 选择保存路径
      const fileName = generatePDFFileName(values.vehicleNumber);
      const filePath = await window.electronAPI.file.saveDialog({
        defaultPath: fileName,
        filters: [{ name: 'PDF文件', extensions: ['pdf'] }],
      });

      if (!filePath) {
        setExporting(false);
        setProgress(0);
        return;
      }

      setProgress(80);

      // 导出PDF
      const exportParams: PDFExportParams = {
        template: {
          ...template,
          includeStatistics: values.includeStatistics,
          includeDataTable: values.includeDataTable,
          includeMap: values.includeMap,
          includeCharts: values.includeCharts,
          maxDataRows: values.maxDataRows,
        },
        data: data.slice(0, values.maxDataRows || 100),
        statistics,
        filePath,
      };

      await exportPDFReport(exportParams);

      setProgress(100);
      message.success(t('reportExport.exportSuccess'));

      // 打开文件
      await window.electronAPI.file.openPath(filePath);

      setTimeout(() => {
        setProgress(0);
      }, 2000);
    } catch (error: any) {
      console.error('导出失败:', error);
      message.error(error.message || t('reportExport.exportFailed'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <Card title={t('reportExport.title')}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleExport}
          initialValues={{
            templateId: templates[0]?.id,
            vehicleNumber: undefined,
            timeRange: [dayjs().subtract(7, 'day'), dayjs()],
            includeStatistics: true,
            includeDataTable: true,
            includeMap: false,
            includeCharts: true,
            maxDataRows: 100,
          }}
        >
          <Form.Item
            label={t('reportExport.selectTemplate')}
            name="templateId"
            rules={[{ required: true, message: '请选择模板' }]}
          >
            <Select placeholder="请选择模板">
              {templates.map((template) => (
                <Select.Option key={template.id} value={template.id}>
                  {template.name}
                  {template.isDefault && ' (默认)'}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label={t('reportExport.selectVehicle')}
            name="vehicleNumber"
            rules={[{ required: true, message: '请选择车辆' }]}
          >
            <Select
              placeholder="请选择车辆"
              showSearch
              allowClear
            >
              {vehicles.map((vehicle) => (
                <Select.Option key={vehicle} value={vehicle}>
                  {vehicle}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label={t('reportExport.selectTimeRange')}
            name="timeRange"
            rules={[{ required: true, message: '请选择时间范围' }]}
          >
            <RangePicker
              showTime
              format="YYYY-MM-DD HH:mm"
              style={{ width: '100%' }}
            />
          </Form.Item>

          <Form.Item label="报表内容">
            <Space direction="vertical">
              <Form.Item name="includeStatistics" valuePropName="checked" noStyle>
                <Checkbox>{t('reportExport.includeStatistics')}</Checkbox>
              </Form.Item>
              <Form.Item name="includeDataTable" valuePropName="checked" noStyle>
                <Checkbox>{t('reportExport.includeDataTable')}</Checkbox>
              </Form.Item>
              <Form.Item name="includeMap" valuePropName="checked" noStyle>
                <Checkbox>{t('reportExport.includeMap')}</Checkbox>
              </Form.Item>
              <Form.Item name="includeCharts" valuePropName="checked" noStyle>
                <Checkbox>{t('reportExport.includeCharts')}</Checkbox>
              </Form.Item>
            </Space>
          </Form.Item>

          <Form.Item
            label="数据表格最大行数"
            name="maxDataRows"
            rules={[
              { required: true, message: '请输入最大行数' },
              { type: 'number', min: 1, max: 1000, message: '范围: 1-1000' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="限制PDF中显示的数据行数"
              min={1}
              max={1000}
            />
          </Form.Item>

          {exporting && (
            <div style={{ marginBottom: 24 }}>
              <Progress percent={progress} status="active" />
              <div style={{ textAlign: 'center', marginTop: 8, color: '#666' }}>
                {t('reportExport.exporting')}
              </div>
            </div>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={exporting || isLoading}
              icon={<FilePdfOutlined />}
              size="large"
              block
            >
              {t('reportExport.exportButton')}
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title="使用说明" style={{ marginTop: 16 }}>
        <ul style={{ paddingLeft: 20, color: '#666' }}>
          <li>选择要导出的车辆和时间范围</li>
          <li>选择报表模板，可自定义包含的内容</li>
          <li>统计信息：包含里程、时长、速度等统计数据</li>
          <li>数据表格：显示GPS轨迹明细数据</li>
          <li>地图：显示轨迹地图截图（需要先在地图页面查看）</li>
          <li>图表：包含时段分布、速度趋势等图表</li>
          <li>导出完成后会自动打开PDF文件</li>
        </ul>
      </Card>
    </div>
  );
};
