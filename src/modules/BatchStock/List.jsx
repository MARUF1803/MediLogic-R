import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Typography, Spin, Space, Button } from 'antd';
import { Layers, AlertCircle, RefreshCcw } from 'lucide-react';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function BatchStockList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStock();
  }, []);

  const fetchStock = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/BatchStock');
      // Assume the backend returns Product and Branch nested objects
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Branch Location',
      dataIndex: ['branch', 'branchName'],
      key: 'branch',
      render: (text) => <Text strong style={{ color: '#0f172a' }}>{text || 'Main Branch'}</Text>,
    },
    {
      title: 'Product Name',
      key: 'product',
      render: (_, record) => (
        <div>
          <Text strong>{record.product?.productName || 'Unknown Product'}</Text>
          <br/>
          <Text type="secondary" style={{ fontSize: '12px' }}>{record.product?.genericName || ''}</Text>
        </div>
      )
    },
    {
      title: 'Batch Number',
      dataIndex: 'batchNumber',
      key: 'batchNumber',
      render: (text) => <Tag color="geekblue">{text}</Tag>
    },
    {
      title: 'Current Qty',
      dataIndex: 'currentBalance',
      key: 'currentBalance',
      render: (val) => (
        <Tag color={val > 10 ? 'success' : 'error'} style={{ fontSize: '14px', padding: '4px 8px' }}>
          {val} {val <= 10 && <AlertCircle size={14} style={{ display: 'inline', marginLeft: 4 }} />}
        </Tag>
      )
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      key: 'expiryDate',
      render: (date) => {
        if (!date) return 'N/A';
        const isExpiring = new Date(date) < new Date(new Date().setDate(new Date().getDate() + 30));
        return <Text type={isExpiring ? 'danger' : 'secondary'} strong={isExpiring}>{date}</Text>;
      }
    },
    {
      title: 'Purchase / MRP',
      key: 'pricing',
      render: (_, record) => (
        <div>
          <Text type="secondary">Pur: ৳{record.purchasePrice?.toFixed(2)}</Text><br/>
          <Text strong style={{ color: 'var(--success)' }}>MRP: ৳{record.mrp?.toFixed(2)}</Text>
        </div>
      )
    }
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
            <Layers size={28} color="var(--primary-color)" /> Live Inventory Status
          </Title>
          <Text style={{ color: 'var(--text-muted)' }}>Monitor your batch-wise medication levels across all branches.</Text>
        </div>
        <Button icon={<RefreshCcw size={16} />} onClick={fetchStock}>Refresh Stock</Button>
      </div>

      <Card className="glass-panel" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={data} 
          rowKey={(r) => `${r.productId}-${r.branchId}-${r.batchNumber}`}
          loading={{ indicator: <Spin size="large" />, spinning: loading }}
          pagination={{ pageSize: 12 }}
          bordered={false}
          rowClassName={() => 'pos-cart-row'}
        />
      </Card>
    </div>
  );
}
