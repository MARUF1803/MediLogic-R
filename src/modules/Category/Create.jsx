import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Divider } from 'antd';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateCategory() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await apiClient.post('/Category', values);
      message.success('Category created successfully');
      navigate('/category');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.response?.data || 'Failed to create category.';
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
          onClick={() => navigate('/category')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Add Category</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Classify your products (e.g. Tablets, Syrups)</Text>
        </div>
      </div>

      <Card className="glass-panel">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
        >
          <Form.Item 
            name="categoryName" 
            label="Category Name" 
            rules={[{ required: true, message: 'Please enter category name' }]}
          >
            <Input size="large" placeholder="e.g. Tablets" />
          </Form.Item>
          
          <Form.Item name="categoryCode" label="Category Code">
            <Input size="large" placeholder="e.g. TAB" />
          </Form.Item>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button size="large" onClick={() => navigate('/category')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Create Category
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
