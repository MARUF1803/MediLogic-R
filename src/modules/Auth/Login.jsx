import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Layout } from 'antd';
import { User, Lock, LogIn, Activity } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Content } = Layout;

export default function Login() {
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    const result = await login(values.username, values.password);
    setLoading(false);

    if (result.success) {
      message.success('Logged in successfully!');
      navigate('/dashboard');
    } else {
      message.error(result.message);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)' }}>
      <Content style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
        <Card 
          className="glass-panel" 
          style={{ width: '100%', maxWidth: '450px', borderRadius: '24px', overflow: 'hidden', border: 'none' }}
          bodyStyle={{ padding: '48px 40px' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ 
                width: '64px', 
                height: '64px', 
                background: 'var(--primary-color)', 
                borderRadius: '16px', 
                display: 'inline-flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: '16px',
                boxShadow: '0 8px 16px rgba(12, 99, 228, 0.2)'
            }}>
                <Activity size={32} color="white" />
            </div>
            <Title level={2} style={{ margin: 0, fontWeight: 800 }}>Medilogic<span style={{ color: 'var(--primary-color)' }}>Fontend</span> React</Title>
            <Text type="secondary">Enterprise Pharmacy Management System</Text>
          </div>

          <Form
            name="login"
            layout="vertical"
            onFinish={onFinish}
            autoComplete="off"
            size="large"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: 'Please enter your username' }]}
            >
              <Input prefix={<User size={18} style={{ color: '#94a3b8', marginRight: '8px' }} />} placeholder="Username" />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: 'Please enter your password' }]}
              style={{ marginBottom: '8px' }}
            >
              <Input.Password prefix={<Lock size={18} style={{ color: '#94a3b8', marginRight: '8px' }} />} placeholder="Password" />
            </Form.Item>

            <div style={{ textAlign: 'right', marginBottom: '32px' }}>
                <Text type="secondary" style={{ fontSize: '13px', cursor: 'pointer' }}>Forgot password?</Text>
            </div>

            <Form.Item>
              <Button type="primary" htmlType="submit" loading={loading} block icon={<LogIn size={18} />} style={{ height: '50px', borderRadius: '12px' }}>
                Sign In
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                  By signing in, you agree to our Terms of Service.
              </Text>
          </div>
        </Card>
      </Content>
    </Layout>
  );
}
