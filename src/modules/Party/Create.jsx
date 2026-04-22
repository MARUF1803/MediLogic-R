import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Button, Typography, Row, Col, message } from 'antd';
import { Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateParty() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await apiClient.get('/Branch');
      setBranches(res.data || []);
    } catch (error) {
      console.error(error);
      message.error('Failed to load branches.');
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await apiClient.post('/Party', values);
      message.success('Party (Customer/Supplier) created successfully');
      navigate('/party');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.response?.data || 'Failed to create party.';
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
          onClick={() => navigate('/party')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Add Customer / Supplier</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Register a new party to transact with</Text>
        </div>
      </div>

      <Card className="glass-panel">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ partyType: 'Customer', currentBalance: 0 }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item 
                name="fullName" 
                label="Full Name / Company Name" 
                rules={[{ required: true, message: 'Please enter name' }]}
              >
                <Input size="large" placeholder="e.g. John Doe or Acme Corp" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item 
                name="partyType" 
                label="Party Type"
                rules={[{ required: true }]}
              >
                <Select size="large">
                  <Select.Option value="Customer">Customer</Select.Option>
                  <Select.Option value="Supplier">Supplier (Vendor)</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item 
                name="phoneNumber" 
                label="Phone Number"
                rules={[{ required: true, message: 'Phone number is required for lookup' }]}
              >
                <Input size="large" placeholder="e.g. 01700000000" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="email" label="Email Address">
                <Input size="large" placeholder="name@example.com" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item name="partyCode" label="Party Code (Optional)">
                <Input size="large" placeholder="e.g. CUST-01" />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={12}>
              <Form.Item name="branchId" label="Linked Branch (Optional)">
                <Select 
                  size="large" 
                  placeholder="Select Branch"
                  options={branches.map(b => ({ value: b.branchId, label: b.branchName }))}
                  allowClear
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
            <Button size="large" onClick={() => navigate('/party')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Save Party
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
