import React, { useState, useEffect, useCallback } from 'react';
import { Card, Select, InputNumber, Button, Table, Typography, Space, Row, Col, Divider, message, Spin, Tag, Modal, Form, Input } from 'antd';
import { Search, Trash2, Save, ShoppingCart, User, Store, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';
import debounce from 'lodash/debounce';
import { useBranch } from '../../context/BranchContext';

const { Title, Text } = Typography;

export default function CreateSale() {
  const navigate = useNavigate();
  const { activeBranch } = useBranch();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [branchId, setBranchId] = useState(activeBranch?.branchId || null);
  const [partyId, setPartyId] = useState(null);
  const [discount, setDiscount] = useState(0);
  
  // Data for Selects (Other selects remain, branches moved to context)
  
  // Dynamic Search States
  const [parties, setParties] = useState([]);
  const [fetchingParties, setFetchingParties] = useState(false);
  const [partyModalOpen, setPartyModalOpen] = useState(false);
  const [partyForm] = Form.useForm();
  const [creatingParty, setCreatingParty] = useState(false);
  
  const [products, setProducts] = useState([]);
  const [fetchingProducts, setFetchingProducts] = useState(false);
  
  // Cart Items
  const [cart, setCart] = useState([]);

  useEffect(() => {
    if (activeBranch) setBranchId(activeBranch.branchId);
  }, [activeBranch]);


  // Debounced Product Search
  const searchProducts = useCallback(
    debounce(async (term) => {
      if (!term) {
        setProducts([]);
        return;
      }
      setFetchingProducts(true);
      try {
        const bId = branchId || 0;
        const res = await apiClient.get(`Product/SearchInventory/${term}/${bId}`);
        setProducts(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingProducts(false);
      }
    }, 500),
    [branchId]
  );

  // Debounced Party Search
  const searchParties = useCallback(
    debounce(async (term) => {
      if (!term) {
        setParties([]);
        return;
      }
      setFetchingParties(true);
      try {
        const res = await apiClient.get(`Party/Search/${term}`);
        setParties(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingParties(false);
      }
    }, 500),
    []
  );

  // Add Item to Cart
  const handleAddProduct = (productId) => {
    if (!productId) return;
    const product = products.find(p => p.productId === productId);
    if (!product) return;

    if (cart.some(item => item.productId === productId)) {
      message.warning('Product already added to the cart');
      return;
    }

    setCart([
      ...cart,
      {
        productId: product.productId,
        productName: product.productName,
        productCode: product.productCode,
        quantity: 1,
        unitPrice: product.mrp || product.salePrice || 0, // Using MRP from new DTO
        total: product.mrp || product.salePrice || 0
      }
    ]);
  };

  const handleUpdateItem = (productId, field, value) => {
    setCart(cart.map(item => {
      if (item.productId === productId) {
        const updated = { ...item, [field]: value };
        updated.total = (updated.quantity || 0) * (updated.unitPrice || 0);
        return updated;
      }
      return item;
    }));
  };

  const handleRemoveItem = (productId) => {
    setCart(cart.filter(item => item.productId !== productId));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0);
  const netAmount = totalAmount - (discount || 0);

  const handleSubmit = async () => {
    if (!branchId) return message.error('Please select a branch first');
    if (cart.length === 0) return message.error('Cart is empty. Add products to sell.');
    if (netAmount < 0) return message.error('Net amount cannot be negative');

    const salesData = {
      branchId,
      partyId, // Can be null for Walk-in customer
      totalAmount,
      discount,
      netAmount,
      salesDate: new Date().toISOString(),
      salesDetails: cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      }))
    };

    try {
      setSubmitting(true);
      const res = await apiClient.post('Sales/Create', salesData);
      message.success(res.data?.message || 'Sale completed successfully!');
      navigate('/sales');
    } catch (error) {
      console.error('Sales submission error:', error);
      const errorData = error.response?.data;
      const errorMsg = typeof errorData === 'string' ? errorData : (errorData?.error || errorData?.message || 'Failed to complete sale.');
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateParty = async () => {
    try {
      const values = await partyForm.validateFields();
      setCreatingParty(true);
      const res = await apiClient.post('Party', { 
        fullName: values.fullName,
        phoneNumber: values.phoneNumber,
        partyType: 'Customer', // Walk-ins and regular buyers are Customers
        isActive: true,
        branchId: branchId // Optional
      });
      message.success('Customer added successfully!');
      
      const newParty = res.data;
      setParties([{ partyId: newParty.partyId, fullName: newParty.fullName, phoneNumber: newParty.phoneNumber }, ...parties]);
      setPartyId(newParty.partyId);
      setPartyModalOpen(false);
      partyForm.resetFields();
    } catch (err) {
      if (!err.errorFields) {
        message.error('Failed to create customer');
      }
    } finally {
      setCreatingParty(false);
    }
  };

  const columns = [
    {
      title: 'Product',
      dataIndex: 'productName',
      key: 'productName',
      render: (text, record) => (
        <div>
          <Text strong style={{ color: 'var(--text-main)' }}>{text}</Text>
          {record.productCode && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Code: {record.productCode}</div>}
        </div>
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
          style={{ width: '100px', borderRadius: '8px' }}
        />
      ),
    },
    {
      title: 'Qty',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (val, record) => (
        <InputNumber 
          min={1} 
          value={val} 
          onChange={(v) => handleUpdateItem(record.productId, 'quantity', v)} 
          style={{ width: '80px', borderRadius: '8px' }}
        />
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (val) => <Text strong style={{ color: 'var(--primary-color)' }}>৳{val.toFixed(2)}</Text>,
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_, record) => (
        <Button 
          type="text" 
          danger 
          icon={<Trash2 size={18} />} 
          onClick={() => handleRemoveItem(record.productId)} 
          className="hover:bg-red-50 rounded-full"
        />
      ),
    },
  ];

  if (loading) return <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}><Spin size="large" /></div>;

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1440px', margin: '0 auto' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-5)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
            <ShoppingCart size={32} color="var(--primary-color)" /> Dynamic POS System
          </Title>
          <Text style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', fontWeight: 500 }}>Smart Search Engine (Generic Name, Brand, Code)</Text>
        </div>
      </div>

      <Row gutter={[24, 24]}>
        {/* Left Side: Cart & Search */}
        <Col xs={24} lg={16}>
          <Card 
            className="glass-panel" 
            style={{ height: '100%', border: 'none', background: 'transparent' }}
            bodyStyle={{ padding: 'var(--space-5)' }}
          >
            <div style={{ marginBottom: 'var(--space-5)' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={22} color="var(--primary-color)" style={{ position: 'absolute', left: '16px', zIndex: 10, opacity: 0.8 }} />
                <Select
                  showSearch
                  placeholder="Scan Barcode or Search by Generic/Brand/Code (F2)..."
                  style={{ width: '100%' }}
                  size="large"
                  className="pos-search-input"
                  disabled={!branchId}
                  notFoundContent={fetchingProducts ? <Spin size="small" /> : 'No product found'}
                  onSearch={searchProducts}
                  onChange={(val) => {
                    handleAddProduct(val);
                  }}
                  filterOption={false} 
                  options={products.map(p => ({
                    value: p.productId,
                    label: (
                      <div className="flex-between">
                        <span>
                          <strong style={{ fontSize: 'var(--font-md)' }}>{p.productName}</strong> 
                          {p.strength && <span style={{ color: 'var(--primary-color)', fontWeight: 600, fontSize: '12px', marginLeft: '4px' }}>{p.strength}</span>}
                          {p.productCode && <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-xs)', marginLeft: '4px' }}>({p.productCode})</span>}
                          {p.categoryName && <Tag color="blue" style={{ marginLeft: 'var(--space-2)', fontSize: '10px', borderRadius: '4px' }}>{p.categoryName}</Tag>}
                          <Tag 
                            color={p.totalStock > 0 ? (p.totalStock < 10 ? 'orange' : 'green') : 'red'} 
                            style={{ marginLeft: 'var(--space-1)', fontSize: '10px', borderRadius: '4px' }}
                          >
                            Stock: {p.totalStock}
                          </Tag>
                        </span>
                        <span style={{ color: 'var(--primary-color)', fontWeight: 800 }}>৳{p.mrp || p.salePrice || 0}</span>
                      </div>
                    )
                  }))}
                  value={null}
                />
              </div>
              {!branchId && <Text type="danger" style={{ fontSize: 'var(--font-xs)', marginTop: 'var(--space-1)', display: 'block', fontWeight: 500 }}>* Please select a branch first to search inventory.</Text>}
            </div>
            
            <Table 
              columns={columns} 
              dataSource={cart} 
              rowKey="productId" 
              pagination={false} 
              bordered={false}
              locale={{ emptyText: 'Cart is empty. Search products to add.' }}
              style={{ marginTop: 'var(--space-3)' }}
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
            <Title level={4} style={{ marginTop: 0, fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-4)', borderBottom: '2px solid var(--primary-color)', paddingBottom: 'var(--space-2)', display: 'inline-block', alignSelf: 'flex-start' }}>Checkout</Title>
            
            <div style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <div className="flex-between">
                 <Text type="secondary" style={{ fontSize: 'var(--font-xs)', fontWeight: 600 }}>OPERATING BRANCH</Text>
                 <Store size={14} color="var(--primary-color)" />
              </div>
              <div style={{ marginTop: '4px', fontWeight: 700, fontSize: 'var(--font-md)' }}>
                {activeBranch?.branchName || (
                  <span style={{ color: 'var(--danger-color)' }}>Select branch from header</span>
                )}
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text strong style={{ fontSize: 'var(--font-sm)' }}>Customer</Text>
                <Button type="link" size="small" icon={<Plus size={14} />} onClick={() => setPartyModalOpen(true)} style={{ padding: 0 }}>
                  New
                </Button>
              </div>
              <Select 
                showSearch
                style={{ width: '100%', borderRadius: '8px' }} 
                placeholder="Walk-in Customer" 
                value={partyId}
                onSearch={searchParties}
                onChange={setPartyId}
                filterOption={false}
                options={parties.map(p => ({ 
                  value: p.partyId, 
                  label: `${p.fullName}` 
                }))}
                allowClear
              />
            </div>

            <div style={{ background: 'var(--bg-color)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', marginTop: 'auto', border: '1px solid var(--border-color)' }}>
              <div className="flex-between" style={{ marginBottom: 'var(--space-3)' }}>
                <Text type="secondary">Sub Total:</Text>
                <Text strong>৳{totalAmount.toFixed(2)}</Text>
              </div>
              <div className="flex-between" style={{ marginBottom: 'var(--space-3)' }}>
                <Text type="secondary">Discount:</Text>
                <InputNumber 
                  min={0} 
                  value={discount} 
                  onChange={(v) => setDiscount(v || 0)} 
                  style={{ width: '100px' }}
                  size="small"
                />
              </div>
              <Divider style={{ margin: 'var(--space-3) 0' }} />
              <div className="flex-between">
                <Text strong style={{ fontSize: '16px' }}>Total Payable:</Text>
                <Text strong style={{ fontSize: '20px', color: 'var(--primary-color)' }}>৳{Math.max(0, netAmount).toFixed(2)}</Text>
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
              disabled={cart.length === 0 || !branchId}
            >
              Complete Transaction
            </Button>
          </Card>
        </Col>
      </Row>

      {/* Quick Add Customer Modal */}
      <Modal
        title="Quick Add Customer"
        open={partyModalOpen}
        onOk={handleCreateParty}
        onCancel={() => { setPartyModalOpen(false); partyForm.resetFields(); }}
        confirmLoading={creatingParty}
        okText="Add Customer"
      >
        <Form form={partyForm} layout="vertical" style={{ marginTop: '16px' }}>
          <Form.Item 
            name="fullName" 
            label="Customer Name" 
            rules={[{ required: true, message: 'Please enter customer name' }]}
          >
            <Input size="large" placeholder="e.g. John Doe" />
          </Form.Item>
          <Form.Item 
            name="phoneNumber" 
            label="Phone Number" 
            rules={[{ required: true, message: 'Please enter phone number' }]}
          >
            <Input size="large" placeholder="e.g. 01700000000" />
          </Form.Item>
        </Form>
      </Modal>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .pos-search-input .ant-select-selector {
          border-radius: 16px !important;
          padding-left: 48px !important;
          height: 56px !important;
          display: flex !important;
          align-items: center !important;
          border: 2px solid var(--border-color) !important;
          box-shadow: 0 4px 12px rgba(0,0,0,0.05) !important;
          transition: all 0.3s ease !important;
        }
        .pos-search-input .ant-select-selector:hover, .pos-search-input.ant-select-focused .ant-select-selector {
          border-color: var(--primary-color) !important;
          box-shadow: 0 8px 20px rgba(12, 99, 228, 0.1) !important;
        }
        .pos-search-input .ant-select-selection-search {
            display: flex;
            align-items: center;
        }
        .pos-search-input .ant-select-selection-placeholder {
            line-height: 52px !important;
            padding-left: 10px !important;
        }
        .pos-search-input .ant-select-selection-search-input {
          height: 52px !important;
          padding-left: 10px !important;
        }
        .pos-cart-row td {
          border-bottom: 1px solid #f1f5f9 !important;
        }
      `}</style>
    </div>
  );
}
