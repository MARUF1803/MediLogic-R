import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Row, Col, message, Table, Spin, InputNumber } from 'antd';
import { Save, ArrowLeft, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function CreateSalesReturn() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [invoiceNo, setInvoiceNo] = useState('');
  const [originalSale, setOriginalSale] = useState(null);
  const [returnDetails, setReturnDetails] = useState([]);
  const [branchId, setBranchId] = useState(null);

  const fetchInvoice = async () => {
    if (!invoiceNo) return message.warning('Please enter an invoice number to search');
    setLoading(true);
    try {
      const res = await apiClient.get(`/Sales/SearchInvoice/${invoiceNo}`);
      const sale = res.data;
      setOriginalSale(sale);
      setBranchId(sale.branchId);
      
      // Setup the cart for returns, defaulting to 0 return quantity
      if (sale.salesDetails) {
        setReturnDetails(sale.salesDetails.map(d => ({
          ...d,
          returnQuantity: 0,
          maxReturn: d.quantity, // You can't return more than you sold
          returnTotal: 0
        })));
      }
      message.success('Invoice found');
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.error || 'Invoice not found or error loading it.');
      setOriginalSale(null);
      setReturnDetails([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateReturnQty = (detailId, qty) => {
    setReturnDetails(returnDetails.map(item => {
      if (item.salesDetailId === detailId) {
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
      salesId: originalSale.salesId,
      branchId: branchId,
      returnDate: new Date().toISOString(),
      totalReturnAmount: totalReturnAmount,
      salesReturnDetails: itemsToReturn.map(item => ({
        productId: item.productId,
        batchNumber: item.batchNumber,
        returnQuantity: item.returnQuantity,
        unitPrice: item.unitPrice
      }))
    };

    try {
      await apiClient.post('/Sales/CreateReturn', payload);
      message.success('Sales return processed successfully!');
      navigate('/salesreturnmaster');
    } catch (error) {
      console.error('Return processing error:', error);
      const errorData = error.response?.data;
      const errorMsg = typeof errorData === 'string' ? errorData : (errorData?.error || errorData?.message || 'Failed to process return.');
      message.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { title: 'Product', dataIndex: ['product', 'productName'], key: 'productName' },
    { title: 'Batch', dataIndex: 'batchNumber', key: 'batchNumber' },
    { title: 'Sold Qty', dataIndex: 'quantity', key: 'quantity' },
    { 
      title: 'Return Qty', 
      key: 'returnQuantity',
      render: (_, record) => (
        <InputNumber 
          min={0} 
          max={record.maxReturn} 
          value={record.returnQuantity} 
          onChange={(v) => handleUpdateReturnQty(record.salesDetailId, v)} 
        />
      )
    },
    { title: 'Unit Price', dataIndex: 'unitPrice', key: 'unitPrice', render: (val) => `৳${val?.toFixed(2)}` },
    { title: 'Return Total', dataIndex: 'returnTotal', key: 'returnTotal', render: (val) => <Text strong type="danger">৳${val?.toFixed(2)}</Text> },
  ];

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <Button type="text" icon={<ArrowLeft />} onClick={() => navigate('/salesreturnmaster')} style={{ background: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: 'var(--text-main)' }}>Process Sales Return</Title>
          <Text style={{ color: 'var(--text-muted)' }}>Search an invoice and process returning items</Text>
        </div>
      </div>

      <Card className="glass-panel" style={{ marginBottom: 24 }}>
        <Row gutter={16} align="middle">
          <Col span={16}>
            <Input 
              size="large" 
              placeholder="Enter Sales Invoice Number (e.g. INV-202310151045)"
              value={invoiceNo}
              onChange={e => setInvoiceNo(e.target.value)}
              onPressEnter={fetchInvoice}
              prefix={<Search size={18} color="#ccc" />}
            />
          </Col>
          <Col span={8}>
            <Button size="large" type="primary" onClick={fetchInvoice} loading={loading} block>
              Search Invoice
            </Button>
          </Col>
        </Row>
      </Card>

      {originalSale && (
        <Card className="glass-panel">
          <div style={{ marginBottom: 16 }}>
            <Title level={5}>Invoice Details: <Text type="secondary">{originalSale.invoiceNo}</Text></Title>
            <Text>Date: {new Date(originalSale.salesDate).toLocaleString()}</Text>
          </div>

          <Table 
            columns={columns} 
            dataSource={returnDetails} 
            rowKey="salesDetailId" 
            pagination={false} 
            bordered={false}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
            <div style={{ textAlign: 'right' }}>
              <Title level={4}>Total Refund: <Text type="danger">৳{totalReturnAmount.toFixed(2)}</Text></Title>
              <Button size="large" type="primary" danger icon={<Save size={18} />} onClick={onSubmit} loading={submitting} disabled={totalReturnAmount === 0}>
                Process Return
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
