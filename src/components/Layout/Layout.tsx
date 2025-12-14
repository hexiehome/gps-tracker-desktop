import React, { useState } from 'react';
import { Layout as AntLayout, Menu, Dropdown, Avatar, Space, Button } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  FileAddOutlined,
  ImportOutlined,
  SearchOutlined,
  EnvironmentOutlined,
  BarChartOutlined,
  FilePdfOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  GlobalOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store/userStore';
import { useAppStore, type Language } from '../../store/appStore';
import type { MenuProps } from 'antd';

const { Header, Sider, Content } = AntLayout;

/**
 * 主布局组件
 */
export const Layout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { user, logout } = useUserStore();
  const { language, setLanguage, sidebarCollapsed, toggleSidebar } = useAppStore();
  const [collapsed, setCollapsed] = useState(sidebarCollapsed);

  const handleToggle = () => {
    setCollapsed(!collapsed);
    toggleSidebar();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  // 菜单项配置
  const menuItems: MenuProps['items'] = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: t('menu.dashboard'),
    },
    {
      key: '/data',
      icon: <DatabaseOutlined />,
      label: t('menu.dataManagement'),
      children: [
        {
          key: '/data/generate',
          icon: <FileAddOutlined />,
          label: t('menu.dataGenerate'),
        },
        {
          key: '/data/import',
          icon: <ImportOutlined />,
          label: t('menu.dataImport'),
        },
        {
          key: '/data/query',
          icon: <SearchOutlined />,
          label: t('menu.dataQuery'),
        },
      ],
    },
    {
      key: '/map',
      icon: <EnvironmentOutlined />,
      label: t('menu.mapView'),
    },
    {
      key: '/statistics',
      icon: <BarChartOutlined />,
      label: t('menu.statistics'),
    },
    {
      key: '/report',
      icon: <FilePdfOutlined />,
      label: t('menu.reportExport'),
    },
    ...(user?.role === 'admin'
      ? [
          {
            key: '/users',
            icon: <UserOutlined />,
            label: t('menu.userManagement'),
          },
        ]
      : []),
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: t('menu.settings'),
    },
  ];

  // 用户下拉菜单
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('login.loginButton'),
      onClick: handleLogout,
    },
  ];

  // 语言下拉菜单
  const languageMenuItems: MenuProps['items'] = [
    {
      key: 'zh-CN',
      label: '简体中文',
      onClick: () => handleLanguageChange('zh-CN'),
    },
    {
      key: 'en-US',
      label: 'English',
      onClick: () => handleLanguageChange('en-US'),
    },
    {
      key: 'ja-JP',
      label: '日本語',
      onClick: () => handleLanguageChange('ja-JP'),
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    navigate(key);
  };

  // 获取当前选中的菜单项
  const getSelectedKeys = () => {
    const path = location.pathname;
    // 如果是子路径，返回父路径和当前路径
    if (path.startsWith('/data/')) {
      return [path, '/data'];
    }
    return [path];
  };

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="dark">
        <div
          style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: collapsed ? '16px' : '18px',
            fontWeight: 'bold',
            padding: '0 16px',
          }}
        >
          {collapsed ? 'GPS' : 'GPS轨迹系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={['/data']}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <AntLayout>
        <Header
          style={{
            padding: '0 24px',
            background: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={handleToggle}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />
          <Space size="large">
            <Dropdown menu={{ items: languageMenuItems }} placement="bottomRight">
              <Button type="text" icon={<GlobalOutlined />}>
                {language === 'zh-CN' ? '中文' : language === 'en-US' ? 'EN' : '日本語'}
              </Button>
            </Dropdown>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                <span>{user?.realName || user?.username}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: '24px',
            padding: '24px',
            background: '#fff',
            minHeight: 280,
            borderRadius: '8px',
          }}
        >
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};
