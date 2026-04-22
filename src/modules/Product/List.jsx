import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Input, Button, Space, Typography, Tooltip } from 'antd';
import { Search, Plus, Edit2, Trash2, PackageSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function ProductList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/Product');
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: 'Code',
      dataIndex: 'productCode',
      key: 'productCode',
      render: (text) => <Text strong>{text || 'N/A'}</Text>,
      width: '12%',
    },
    {
      title: 'Medicine Name',
      dataIndex: 'productName',
      key: 'productName',
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{text}</div>
          <div style={{ marginTop: '4px' }}>
            {record.genericName ? (
              record.genericName.split(',').map((gen, idx) => (
                <Tag key={idx} color="cyan" style={{ borderRadius: '6px', fontSize: '10px', marginRight: '4px', marginBottom: '2px' }}>
                  {gen.trim()}
                </Tag>
              ))
            ) : (
              <Text type="secondary" style={{ fontSize: '12px' }}>No Generic</Text>
            )}
            {record.strength && (
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}>
                • {record.strength}
              </span>
            )}
          </div>
        </div>
      ),
      width: '25%',
    },
    {
      title: 'Category',
      dataIndex: 'categoryName',
      key: 'categoryName',
      render: (cat) => <Tag color="blue" style={{ borderRadius: '12px' }}>{cat || 'Uncategorized'}</Tag>,
    },
    {
      title: 'Purchase (৳)',
      dataIndex: 'purchasePrice',
      key: 'purchasePrice',
      render: (price) => `৳${price?.toFixed(2) || '0.00'}`,
    },
    {
      title: 'MRP / Sale (৳)',
      dataIndex: 'salePrice',
      key: 'salePrice',
      render: (price) => <span style={{ color: 'var(--success)', fontWeight: 600 }}>৳{price?.toFixed(2) || '0.00'}</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Edit Product">
            <Button type="text" icon={<Edit2 size={16} color="var(--primary-color)" />} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button type="text" danger icon={<Trash2 size={16} />} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  const filteredData = data.filter(item => 
    item.productName?.toLowerCase().includes(searchText.toLowerCase()) || 
    item.productCode?.toLowerCase().includes(searchText.toLowerCase()) ||
    item.genericName?.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-6)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.03em' }}>Medicines Inventory</Title>
          <Text style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', fontWeight: 500 }}>Manage pharmacy catalog, pricing, and master data.</Text>
        </div>
        <Link to="/product/create">
          <Button type="primary" size="large" icon={<Plus size={20} />} className="flex-center" style={{ gap: 'var(--space-2)', borderRadius: 'var(--radius-md)', height: '48px', fontWeight: 600 }}>
            Add Medicine
          </Button>
        </Link>
      </div>

      <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 0 }}>
        <div style={{ padding: 'var(--space-5)', borderBottom: '1px solid var(--border-color)', display: 'flex', gap: 'var(--space-4)', background: 'var(--primary-light)' }}>
          <Input 
            size="large" 
            placeholder="Search by Medicine Name, Brand or Code..." 
            prefix={<Search size={18} color="var(--text-muted)" />} 
            style={{ maxWidth: '480px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <Table 
          columns={columns} 
          dataSource={filteredData} 
          rowKey="productId"
          loading={loading}
          pagination={{ pageSize: 10, position: ['bottomCenter'] }}
          locale={{ emptyText: <div style={{ padding: 'var(--space-8) 0' }}><PackageSearch size={64} color="var(--border-color)" /><p style={{ color: 'var(--text-muted)', marginTop: 'var(--space-3)', fontWeight: 500 }}>No medicines found in catalog</p></div> }}
        />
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
