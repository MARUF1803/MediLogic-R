import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Divider, InputNumber } from 'antd';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateTax() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await apiClient.post('/Tax', values);
      message.success('Tax configuration saved');
      navigate('/tax');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.response?.data || 'Failed to save tax details.';
      message.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <Button 
          type="text" 
          icon={<ArrowLeft />} 
          onClick={() => navigate('/tax')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Tax Configuration</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Define VAT/Tax rates for products</Text>
        </div>
      </div>

      <Card className="glass-panel">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ vatRate: 0 }}
        >
          <Form.Item 
            name="taxName" 
            label="Tax Name" 
            rules={[{ required: true, message: 'Please enter tax name' }]}
          >
            <Input size="large" placeholder="e.g. Standard VAT" />
          </Form.Item>
          
          <Form.Item name="taxCode" label="Tax Code">
            <Input size="large" placeholder="e.g. VAT-5" />
          </Form.Item>

          <Form.Item 
            name="vatRate" 
            label="Tax Percentage (%)" 
            rules={[{ required: true, message: 'Please enter percentage' }]}
          >
            <InputNumber size="large" min={0} max={100} style={{ width: '100%' }} formatter={value => `${value}%`} parser={value => value.replace('%', '')} />
          </Form.Item>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button size="large" onClick={() => navigate('/tax')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Save Tax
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
