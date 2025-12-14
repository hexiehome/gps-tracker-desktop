import React, { useEffect, useState } from 'react';
import { Card, Form, Input, DatePicker, Button, Space, message } from 'antd';
import { SearchOutlined, ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { useGPSDataStore } from '../../../store/gpsDataStore';
import { DataTable } from '../../../components/Table/DataTable';
import { exportGPSDataToExcel } from '../../../utils/excel';
import type { GPSDataQueryParams } from '../../../types/gps';

const { RangePicker } = DatePicker;

/**
 * 数据查询页面
 */
export const DataQuery: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const { data, total, isLoading, query, queryParams, setQueryParams } = useGPSDataStore();
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    // 初始加载数据
    handleSearch();
  }, []);

  const handleSearch = async (values?: any) => {
    const params: GPSDataQueryParams = {
      ...queryParams,
      page: 1,
      vehicleNumber: values?.vehicleNumber,
      startTime: values?.timeRange?.[0]?.toISOString(),
      endTime: values?.timeRange?.[1]?.toISOString(),
    };

    setQueryParams(params);
    await query(params);
  };

  const handleReset = () => {
    form.resetFields();
    handleSearch();
  };

  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    const params: GPSDataQueryParams = {
      ...queryParams,
      page: pagination.current,
      pageSize: pagination.pageSize,
      sortBy: sorter.field || 'timestamp',
      sortOrder: sorter.order === 'ascend' ? 'asc' : 'desc',
    };

    setQueryParams(params);
    query(params);
  };

  const handleExport = async () => {
    if (data.length === 0) {
      message.warning('没有可导出的数据');
      return;
    }

    setExporting(true);

    try {
      // 选择保存路径
      const filePath = await window.electronAPI.file.saveDialog({
        defaultPath: `GPS查询结果_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`,
        filters: [{ name: 'Excel文件', extensions: ['xlsx'] }],
      });

      if (!filePath) {
        setExporting(false);
        return;
      }

      // 导出数据
      await exportGPSDataToExcel(data, filePath);

      message.success('导出成功');

      // 打开文件
      await window.electronAPI.file.openPath(filePath);
    } catch (error: any) {
      console.error('导出失败:', error);
      message.error(error.message || '导出失败');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      <Card title={t('dataQuery.title')} style={{ marginBottom: 16 }}>
        <Form
          form={form}
          layout="inline"
          onFinish={handleSearch}
          initialValues={{
            vehicleNumber: '',
            timeRange: null,
          }}
        >
          <Form.Item name="vehicleNumber" label={t('dataQuery.vehicleNumber')}>
            <Input
              placeholder="请输入车牌号"
              style={{ width: 200 }}
              allowClear
            />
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
                {t('dataQuery.queryButton')}
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                {t('common.reset')}
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExport}
                loading={exporting}
                disabled={data.length === 0}
              >
                {t('dataQuery.exportButton')}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card>
        <DataTable
          data={data}
          loading={isLoading}
          showActions={false}
          pagination={{
            current: queryParams.page,
            pageSize: queryParams.pageSize,
            total: total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
          onChange={handleTableChange}
        />
      </Card>
    </div>
  );
};
