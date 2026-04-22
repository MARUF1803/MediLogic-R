import React, { useState, useEffect } from 'react';
import { Card, Form, Input, InputNumber, Select, Button, Typography, Row, Col, message, Divider, Modal, Tooltip } from 'antd';
import { Save, ArrowLeft, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateProduct() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  
  // Metadata Data State
  const [categories, setCategories] = useState([]);
  const [uoms, setUoms] = useState([]);
  const [taxes, setTaxes] = useState([]);
  const [genericSuggestions, setGenericSuggestions] = useState([]);

  // Loading States for Dropdowns
  const [loadingCats, setLoadingCats] = useState(false);
  const [loadingUoms, setLoadingUoms] = useState(false);
  const [loadingTaxes, setLoadingTaxes] = useState(false);

  // Quick Add Modal States
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [isUomModalOpen, setIsUomModalOpen] = useState(false);
  const [isTaxModalOpen, setIsTaxModalOpen] = useState(false);

  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    fetchCategories();
    fetchUoms();
    fetchTaxes();
    fetchGenericSuggestions();
  };

  const fetchCategories = async () => {
    setLoadingCats(true);
    try {
      const res = await apiClient.get('/Category');
      setCategories(res.data || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load categories');
    } finally {
      setLoadingCats(false);
    }
  };

  const fetchUoms = async () => {
    setLoadingUoms(true);
    try {
      const res = await apiClient.get('/Uom');
      setUoms(res.data || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load UOMs');
    } finally {
      setLoadingUoms(false);
    }
  };

  const fetchTaxes = async () => {
    setLoadingTaxes(true);
    try {
      const res = await apiClient.get('/Tax');
      setTaxes(res.data || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load tax groups');
    } finally {
      setLoadingTaxes(false);
    }
  };

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        genericName: Array.isArray(values.genericName) ? values.genericName.join(', ') : values.genericName
      };
      await apiClient.post('/Product', payload);
      message.success('Medicine created successfully');
      navigate('/product');
    } catch (error) {
      console.error(error);
      const errorMsg = error.response?.data?.message || error.response?.data?.error || error.response?.data || 'Failed to create medicine.';
      message.error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    } finally {
      setLoading(false);
    }
  };

  // --- Quick Add Submission Handlers ---
  const handleQuickAddCategory = async (values) => {
    try {
      const res = await apiClient.post('/Category', values);
      message.success('Category added');
      await fetchCategories();
      form.setFieldsValue({ categoryId: res.data.categoryId });
      setIsCatModalOpen(false);
    } catch (err) {
      message.error('Failed to add category');
    }
  };

  const handleQuickAddUom = async (values) => {
    try {
      const res = await apiClient.post('/Uom', values);
      message.success('UOM added');
      await fetchUoms();
      form.setFieldsValue({ uomId: res.data.uomId });
      setIsUomModalOpen(false);
    } catch (err) {
      message.error('Failed to add UOM');
    }
  };

  const handleQuickAddTax = async (values) => {
    try {
      const res = await apiClient.post('/Tax', values);
      message.success('Tax group added');
      await fetchTaxes();
      form.setFieldsValue({ taxId: res.data.taxId });
      setIsTaxModalOpen(false);
    } catch (err) {
      message.error('Failed to add tax group');
    }
  };

  const fetchGenericSuggestions = async () => {
    try {
      const res = await apiClient.get('/Product');
      const products = res.data || [];
      const generics = new Set();
      products.forEach(p => {
        if (p.genericName) {
          p.genericName.split(',').forEach(g => generics.add(g.trim()));
        }
      });
      const uniqueGenerics = Array.from(generics).map(g => ({ value: g, label: g }));
      // Merge with common ones if needed, or just use these
      setGenericSuggestions(uniqueGenerics.length > 0 ? uniqueGenerics : commonGenerics);
    } catch (err) {
      console.error('Failed to fetch generic suggestions', err);
      setGenericSuggestions(commonGenerics);
    }
  };

  const QuickAddLabel = ({ title, onAdd }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <span>{title}</span>
        <Tooltip title={`Add New ${title}`}>
            <Button 
                type="link" 
                size="small" 
                icon={<Plus size={14} />} 
                onClick={(e) => { e.stopPropagation(); onAdd(); }}
                style={{ padding: 0, height: 'auto', display: 'flex', alignItems: 'center' }}
            />
        </Tooltip>
    </div>
  );

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <Button 
          type="text" 
          icon={<ArrowLeft />} 
          onClick={() => navigate('/product')}
          style={{ background: '#fff', borderRadius: '8px' }}
        />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Add New Medicine</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Enter product details and pricing</Text>
        </div>
      </div>

      <Card className="glass-panel">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ purchasePrice: 0, salePrice: 0 }}
        >
          <Row gutter={24}>
            {/* Left Column */}
            <Col xs={24} md={12}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
                <Title level={5} style={{ marginBottom: '16px', color: '#334155' }}>Basic Information</Title>
                <Form.Item 
                  name="productName" 
                  label="Medicine / Brand Name" 
                  rules={[{ required: true, message: 'Please enter medicine name' }]}
                >
                  <Input size="large" placeholder="e.g. Napa Extra" />
                </Form.Item>

                <Form.Item 
                  name="genericName" 
                  label="Generic Name (Multi-select / Tags)" 
                  tooltip="Type and press Enter to add multiple generics"
                >
                  <Select 
                    mode="tags" 
                    size="large" 
                    placeholder="e.g. Paracetamol, Caffeine" 
                    style={{ width: '100%' }}
                    options={genericSuggestions}
                  />
                </Form.Item>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="productCode" label="Product Code / Barcode">
                      <Input size="large" placeholder="PRD-001" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="strength" label="Strength (e.g. 500mg)">
                      <Input size="large" placeholder="500mg" />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
            </Col>

            {/* Right Column */}
            <Col xs={24} md={12}>
              <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
                <Title level={5} style={{ marginBottom: '16px', color: '#334155' }}>Categorization & Pricing</Title>
                
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item 
                        name="categoryId" 
                        label={<QuickAddLabel title="Category" onAdd={() => setIsCatModalOpen(true)} />}
                    >
                      <Select 
                        size="large" 
                        placeholder="Select Category"
                        loading={loadingCats}
                        options={categories.map(c => ({ value: c.categoryId, label: c.categoryName }))}
                      />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item 
                        name="uomId" 
                        label={<QuickAddLabel title="Unit" onAdd={() => setIsUomModalOpen(true)} />}
                    >
                      <Select 
                        size="large" 
                        placeholder="Select Unit"
                        loading={loadingUoms}
                        options={uoms.map(u => ({ value: u.uomId, label: u.uomName }))}
                      />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item 
                    name="taxId" 
                    label={<QuickAddLabel title="Tax Group" onAdd={() => setIsTaxModalOpen(true)} />}
                >
                  <Select 
                    size="large" 
                    placeholder="Select Tax"
                    loading={loadingTaxes}
                    options={taxes.map(t => ({ value: t.taxId, label: `${t.taxName} (${t.taxPercentage || t.vatRate || 0}%)` }))}
                  />
                </Form.Item>

                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item name="purchasePrice" label="Default Purchase Price (৳)">
                      <InputNumber size="large" min={0} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="salePrice" label="Default MRP / Sale Price (৳)">
                      <InputNumber size="large" min={0} style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                </Row>
              </div>
            </Col>
          </Row>

          <Divider style={{ marginTop: 0 }} />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <Button size="large" onClick={() => navigate('/product')}>Cancel</Button>
            <Button size="large" type="primary" htmlType="submit" icon={<Save size={18} />} loading={loading}>
              Save Medicine
            </Button>
          </div>
        </Form>
      </Card>

      {/* --- Quick Add Modals --- */}
      <Modal 
        title="Add New Category" 
        open={isCatModalOpen} 
        onCancel={() => setIsCatModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleQuickAddCategory}>
            <Form.Item name="categoryName" label="Category Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Tab, Syrup" />
            </Form.Item>
            <Form.Item name="categoryCode" label="Category Code">
                <Input placeholder="e.g. TAB" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block>Create Category</Button>
        </Form>
      </Modal>

      <Modal 
        title="Add New UOM" 
        open={isUomModalOpen} 
        onCancel={() => setIsUomModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleQuickAddUom}>
            <Form.Item name="uomName" label="UOM Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Box, Piece" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block>Create UOM</Button>
        </Form>
      </Modal>

      <Modal 
        title="Add New Tax Group" 
        open={isTaxModalOpen} 
        onCancel={() => setIsTaxModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form layout="vertical" onFinish={handleQuickAddTax}>
            <Form.Item name="taxName" label="Tax Name" rules={[{ required: true }]}>
                <Input placeholder="e.g. Standard VAT" />
            </Form.Item>
            <Form.Item name="taxCode" label="Tax Code">
                <Input placeholder="e.g. VAT-5" />
            </Form.Item>
            <Form.Item name="vatRate" label="Tax Percentage (%)" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>
            <Button type="primary" htmlType="submit" block>Create Tax Group</Button>
        </Form>
      </Modal>
      
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
