import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Table, InputNumber } from 'antd';
import { Save, ArrowLeft, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreatePurchaseReturn() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [purchaseNo, setPurchaseNo] = useState('');
  const [originalPurchase, setOriginalPurchase] = useState(null);
  const [returnDetails, setReturnDetails] = useState([]);
  const [branchId, setBranchId] = useState(null);
  const [supplierId, setSupplierId] = useState(null);

  const fetchPurchase = async () => {
    if (!purchaseNo) return message.warning('Please enter a purchase invoice number to search');
    setLoading(true);
    try {
      // Assuming a generic search logic, if /SearchInvoice doesn't exist for purchase, 
      // we can fetch all purchases and filter, or fetch by an explicit search endpoint.
      // Modifying to simply pull all and filter locally for robust fallback since no custom endpoint was visible:
      const res = await apiClient.get(`/Purchase`);
      const purchase = res.data.find(p => p.purchaseNo === purchaseNo);

      if (!purchase) {
         message.error('Purchase invoice not found.');
         setOriginalPurchase(null);
         return setReturnDetails([]);
      }

      setOriginalPurchase(purchase);
      setBranchId(purchase.branchId);
      setSupplierId(purchase.supplierId);
      
      // Setup the cart for returns, defaulting to 0 return quantity
      if (purchase.purchaseDetails) {
        setReturnDetails(purchase.purchaseDetails.map(d => ({
          ...d,
          returnQuantity: 0,
          maxReturn: d.quantity, // You can't return more than you purchased
          returnTotal: 0
        })));
      }
      message.success('Purchase found');
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.error || 'Error loading purchase invoice.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateReturnQty = (detailId, qty) => {
    setReturnDetails(returnDetails.map(item => {
      if (item.purchaseDetailId === detailId) {
        const validQty = Math.min(Math.max(0, qty || 0), item.maxReturn);
        return {
          ...item,
          returnQuantity: validQty,
          returnTotal: validQty * item.unitPrice
        };
      }
      return item;
    }));
  };

  const totalReturnAmount = returnDetails.reduce((sum, item) => sum + item.returnTotal, 0);

  const onSubmit = async () => {
    const itemsToReturn = returnDetails.filter(d => d.returnQuantity > 0);
    if (itemsToReturn.length === 0) {
      return message.warning('Please specify at least 1 item quantity to return.');
    }

    setSubmitting(true);
    const payload = {
      purchaseId: originalPurchase.purchaseId,
      branchId: branchId,
      supplierId: supplierId,
      returnDate: new Date().toISOString(),
      totalReturnAmount: totalReturnAmount,
      purchaseReturnDetails: itemsToReturn.map(item => ({
        productId: item.productId,
        batchNumber: item.batchNumber,
        returnQuantity: item.returnQuantity,
        unitPrice: item.unitPrice
      }))
    };

    try {
      await apiClient.post('/PurchaseReturn', payload);
      message.success('Purchase return processed successfully!');
      navigate('/purchasereturnmaster');
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.error || 'Failed to process return.');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: 'Product', dataIndex: ['product', 'productName'], key: 'productName' },
    { title: 'Batch', dataIndex: 'batchNumber', key: 'batchNumber' },
    { title: 'Purchased Qty', dataIndex: 'quantity', key: 'quantity' },
    { 
      title: 'Return Qty', 
      key: 'returnQuantity',
      render: (_, record) => (
        <InputNumber 
          min={0} 
          max={record.maxReturn} 
          value={record.returnQuantity} 
          onChange={(v) => handleUpdateReturnQty(record.purchaseDetailId, v)} 
        />
      )
    },
    { title: 'Unit Price', dataIndex: 'unitPrice', key: 'unitPrice', render: (val) => `৳${val?.toFixed(2)}` },
    { title: 'Return Total', dataIndex: 'returnTotal', key: 'returnTotal', render: (val) => <Text strong type="success">৳{val?.toFixed(2)}</Text> },
  ];

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <Button type="text" icon={<ArrowLeft />} onClick={() => navigate('/purchasereturnmaster')} style={{ background: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Process Purchase Return</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Refund unsold or damaged stock back to supplier</Text>
        </div>
      </div>

      <Card className="glass-panel" style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={16}>
            <Input 
              size="large" 
              placeholder="Enter Purchase Invoice Number (e.g. PO-10293)"
              value={purchaseNo}
              onChange={e => setPurchaseNo(e.target.value)}
              onPressEnter={fetchPurchase}
              prefix={<Search size={18} color="#ccc" />}
            />
          </Col>
          <Col span={8}>
            <Button size="large" type="primary" onClick={fetchPurchase} loading={loading} block>
              Search Purchase
            </Button>
          </Col>
        </Row>
      </Card>

      {originalPurchase && (
        <Card className="glass-panel">
          <div style={{ marginBottom: 16 }}>
            <Title level={5}>Purchase Record: <Text type="secondary">{originalPurchase.purchaseNo}</Text></Title>
            <Text>Date: {new Date(originalPurchase.purchaseDate).toLocaleString()}</Text>
          </div>

          <Table 
            columns={columns} 
            dataSource={returnDetails} 
            rowKey="purchaseDetailId" 
            pagination={false} 
            bordered={false}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
            <div style={{ textAlign: 'right' }}>
              <Title level={4}>Total Refund Credit: <Text type="success">৳{totalReturnAmount.toFixed(2)}</Text></Title>
              <Button size="large" type="primary" icon={<Save size={18} />} onClick={onSubmit} loading={submitting} disabled={totalReturnAmount === 0}>
                Process Return to Supplier
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
