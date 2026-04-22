import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Typography, Button, Space } from 'antd';
import { Plus, Users, Edit2, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function PartyList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParties();
  }, []);

  const fetchParties = async () => {
    try {
      const res = await apiClient.get('/Party');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Name / Company',
      dataIndex: 'fullName',
      key: 'fullName',
      render: (text, record) => (
        <div>
          <Text strong>{text}</Text>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{record.partyCode}</div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'partyType',
      key: 'partyType',
      render: (val) => <Tag color={val === 'Supplier' ? 'purple' : 'cyan'}>{val}</Tag>,
    },
    {
      title: 'Contact',
      key: 'contact',
      render: (_, record) => (
        <div>
          <div>{record.phoneNumber}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{record.email}</div>
        </div>
      )
    },
    {
      title: 'Action',
      key: 'action',
      align: 'right',
      render: () => (
        <Space size="middle">
          <Button type="text" icon={<Edit2 size={16} color="var(--primary-color)" />} />
          <Button type="text" danger icon={<Trash2 size={16} />} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
            <Users size={28} color="var(--primary-color)" /> Customers & Suppliers
          </Title>
          <Text style={{ color: 'var(--text-muted)' }}>Manage parties you sell to or buy from.</Text>
        </div>
        <Link to="/party/create">
          <Button type="primary" size="large" icon={<Plus size={18} />}>
            Add Party
          </Button>
        </Link>
      </div>

      <Card className="glass-panel" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={data} 
          rowKey="partyId"
          loading={loading}
          pagination={{ pageSize: 12 }}
          bordered={false}
        />
      </Card>
    </div>
  );
}

