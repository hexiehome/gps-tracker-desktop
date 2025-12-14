import React, { useEffect, useState } from 'react';
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  Select,
  message,
  Popconfirm,
  Tag,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import type { User, UserRole, UserStatus } from '../../types/user';

/**
 * 用户管理页面（仅管理员）
 */
export const UserManagement: React.FC = () => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const userList = await window.electronAPI.userList();
      setUsers(userList);
    } catch (error: any) {
      message.error(error.message || '加载用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      username: user.username,
      realName: user.realName,
      role: user.role,
      status: user.status,
      password: '', // 不显示密码
    });
    setModalVisible(true);
  };

  const handleDelete = async (user: User) => {
    try {
      await window.electronAPI.userDelete(user.id!);
      message.success(t('common.success'));
      loadUsers();
    } catch (error: any) {
      message.error(error.message || '删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      if (editingUser) {
        // 更新用户
        const updateData: Partial<User> = {
          realName: values.realName,
          role: values.role,
          status: values.status,
        };
        if (values.password) {
          updateData.password = values.password;
        }
        await window.electronAPI.userUpdate(editingUser.id!, updateData);
        message.success('更新成功');
      } else {
        // 创建用户
        await window.electronAPI.userCreate({
          username: values.username,
          password: values.password,
          realName: values.realName,
          role: values.role,
          status: values.status,
        });
        message.success('创建成功');
      }

      setModalVisible(false);
      loadUsers();
    } catch (error: any) {
      message.error(error.message || '操作失败');
    }
  };

  const columns = [
    {
      title: t('userManagement.username'),
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: t('userManagement.realName'),
      dataIndex: 'realName',
      key: 'realName',
    },
    {
      title: t('userManagement.role'),
      dataIndex: 'role',
      key: 'role',
      render: (role: UserRole) => (
        <Tag color={role === 'admin' ? 'red' : 'blue'}>
          {t(`userManagement.roles.${role}`)}
        </Tag>
      ),
    },
    {
      title: t('userManagement.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status: UserStatus) => (
        <Tag color={status === 'active' ? 'green' : 'default'}>
          {t(`userManagement.statuses.${status}`)}
        </Tag>
      ),
    },
    {
      title: t('userManagement.createdAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
    {
      title: t('userManagement.actions'),
      key: 'actions',
      render: (_: any, record: User) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            {t('common.edit')}
          </Button>
          <Popconfirm
            title={t('userManagement.deleteConfirm')}
            onConfirm={() => handleDelete(record)}
            okText={t('common.yes')}
            cancelText={t('common.no')}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
              disabled={record.username === 'admin'}
            >
              {t('common.delete')}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title={t('userManagement.title')}
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            {t('userManagement.addUser')}
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={users}
          loading={loading}
          rowKey="id"
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
        />
      </Card>

      <Modal
        title={editingUser ? t('userManagement.editUser') : t('userManagement.addUser')}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            role: 'user',
            status: 'active',
          }}
        >
          <Form.Item
            label={t('userManagement.username')}
            name="username"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, message: '用户名至少3个字符' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字和下划线' },
            ]}
          >
            <Input
              placeholder="请输入用户名"
              disabled={!!editingUser}
            />
          </Form.Item>

          <Form.Item
            label={t('userManagement.realName')}
            name="realName"
            rules={[{ required: true, message: '请输入真实姓名' }]}
          >
            <Input placeholder="请输入真实姓名" />
          </Form.Item>

          <Form.Item
            label="密码"
            name="password"
            rules={[
              {
                required: !editingUser,
                message: '请输入密码',
              },
              { min: 6, message: '密码至少6个字符' },
            ]}
          >
            <Input.Password
              placeholder={editingUser ? '留空表示不修改密码' : '请输入密码'}
            />
          </Form.Item>

          <Form.Item
            label={t('userManagement.role')}
            name="role"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select>
              <Select.Option value="admin">
                {t('userManagement.roles.admin')}
              </Select.Option>
              <Select.Option value="user">
                {t('userManagement.roles.user')}
              </Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={t('userManagement.status')}
            name="status"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="active">
                {t('userManagement.statuses.active')}
              </Select.Option>
              <Select.Option value="inactive">
                {t('userManagement.statuses.inactive')}
              </Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
