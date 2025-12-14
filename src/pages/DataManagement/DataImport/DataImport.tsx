import React, { useState } from 'react';
import {
  Card,
  Upload,
  Button,
  Table,
  message,
  Progress,
  Space,
  Alert,
  Statistic,
  Row,
  Col,
} from 'antd';
import { InboxOutlined, UploadOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useGPSDataStore } from '../../../store/gpsDataStore';
import { readGPSDataFromExcel } from '../../../utils/excel';
import type { GPSData } from '../../../types/gps';
import type { UploadFile } from 'antd/es/upload/interface';

const { Dragger } = Upload;

/**
 * 数据导入页面
 */
export const DataImport: React.FC = () => {
  const { t } = useTranslation();
  const { batchInsert } = useGPSDataStore();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewData, setPreviewData] = useState<GPSData[]>([]);
  const [allData, setAllData] = useState<GPSData[]>([]); // 保存所有数据用于导入
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importResult, setImportResult] = useState<{
    success: number;
    error: number;
    errors: Array<{ row: number; message: string }>;
  } | null>(null);

  const handleFileSelect = async () => {
    try {
      // 使用文件对话框选择文件
      const filePaths = await window.electronAPI.file.openDialog({
        filters: [
          { name: 'Excel文件', extensions: ['xlsx', 'xls'] },
        ],
        properties: ['openFile'],
      });

      if (!filePaths || filePaths.length === 0) {
        return;
      }

      const filePath = filePaths[0];
      
      message.loading('正在解析文件...', 0);

      // 读取Excel文件
      const result = await readGPSDataFromExcel(filePath);

      console.log('📊 Excel parse result:', result);
      console.log('📊 Data count:', result.data?.length || 0);

      message.destroy();

      if (result.errorCount > 0) {
        message.warning(`文件解析完成，发现 ${result.errorCount} 条错误数据`);
      } else {
        message.success('文件解析成功');
      }

      // 保存所有数据用于导入
      const dataToImport = result.data || [];
      setAllData(dataToImport);
      // 显示预览数据（最多显示100条）
      setPreviewData(dataToImport.slice(0, 100));
      setImportResult({
        success: result.successCount,
        error: result.errorCount,
        errors: result.errors,
      });
      
      // 设置文件列表用于显示
      setFileList([{
        uid: '-1',
        name: filePath.split(/[/\\]/).pop() || 'file.xlsx',
        status: 'done',
        url: filePath,
      }]);
    } catch (error: any) {
      message.destroy();
      message.error(error.message || '文件解析失败');
    }
  };

  const handleImport = async () => {
    if (allData.length === 0) {
      message.warning('没有可导入的数据');
      return;
    }

    console.log('🚀 Starting import, data count:', allData.length);
    console.log('🚀 First record:', allData[0]);

    setImporting(true);
    setProgress(0);

    try {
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

      // 批量插入数据（导入所有数据，不仅仅是预览数据）
      console.log('📤 Calling batchInsert...');
      const count = await batchInsert(allData);
      console.log('✅ Import completed, count:', count);

      clearInterval(progressInterval);
      setProgress(100);

      message.success(`成功导入 ${count} 条数据`);

      // 清空数据
      setTimeout(() => {
        setFileList([]);
        setPreviewData([]);
        setAllData([]);
        setImportResult(null);
        setProgress(0);
      }, 2000);
    } catch (error: any) {
      console.error('❌ 导入失败:', error);
      message.error(error.message || t('dataImport.importFailed'));
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      title: t('dataQuery.columns.vehicleNumber'),
      dataIndex: 'vehicleNumber',
      key: 'vehicleNumber',
      width: 120,
    },
    {
      title: t('dataQuery.columns.longitude'),
      dataIndex: 'longitude',
      key: 'longitude',
      width: 120,
      render: (value: number) => value.toFixed(6),
    },
    {
      title: t('dataQuery.columns.latitude'),
      dataIndex: 'latitude',
      key: 'latitude',
      width: 120,
      render: (value: number) => value.toFixed(6),
    },
    {
      title: t('dataQuery.columns.timestamp'),
      dataIndex: 'timestamp',
      key: 'timestamp',
      width: 180,
      render: (value: string) => new Date(value).toLocaleString('zh-CN'),
    },
    {
      title: t('dataQuery.columns.speed'),
      dataIndex: 'speed',
      key: 'speed',
      width: 100,
      render: (value?: number) => (value !== undefined ? `${value} km/h` : '-'),
    },
  ];

  return (
    <div>
      <Card title={t('dataImport.title')}>
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }}>
            <InboxOutlined />
          </p>
          <Button
            type="primary"
            size="large"
            icon={<UploadOutlined />}
            onClick={handleFileSelect}
          >
            {t('dataImport.selectFile')}
          </Button>
          <p style={{ marginTop: 16, color: '#666' }}>
            {t('dataImport.fileFormat')}
          </p>
          
          {fileList.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <Space>
                <span>已选择文件: {fileList[0].name}</span>
                <Button
                  size="small"
                  onClick={() => {
                    setFileList([]);
                    setPreviewData([]);
                    setImportResult(null);
                  }}
                >
                  清除
                </Button>
              </Space>
            </div>
          )}
        </div>

        {importResult && (
          <div style={{ marginTop: 24 }}>
            <Row gutter={16}>
              <Col span={8}>
                <Card>
                  <Statistic
                    title={t('dataImport.totalCount')}
                    value={importResult.success + importResult.error}
                    suffix="条"
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card>
                  <Statistic
                    title={t('dataImport.successCount')}
                    value={importResult.success}
                    valueStyle={{ color: '#3f8600' }}
                    prefix={<CheckCircleOutlined />}
                    suffix="条"
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card>
                  <Statistic
                    title={t('dataImport.errorCount')}
                    value={importResult.error}
                    valueStyle={{ color: '#cf1322' }}
                    suffix="条"
                  />
                </Card>
              </Col>
            </Row>

            {importResult.errors.length > 0 && (
              <Alert
                message="数据错误"
                description={
                  <div style={{ maxHeight: 200, overflow: 'auto' }}>
                    {importResult.errors.slice(0, 10).map((err, index) => (
                      <div key={index}>
                        第 {err.row} 行: {err.message}
                      </div>
                    ))}
                    {importResult.errors.length > 10 && (
                      <div>... 还有 {importResult.errors.length - 10} 条错误</div>
                    )}
                  </div>
                }
                type="warning"
                showIcon
                style={{ marginTop: 16 }}
              />
            )}
          </div>
        )}

        {importing && (
          <div style={{ marginTop: 24 }}>
            <Progress percent={progress} status="active" />
            <div style={{ textAlign: 'center', marginTop: 8, color: '#666' }}>
              {t('dataImport.importing')}
            </div>
          </div>
        )}

        {previewData.length > 0 && !importing && (
          <div style={{ marginTop: 24 }}>
            <Space style={{ marginBottom: 16 }}>
              <Button
                type="primary"
                icon={<UploadOutlined />}
                onClick={handleImport}
                size="large"
              >
                {t('dataImport.importButton')}
              </Button>
              <span style={{ color: '#666' }}>
                预览前 {previewData.length} 条数据，共 {allData.length} 条有效数据待导入
              </span>
            </Space>

            <Table
              columns={columns}
              dataSource={previewData}
              rowKey={(record, index) => `${record.vehicleNumber}-${index}`}
              pagination={{ pageSize: 10 }}
              scroll={{ x: 800 }}
            />
          </div>
        )}
      </Card>

      <Card title="导入说明" style={{ marginTop: 16 }}>
        <ul style={{ paddingLeft: 20, color: '#666' }}>
          <li>支持 .xlsx 和 .xls 格式的Excel文件</li>
          <li>Excel文件应包含以下列：车牌号、经度、纬度、时间戳、速度、方向、地址</li>
          <li>系统会自动验证数据格式，无效数据将被跳过</li>
          <li>导入前会显示数据预览，确认无误后再执行导入</li>
          <li>大量数据导入可能需要较长时间，请耐心等待</li>
        </ul>
      </Card>
    </div>
  );
};
