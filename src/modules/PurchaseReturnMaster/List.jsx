import React, { useEffect, useState } from 'react';
import { Card, Table, Typography, Button, Space, Tag } from 'antd';
import { ArrowLeftRight, Plus, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function PurchaseReturnMasterList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
    try {
      const res = await apiClient.get('/PurchaseReturn');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Return No',
      dataIndex: 'returnNo',
      key: 'returnNo',
      render: (text) => <Text strong>{text || 'Pending'}</Text>,
    },
    {
      title: 'Purchase Invoice',
      dataIndex: ['purchase', 'purchaseNo'],
      key: 'purchaseNo',
      render: (text) => <Tag color="orange">{text || 'N/A'}</Tag>,
    },
    {
      title: 'Return Date',
      dataIndex: 'returnDate',
      key: 'returnDate',
      render: (date) => date ? new Date(date).toLocaleDateString() : 'N/A',
    },
    {
      title: 'Refund Amount (৳)',
      dataIndex: 'totalReturnAmount',
      key: 'totalReturnAmount',
      render: (val) => <Text type="success" strong>+৳{val?.toFixed(2) || '0.00'}</Text>,
    },
    {
      title: 'Action',
      key: 'action',
      render: () => (
        <Space size="middle">
          <Button type="text" icon={<Eye size={16} color="var(--primary-color)" />} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
            <ArrowLeftRight size={28} color="var(--primary-color)" /> Purchase Returns
          </Title>
          <Text style={{ color: 'var(--text-muted)' }}>Manage returned stock to suppliers.</Text>
        </div>
        <Link to="/purchasereturnmaster/create">
          <Button type="primary" size="large" icon={<Plus size={18} />}>
            New Return
          </Button>
        </Link>
      </div>

      <Card className="glass-panel" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={data} 
          rowKey="purchaseReturnId"
          loading={loading}
          pagination={{ pageSize: 12 }}
          bordered={false}
        />
      </Card>
    </div>
  );
}

