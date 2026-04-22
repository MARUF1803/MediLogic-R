import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Divider, Select, Switch } from 'antd';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateBranch() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      const response = await apiClient.get('/Company');
      setCompanies(response.data || []);
    } catch (error) {
      console.error(error);
      message.error('Failed to load companies');
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await apiClient.post('/Branch', values);
      message.success('Branch created successfully');
      navigate('/branch');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.response?.data || 'Failed to create branch.';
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
          onClick={() => navigate('/branch')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Add New Branch</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Create a new outlet or warehouse location</Text>
        </div>
      </div>

      <Card className="glass-panel">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ isActive: true }}
        >
          <Row gutter={24}>
            <Col xs={24} md={16}>
              <Form.Item 
                name="branchName" 
                label="Branch Name" 
                rules={[{ required: true, message: 'Please enter branch name' }]}
              >
                <Input size="large" placeholder="e.g. Main Street Pharmacy" />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={8}>
              <Form.Item name="branchCode" label="Branch Code">
                <Input size="large" placeholder="BR-001" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item 
                name="companyId" 
                label="Parent Company"
                rules={[{ required: true, message: 'Please select a company' }]}
              >
                <Select 
                    size="large" 
                    placeholder="Select Company"
                    options={companies.map(c => ({ value: c.companyId, label: c.companyName }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item name="isActive" label="Status" valuePropName="checked">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '40px' }}>
                    <Switch defaultChecked />
                    <Text>Active Branch</Text>
                </div>
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item name="address" label="Branch Address">
                <Input.TextArea rows={3} placeholder="Full location address..." />
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button size="large" onClick={() => navigate('/branch')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Create Branch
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
