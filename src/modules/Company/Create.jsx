import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Divider } from 'antd';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateCompany() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await apiClient.post('/Company', values);
      message.success('Company details saved successfully');
      navigate('/company');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.response?.data || 'Failed to save company details.';
      message.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <Button 
          type="text" 
          icon={<ArrowLeft />} 
          onClick={() => navigate('/company')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Company Profile</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Configure your primary business information</Text>
        </div>
      </div>

      <Card className="glass-panel">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Row gutter={24}>
            <Col span={24}>
              <Form.Item 
                name="companyName" 
                label="Company Name" 
                rules={[{ required: true, message: 'Please enter company name' }]}
              >
                <Input size="large" placeholder="e.g. MediLogic Pharmacy Network" />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={12}>
              <Form.Item name="companyCode" label="Company Code">
                <Input size="large" placeholder="e.g. MLPN-01" />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={12}>
              <Form.Item name="registrationNumber" label="Registration / Trade License">
                <Input size="large" placeholder="REG-123456" />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="address" label="Headquarters Address">
                <Input.TextArea rows={4} placeholder="Full business address..." />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button size="large" onClick={() => navigate('/company')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Save Profile
            </Button>
          </div>
        </Form>
      </Card>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
