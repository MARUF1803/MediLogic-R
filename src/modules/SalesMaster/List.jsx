import React, { useState, useEffect } from 'react';
import { Button, Table, Card, Space, Tag, message, Typography } from 'antd';
import { Plus, Printer, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;

export default function SalesMasterList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await apiClient.get('/Sales');
      setData(res.data);
    } catch (err) {
      console.error(err);
      message.error('Failed to load sales history');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async (salesId, invoiceNo) => {
    try {
      message.loading({ content: 'Generating PDF...', key: 'download', duration: 0 });
      const res = await apiClient.get(`/Report/DownloadInvoice/${salesId}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Invoice_${invoiceNo}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      message.success({ content: 'Invoice downloaded!', key: 'download' });
    } catch (err) {
      console.error(err);
      message.error({ content: 'Failed to download invoice', key: 'download' });
    }
  };

  const columns = [
    {
      title: 'Invoice No',
      dataIndex: 'invoiceNo',
      key: 'invoiceNo',
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    {
      title: 'Date',
      dataIndex: 'salesDate',
      key: 'salesDate',
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Customer',
      dataIndex: ['party', 'fullName'],
      key: 'customer',
      render: (text) => text || 'Walking Customer'
    },
    {
      title: 'Total Amount',
      dataIndex: 'netAmount',
      key: 'netAmount',
      align: 'right',
      render: (val) => <Text strong>৳ {val?.toLocaleString()}</Text>
    },
    {
      title: 'Action',
      key: 'action',
      align: 'center',
      render: (_, record) => (
        <Space>
          <Button 
            type="primary" 
            ghost 
            icon={<Printer size={16} />} 
            onClick={() => handleDownloadInvoice(record.salesId, record.invoiceNo)}
          >
            Invoice
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <Title level={3} style={{ margin: 0, fontWeight: 700, color: 'var(--text-main)' }}>Sales History</Title>
          <Text style={{ color: 'var(--text-muted)' }}>List of all completed pharmacy sales.</Text>
        </div>
        <Link to="/sales/create">
          <Button type="primary" size="large" icon={<Plus size={18} />}>
            Create Sale POS
          </Button>
        </Link>
      </div>

      <Card className="glass-panel" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={data} 
          rowKey="salesId" 
          loading={loading}
          pagination={{ pageSize: 12 }}
          bordered={false}
        />
      </Card>
    </div>
  );
}
