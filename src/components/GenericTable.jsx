import React, { useEffect, useState } from 'react';
import { Table, Card, message, Skeleton, Button } from 'antd';
import apiClient from '../api/apiClient';

import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const GenericTable = ({ moduleName, onCreate }) => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // dynamic endpoint call: e.g., /api/Product
        const response = await apiClient.get(`${moduleName}`);
        setData(response.data);
      } catch (error) {
        console.error(`Error fetching ${moduleName}:`, error);
        message.error(`Failed to load ${moduleName} data`);
      } finally {
        setLoading(false);
      }
    };

    if (moduleName) {
      fetchData();
    }
  }, [moduleName]);

  // Generate columns dynamically based on data keys, skipping complex objects
  const columns = data.length > 0 
    ? Object.keys(data[0])
        .filter(key => typeof data[0][key] !== 'object' && !Array.isArray(data[0][key]))
        .map(key => ({
          title: key.charAt(0).toUpperCase() + key.slice(1),
          dataIndex: key,
          key: key,
          sorter: (a, b) => (typeof a[key] === 'number' ? a[key] - b[key] : String(a[key] || '').localeCompare(String(b[key] || ''))),
        }))
    : [];

  return (
    <Card 
        className="glass-panel"
        title={<span style={{ fontWeight: 700, fontSize: 'var(--font-lg)', color: 'var(--text-main)' }}>{moduleName.toUpperCase()} Overview</span>} 
        extra={
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <span className="text-muted" style={{ fontSize: 'var(--font-sm)', fontWeight: 500 }}>Total Records: {data.length}</span>
            {onCreate && (
              <Button 
                type="primary" 
                icon={<Plus size={16} />} 
                onClick={() => navigate(onCreate)}
                style={{ borderRadius: '8px', fontWeight: 600 }}
              >
                Add New
              </Button>
            )}
          </div>
        }
        style={{ border: 'none', background: 'transparent' }}
    >
      <Table 
        dataSource={data} 
        columns={columns} 
        rowKey={(record) => {
          const idKey = Object.keys(record).find(k => k.toLowerCase().includes('id'));
          return idKey ? record[idKey] : record.id;
        }} 
        loading={loading}
        pagination={{ 
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Total ${total} items`
        }}
        scroll={{ x: 'max-content' }}
        style={{ marginTop: 'var(--space-2)' }}
      />
    </Card>
  );
};

export default GenericTable;