import React from 'react';
import { Table, Button, Space, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import type { TableProps, ColumnsType } from 'antd/es/table';
import type { GPSData } from '../../types/gps';

interface DataTableProps extends Omit<TableProps<GPSData>, 'columns'> {
  data: GPSData[];
  loading?: boolean;
  onEdit?: (record: GPSData) => void;
  onDelete?: (record: GPSData) => void;
  showActions?: boolean;
}

/**
 * GPS数据表格组件
 */
export const DataTable: React.FC<DataTableProps> = ({
  data,
  loading = false,
  onEdit,
  onDelete,
  showActions = true,
  ...tableProps
}) => {
  const { t } = useTranslation();

  const columns: ColumnsType<GPSData> = [
    {
      title: t('dataQuery.columns.vehicleNumber'),
      dataIndex: 'vehicleNumber',
      key: 'vehicleNumber',
      width: 120,
      fixed: 'left',
      sorter: (a, b) => a.vehicleNumber.localeCompare(b.vehicleNumber),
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
      sorter: (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
    },
    {
      title: t('dataQuery.columns.speed'),
      dataIndex: 'speed',
      key: 'speed',
      width: 100,
      render: (value?: number) => (value !== undefined ? `${value} km/h` : '-'),
      sorter: (a, b) => (a.speed || 0) - (b.speed || 0),
    },
    {
      title: t('dataQuery.columns.direction'),
      dataIndex: 'direction',
      key: 'direction',
      width: 100,
      render: (value?: number) => (value !== undefined ? `${value}°` : '-'),
    },
    {
      title: t('dataQuery.columns.address'),
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
      render: (value?: string) => value || '-',
    },
  ];

  // 添加操作列
  if (showActions && (onEdit || onDelete)) {
    columns.push({
      title: t('dataQuery.columns.actions'),
      key: 'actions',
      width: 150,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          {onEdit && (
            <Button
              type="link"
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
            >
              {t('common.edit')}
            </Button>
          )}
          {onDelete && (
            <Popconfirm
              title={t('common.confirm')}
              description="确定要删除这条数据吗？"
              onConfirm={() => onDelete(record)}
              okText={t('common.yes')}
              cancelText={t('common.no')}
            >
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>
                {t('common.delete')}
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    });
  }

  return (
    <Table<GPSData>
      columns={columns}
      dataSource={data}
      loading={loading}
      rowKey={(record) => record.id || `${record.vehicleNumber}-${record.timestamp}`}
      scroll={{ x: 1200 }}
      pagination={{
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `共 ${total} 条`,
        pageSizeOptions: ['10', '20', '50', '100'],
      }}
      {...tableProps}
    />
  );
};
