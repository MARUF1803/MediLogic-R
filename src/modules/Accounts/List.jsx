import React, { useEffect, useState } from 'react';
import { Card, Table, Tag, Typography, Space, Input, Select, Row, Col, Statistic } from 'antd';
import { BookOpen, Search, User, Filter, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import apiClient from '../../api/apiClient';

const { Title, Text } = Typography;
const { Option } = Select;

export default function LedgerList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [parties, setParties] = useState([]);
  const [selectedParty, setSelectedParty] = useState(null);

  useEffect(() => {
    fetchParties();
    fetchLedger();
  }, []);

  const fetchParties = async () => {
    try {
      const res = await apiClient.get('/Party');
      setParties(res.data);
    } catch (err) {
      console.error('Failed to fetch parties', err);
    }
  };

  const fetchLedger = async (partyId = null) => {
    setLoading(true);
    try {
      const endpoint = partyId ? `/Report/PartyLedger/${partyId}` : '/Report/FullLedger';
      const res = await apiClient.get(endpoint);
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch ledger', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePartyChange = (value) => {
    setSelectedParty(value);
    fetchLedger(value);
  };

  const totalDebit = data.reduce((sum, item) => sum + (item.debit || 0), 0);
  const totalCredit = data.reduce((sum, item) => sum + (item.credit || 0), 0);
  const balance = totalDebit - totalCredit;

  const columns = [
    {
      title: 'Date',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      render: (date) => new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      title: 'Type',
      dataIndex: 'transactionType',
      key: 'transactionType',
      render: (type) => (
        <Tag color={type === 'Sale' ? 'blue' : type === 'Purchase' ? 'orange' : 'purple'}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Reference',
      dataIndex: 'referenceNo',
      key: 'referenceNo',
      render: (text) => <Text code>{text}</Text>,
    },
    {
      title: 'Party',
      key: 'party',
      render: (_, record) => record.party?.fullName || (selectedParty ? parties.find(p => p.partyId === selectedParty)?.fullName : 'N/A'),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Debit (+)',
      dataIndex: 'debit',
      key: 'debit',
      align: 'right',
      render: (val) => val > 0 ? <Text type="danger" strong>+ {val.toLocaleString()}</Text> : '-',
    },
    {
      title: 'Credit (-)',
      dataIndex: 'credit',
      key: 'credit',
      align: 'right',
      render: (val) => val > 0 ? <Text type="success" strong>- {val.toLocaleString()}</Text> : '-',
    },
  ];

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={3} style={{ margin: 0, fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
          <BookOpen size={28} color="var(--primary-color)" /> Account Ledger
        </Title>
        <Text style={{ color: 'var(--text-muted)' }}>Financial history and transaction logs for all parties.</Text>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} md={8}>
          <Card className="glass-panel">
            <Statistic 
              title="Net Receivable / Payable" 
              value={Math.abs(balance)} 
              precision={2}
              prefix={balance >= 0 ? <ArrowUpRight color="var(--danger)" /> : <ArrowDownLeft color="var(--success)" />}
              suffix="BDT"
              valueStyle={{ color: balance >= 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}
            />
            <Text size="small" type="secondary">{balance >= 0 ? 'Total Outstanding from Customers' : 'Total Payable to Suppliers'}</Text>
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Card className="glass-panel">
            <Space size="large" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div style={{ flex: 1 }}>
                <Text strong style={{ display: 'block', marginBottom: '8px' }}>Filter by Party</Text>
                <Select
                  showSearch
                  placeholder="Select a customer or supplier"
                  style={{ width: '100%', maxWidth: '400px' }}
                  onChange={handlePartyChange}
                  allowClear
                  onClear={() => fetchLedger()}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {parties.map(p => (
                    <Option key={p.partyId} value={p.partyId}>{p.fullName} ({p.partyType})</Option>
                  ))}
                </Select>
              </div>
              <Space direction="vertical" align="end">
                <Text type="secondary">Total Debit: <Text strong type="danger">{totalDebit.toLocaleString()}</Text></Text>
                <Text type="secondary">Total Credit: <Text strong type="success">{totalCredit.toLocaleString()}</Text></Text>
              </Space>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card className="glass-panel" bodyStyle={{ padding: 0 }}>
        <Table 
          columns={columns} 
          dataSource={data} 
          rowKey="ledgerId"
          loading={loading}
          pagination={{ pageSize: 15 }}
          bordered={false}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={5} align="right">
                  <Text strong>Current Page Total:</Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <Text strong type="danger">{data.reduce((s, i) => s + (i.debit || 0), 0).toLocaleString()}</Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right">
                  <Text strong type="success">{data.reduce((s, i) => s + (i.credit || 0), 0).toLocaleString()}</Text>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      </Card>
    </div>
  );
}
