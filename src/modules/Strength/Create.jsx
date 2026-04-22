import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Divider } from 'antd';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateStrength() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await apiClient.post('/Strength', values);
      message.success('Strength added successfully');
      navigate('/strength');
    } catch (error) {
      console.error(error);
      message.error('Failed to create strength. Make sure the backend endpoint exists.');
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
          onClick={() => navigate('/strength')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0 }}>Add New Strength</Title>
          <Text type="secondary">Define a standard drug strength (e.g., 500mg, 10ml)</Text>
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
                name="strengthName" 
                label="Strength Name" 
                rules={[{ required: true, message: 'Please enter strength name (e.g. 500mg)' }]}
              >
                <Input size="large" placeholder="e.g. 500mg" />
              </Form.Item>
            </Col>
            
            <Col span={24}>
              <Form.Item name="strengthCode" label="Strength Code (Optional)">
                <Input size="large" placeholder="e.g. MG-500" />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button size="large" onClick={() => navigate('/strength')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Create Strength
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
