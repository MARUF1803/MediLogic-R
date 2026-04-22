import React, { useState, useEffect } from 'react';
import { Card, Select, InputNumber, Button, Table, Typography, Space, Row, Col, Divider, message, Input, Spin, DatePicker, Modal, Form, Tag } from 'antd';
import { Search, Trash2, Save, Plus, Store, Wallet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import moment from 'moment';
import { useBranch } from '../../context/BranchContext';

const { Title, Text } = Typography;

export default function CreatePurchase() {
  const navigate = useNavigate();
  const { activeBranch } = useBranch();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [purchaseNo, setPurchaseNo] = useState('');
  const [branchId, setBranchId] = useState(activeBranch?.branchId || null);
  const [supplierId, setSupplierId] = useState(null);
  
  // Data for Selects
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [supplierForm] = Form.useForm();
  const [creatingSupplier, setCreatingSupplier] = useState(false);
  
  // Cart Items
  const [cart, setCart] = useState([]);

  useEffect(() => {
    fetchInitialData();
    if (activeBranch) setBranchId(activeBranch.branchId);
  }, [activeBranch]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [partiesRes, productsRes] = await Promise.all([
        apiClient.get('Party').catch(() => ({ data: [] })),
        apiClient.get('Product').catch(() => ({ data: [] }))
      ]);

      setSuppliers((partiesRes.data || []).filter(p => p.partyType === 'Supplier' || p.partyType === 'Vendor'));
      setProducts(productsRes.data || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load initial data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = (productId) => {
    if (!productId) return;
    const product = products.find(p => p.productId === productId);
    if (!product) return;

    if (cart.some(item => item.productId === productId)) {
      message.warning('Product already added. Update the quantity instead.');
      return;
    }

    setCart([
      ...cart,
      {
        productId: product.productId,
        productName: product.productName,
        batchNumber: '',
        quantity: 1,
        unitPrice: product.purchasePrice || 0,
        expiryDate: null,
        total: product.purchasePrice || 0
      }
    ]);
  };

  const handleUpdateItem = (productId, field, value) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
          updated.total = (updated.quantity || 0) * (updated.unitPrice || 0);
        }
        return updated;
      }
      return item;
    }));
  };

  const handleRemoveItem = (productId) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);

  const handleSubmit = async () => {
    if (!branchId) return message.error('Please select a branch');
    if (!supplierId) return message.error('Please select a supplier');
    if (cart.length === 0) return message.error('No items added');

    const hasInvalidItems = cart.some(item => !item.batchNumber || !item.expiryDate);
    if (hasInvalidItems) return message.error('Please fill in Batch Number and Expiry Date for all items');

    const purchaseData = {
      purchaseNo: purchaseNo || `PO-${new Date().getTime().toString().slice(-6)}`,
      branchId,
      supplierId,
      totalAmount,
      purchaseDate: new Date().toISOString(),
      purchaseDetails: cart.map(item => ({
        productId: item.productId,
        batchNumber: item.batchNumber,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        expiryDate: item.expiryDate ? item.expiryDate.format('YYYY-MM-DD') : null
      }))
    };

    try {
      setSubmitting(true);
      const res = await apiClient.post('Purchase', purchaseData);
      message.success('Purchase added successfully');
      navigate('/purchase');
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || 'Failed to create purchase');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateSupplier = async () => {
    try {
      const values = await supplierForm.validateFields();
      setCreatingSupplier(true);
      const res = await apiClient.post('Party', { 
        fullName: values.fullName,
        phoneNumber: values.phoneNumber || 'N/A',
        partyType: 'Supplier', // Suppliers for Purchase
        isActive: true,
        branchId: branchId // Optional
      });
      message.success('Supplier added successfully!');
      
      const newSupplier = res.data;
      setSuppliers([{ partyId: newSupplier.partyId, fullName: newSupplier.fullName, companyName: newSupplier.fullName, phoneNumber: newSupplier.phoneNumber }, ...suppliers]);
      setSupplierId(newSupplier.partyId);
      setSupplierModalOpen(false);
      supplierForm.resetFields();
    } catch (err) {
      if (!err.errorFields) {
        message.error('Failed to create supplier');
      }
    } finally {
      setCreatingSupplier(false);
    }
  };

  const columns = [
    {
      title: 'Product',
      dataIndex: 'productName',
      key: 'productName',
      width: '20%',
    },
    {
      title: 'Batch No.',
      dataIndex: 'batchNumber',
      key: 'batchNumber',
      render: (val, record) => (
        <Input 
          value={val} 
          onChange={(e) => handleUpdateItem(record.productId, 'batchNumber', e.target.value)} 
        />
      ),
    },
    {
      title: 'Expiry',
      dataIndex: 'expiryDate',
      key: 'expiryDate',
      render: (val, record) => (
        <DatePicker 
          value={val} 
          onChange={(date) => handleUpdateItem(record.productId, 'expiryDate', date)} 
          style={{ width: '130px' }}
        />
      ),
    },
    {
      title: 'Unit Price',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
      render: (val, record) => (
        <InputNumber 
          min={0} 
          value={val} 
          onChange={(v) => handleUpdateItem(record.productId, 'unitPrice', v)} 
        />
      ),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (val, record) => (
        <InputNumber 
          min={1} 
          value={val} 
          onChange={(v) => handleUpdateItem(record.productId, 'quantity', v)} 
        />
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (val) => <Text strong>৳{val.toFixed(2)}</Text>,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button type="text" danger icon={<Trash2 size={18} />} onClick={() => handleRemoveItem(record.productId)} />
      ),
    },
  ];

  if (loading) return <div style={{ textAlign: 'center', marginTop: '100px' }}><Spin size="large" /></div>;

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1440px', margin: '0 auto' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-4)' }}>
        <div className="flex-center" style={{ gap: 'var(--space-2)' }}>
          <Wallet size={20} color="var(--primary-color)" />
          <Text strong style={{ fontSize: 'var(--font-sm)', color: 'var(--text-main)', letterSpacing: '-0.01em' }}>New Purchase</Text>
        </div>
        <Tag color="green" style={{ borderRadius: '6px', fontWeight: 600 }}>Draft Entry</Tag>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card 
            className="glass-panel overflow-hidden" 
            style={{ height: '100%', border: 'none', background: 'transparent' }}
            bodyStyle={{ padding: 'var(--space-5)' }}
          >
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <Text strong style={{ display: 'block', marginBottom: 'var(--space-2)', fontSize: 'var(--font-sm)', color: 'var(--text-main)' }}>Search Product to Receive</Text>
              <Select
                showSearch
                placeholder="Product Name or Code..."
                style={{ width: '100%' }}
                size="large"
                onChange={(val) => {
                  handleAddProduct(val);
                }}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={products.map(p => ({
                  value: p.productId,
                  label: `${p.productName} ${p.strength ? `[${p.strength}]` : ''} ${p.productCode ? `(${p.productCode})` : ''} - Last: ৳${p.purchasePrice || 0}`
                }))}
                suffixIcon={<Search size={18} color="var(--text-muted)" />}
                value={null}
                className="pos-search-input"
              />
            </div>
            
            <Table 
              columns={columns} 
              dataSource={cart} 
              rowKey="productId" 
              pagination={false} 
              bordered={false}
              style={{ marginTop: 'var(--space-4)' }}
              scroll={{ x: 800 }}
              rowClassName={() => 'pos-cart-row'}
            />
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card 
            className="glass-panel" 
            style={{ 
              height: 'auto', 
              display: 'flex', 
              flexDirection: 'column', 
              border: '1px solid var(--border-color)', 
              background: 'var(--card-bg)',
              boxShadow: 'var(--shadow-md)',
              borderRadius: '16px'
            }}
            bodyStyle={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column' }}
          >
            <Title level={4} style={{ marginTop: 0, fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-4)', borderBottom: '2px solid var(--primary-color)', paddingBottom: 'var(--space-2)', display: 'inline-block', alignSelf: 'flex-start' }}>Receipt Details</Title>
            
            <div style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div className="flex-between">
                 <Text type="secondary" style={{ fontSize: 'var(--font-xs)', fontWeight: 600 }}>TARGET BRANCH</Text>
                 <Store size={14} color="var(--primary-color)" />
              </div>
              <div style={{ marginTop: '4px', fontWeight: 700, fontSize: 'var(--font-md)' }}>
                {activeBranch?.branchName || (
                  <span style={{ color: 'var(--danger-color)' }}>Select branch from header</span>
                )}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <Text strong style={{ fontSize: 'var(--font-sm)' }}>Invoice Number</Text>
              <Input 
                size="large" 
                placeholder="Optional auto-id" 
                value={purchaseNo}
                onChange={e => setPurchaseNo(e.target.value)}
                style={{ borderRadius: '8px', marginTop: '8px' }}
              />
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text strong style={{ fontSize: 'var(--font-sm)' }}>Supplier</Text>
                <Button type="link" size="small" icon={<Plus size={14} />} onClick={() => setSupplierModalOpen(true)} style={{ padding: 0 }}>
                  New
                </Button>
              </div>
              <Select 
                showSearch
                style={{ width: '100%', borderRadius: '8px' }} 
                placeholder="Select Vendor" 
                value={supplierId}
                onChange={setSupplierId}
                filterOption={(input, option) =>
                  (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                }
                options={suppliers.map(p => ({ value: p.partyId, label: p.fullName || p.companyName || 'Unknown Party' }))}
              />
            </div>

            <div style={{ background: 'var(--bg-color)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', marginTop: 'auto', border: '1px solid var(--border-color)' }}>
              <div className="flex-between">
                <Text strong style={{ fontSize: '16px' }}>Total Amount:</Text>
                <Text strong style={{ fontSize: '20px', color: 'var(--primary-color)' }}>৳{totalAmount.toFixed(2)}</Text>
              </div>
            </div>

            <Button 
              type="primary" 
              size="large" 
              block 
              icon={<Save size={18} />} 
              style={{ 
                marginTop: 24, 
                height: '50px', 
                fontSize: '16px', 
                fontWeight: 600, 
                borderRadius: '8px',
                background: 'var(--primary-color)',
                border: 'none'
              }}
              onClick={handleSubmit}
              loading={submitting}
              disabled={cart.length === 0}
            >
              Post Transaction
            </Button>
          </Card>
        </Col>
      </Row>

      {/* Quick Add Supplier Modal */}
      <Modal
        title="Quick Add Supplier"
        open={supplierModalOpen}
        onOk={handleCreateSupplier}
        onCancel={() => { setSupplierModalOpen(false); supplierForm.resetFields(); }}
        confirmLoading={creatingSupplier}
        okText="Add Supplier"
      >
        <Form form={supplierForm} layout="vertical" style={{ marginTop: '16px' }}>
          <Form.Item 
            name="fullName" 
            label="Supplier / Company Name" 
            rules={[{ required: true, message: 'Please enter supplier name' }]}
          >
            <Input size="large" placeholder="e.g. Acme Pharma Ltd" />
          </Form.Item>
          <Form.Item 
            name="phoneNumber" 
            label="Phone Number" 
          >
            <Input size="large" placeholder="e.g. 01700000000 (Optional)" />
          </Form.Item>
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
