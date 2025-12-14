import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, Card, message, Space } from 'antd';
import { UserOutlined, LockOutlined, GlobalOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserStore } from '../../store/userStore';
import { useAppStore, type Language } from '../../store/appStore';
import type { LoginRequest } from '../../types/user';

/**
 * 登录页面
 */
export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { login, isLoading, error } = useUserStore();
  const { language, setLanguage } = useAppStore();
  const [rememberMe, setRememberMe] = useState(false);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleSubmit = async (values: LoginRequest) => {
    try {
      await login(values);
      message.success(t('login.loginSuccess'));
      navigate(from, { replace: true });
    } catch (err: any) {
      message.error(err.message || t('login.loginFailed'));
    }
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Card
        style={{
          width: 400,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 8 }}>
            {t('login.title')}
          </h1>
          <Space>
            <Button
              type={language === 'zh-CN' ? 'primary' : 'text'}
              size="small"
              onClick={() => handleLanguageChange('zh-CN')}
            >
              中文
            </Button>
            <Button
              type={language === 'en-US' ? 'primary' : 'text'}
              size="small"
              onClick={() => handleLanguageChange('en-US')}
            >
              English
            </Button>
            <Button
              type={language === 'ja-JP' ? 'primary' : 'text'}
              size="small"
              onClick={() => handleLanguageChange('ja-JP')}
            >
              日本語
            </Button>
          </Space>
        </div>

        <Form
          name="login"
          initialValues={{
            username: '',
            password: '',
            remember: rememberMe,
          }}
          onFinish={handleSubmit}
          autoComplete="off"
          size="large"
        >
          <Form.Item
            name="username"
            rules={[
              {
                required: true,
                message: t('login.usernamePlaceholder'),
              },
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder={t('login.usernamePlaceholder')}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              {
                required: true,
                message: t('login.passwordPlaceholder'),
              },
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder={t('login.passwordPlaceholder')}
            />
          </Form.Item>

          <Form.Item>
            <Form.Item name="remember" valuePropName="checked" noStyle>
              <Checkbox onChange={(e) => setRememberMe(e.target.checked)}>
                {t('login.rememberMe')}
              </Checkbox>
            </Form.Item>
          </Form.Item>

          {error && (
            <div style={{ color: 'red', marginBottom: 16, textAlign: 'center' }}>
              {error}
            </div>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              block
              style={{ height: 40 }}
            >
              {t('login.loginButton')}
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
          <p>默认账号: admin / admin123</p>
        </div>
      </Card>
    </div>
  );
};
