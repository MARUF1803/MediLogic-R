import React, { useEffect, useState } from 'react';
import { Card, Table, Typography, Row, Col, Statistic, Progress, Space, Button, Tag, message, Skeleton } from 'antd';
import { FileText, TrendingUp, Package, Wallet, Users, Download, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import apiClient from '../../api/apiClient';
import DashboardCharts from './DashboardCharts';

const { Title, Text } = Typography;

export default function ReportDashboard() {
  const [stats, setStats] = useState({});
  const [expiryStats, setExpiryStats] = useState({});
  const [salesTrend, setSalesTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, stockRes, expiryRes, trendRes, topRes] = await Promise.all([
        apiClient.get('/Report/DashboardStats'),
        apiClient.get('/Report/StockReport'),
        apiClient.get('/BatchStock/GetExpiryAlerts'),
        apiClient.get('/Report/SalesTrend'),
        apiClient.get('/Report/TopProducts')
      ]);
      setStats(statsRes.data);
      setStockData(stockRes.data);
      setExpiryStats(expiryRes.data);
      setSalesTrend(trendRes.data);
      setTopProducts(topRes.data);
    } catch (err) {
      console.error('Failed to fetch report data', err);
    } finally {
      setLoading(false);
    }
  };

  const stockColumns = [
    {
      title: 'Product',
      dataIndex: 'productName',
      key: 'productName',
      render: (text, record) => (
        <div>
          <Text strong>{text}</Text>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{record.productCode}</div>
        </div>
      )
    },
    {
      title: 'Qty in Stock',
      dataIndex: 'totalStock',
      key: 'totalStock',
      align: 'right',
      render: (val) => <Text strong color={val < 50 ? 'red' : 'inherit'}>{val.toLocaleString()}</Text>
    },
    {
      title: 'Purchase Value',
      dataIndex: 'vauleAtPurchasePrice',
      key: 'vauleAtPurchasePrice',
      align: 'right',
      render: (val) => val.toLocaleString()
    },
    {
      title: 'Potential Sale (MRP)',
      dataIndex: 'valueAtMrp',
      key: 'valueAtMrp',
      align: 'right',
      render: (val) => <Text type="success">{val.toLocaleString()}</Text>
    },
    {
        title: 'Status',
        key: 'status',
        render: (_, record) => {
            const percent = Math.min((record.totalStock / 500) * 100, 100);
            return <Progress percent={percent} size="small" status={record.totalStock < 50 ? 'exception' : 'active'} showInfo={false} />
        }
    }
  ];

  const handleDownloadStockPdf = async () => {
    try {
      message.loading({ content: 'Generating Stock Report...', key: 'stock-pdf', duration: 0 });
      const res = await apiClient.get('/Report/DownloadStockPdf', {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Stock_Valuation_Report.pdf');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      message.success({ content: 'Report downloaded!', key: 'stock-pdf' });
    } catch (err) {
      console.error(err);
      message.error({ content: 'Failed to download report', key: 'stock-pdf' });
    }
  };

  return (
    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <div className="flex-between" style={{ marginBottom: 'var(--space-6)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 'var(--space-3)', color: 'var(--text-main)', letterSpacing: '-0.03em' }}>
            <FileText size={32} color="var(--primary-color)" /> Reporting Insights
          </Title>
          <Text style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)', fontWeight: 500 }}>Real-time business performance and inventory analytics.</Text>
        </div>
        <Button 
            icon={<Download size={18} />} 
            size="large" 
            onClick={handleDownloadStockPdf}
            className="flex-center"
            style={{ borderRadius: 'var(--radius-md)', fontWeight: 600, gap: 'var(--space-2)' }}
        >
            Download Stock PDF
        </Button>
      </div>

      <Skeleton loading={loading} active paragraph={{ rows: 2 }}>
        <Row gutter={[24, 24]} style={{ marginBottom: 'var(--space-6)' }}>
            <Col xs={24} sm={12} lg={6}>
            <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 'var(--space-5)' }}>
                <Statistic 
                title={<Space style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: 'var(--font-xs)', letterSpacing: '0.01em' }}><TrendingUp size={14} /> Total Sales</Space>}
                value={stats.totalSales}
                prefix={<span style={{ marginRight: '4px', opacity: 0.8 }}>৳</span>}
                valueStyle={{ color: 'var(--primary-color)', fontWeight: 800, fontSize: 'var(--font-2xl)', letterSpacing: '-0.02em' }}
                />
                <div style={{ marginTop: 'var(--space-2)' }}>
                    <Tag className="flex-center" style={{ border: 'none', background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', borderRadius: '6px', padding: '2px 8px', width: 'fit-content', gap: '4px' }}>
                        <ArrowUpRight size={12} /> +12.5%
                    </Tag>
                </div>
            </Card>
            </Col>
            {/* ... other statistic cards ... */}
            <Col xs={24} sm={12} lg={6}>
            <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 'var(--space-5)' }}>
                <Statistic 
                title={<Space style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: 'var(--font-xs)', letterSpacing: '0.01em' }}><Package size={14} /> Stock Value</Space>}
                value={stats.totalStockValue}
                prefix={<span style={{ marginRight: '4px', opacity: 0.8 }}>৳</span>}
                valueStyle={{ fontWeight: 800, color: 'var(--text-main)', fontSize: 'var(--font-2xl)', letterSpacing: '-0.02em' }}
                />
                <Text style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', fontWeight: 500 }}>Total inventory asset value</Text>
            </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
            <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 'var(--space-5)' }}>
                <Statistic 
                title={<Space style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: 'var(--font-xs)', letterSpacing: '0.01em' }}><Wallet size={14} /> Total Purchases</Space>}
                value={stats.totalPurchases}
                prefix={<span style={{ marginRight: '4px', opacity: 0.8 }}>৳</span>}
                valueStyle={{ color: 'var(--danger)', fontWeight: 800, fontSize: 'var(--font-2xl)', letterSpacing: '-0.02em' }}
                />
                <div style={{ marginTop: 'var(--space-2)' }}>
                    <Tag className="flex-center" style={{ border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: '6px', padding: '2px 8px', width: 'fit-content', gap: '4px' }}>
                        <ArrowDownRight size={12} /> -2.4%
                    </Tag>
                </div>
            </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
            <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 'var(--space-5)' }}>
                <Statistic 
                title={<Space style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: 'var(--font-xs)', letterSpacing: '0.01em' }}><Users size={14} /> Active Parties</Space>}
                value={stats.activeParties}
                valueStyle={{ fontWeight: 800, color: 'var(--text-main)', fontSize: 'var(--font-2xl)', letterSpacing: '-0.02em' }}
                />
                <Text style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', fontWeight: 500 }}>Customers & suppliers</Text>
            </Card>
            </Col>
        </Row>
      </Skeleton>

      <Skeleton loading={loading} active paragraph={{ rows: 6 }}>
        <Row gutter={[24, 24]} style={{ marginBottom: 'var(--space-6)' }}>
          <Col xs={24} lg={8}>
            <Card className="glass-panel overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--primary-color) 0%, #004ab0 100%)', color: 'white', border: 'none' }} bodyStyle={{ padding: 'var(--space-5)' }}>
              <Statistic 
                title={<Space style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 600, fontSize: 'var(--font-xs)', letterSpacing: '0.05em' }}><Activity size={14} /> Gross Profit</Space>}
                value={stats.grossProfit}
                prefix={<span style={{ marginRight: '4px', opacity: 0.9 }}>৳</span>}
                valueStyle={{ color: 'white', fontWeight: 800, fontSize: 'var(--font-3xl)', letterSpacing: '-0.02em', lineHeight: 1 }}
              />
              <div style={{ marginTop: 'var(--space-3)', padding: '6px 12px', background: 'rgba(255,255,255,0.15)', borderRadius: '8px', display: 'inline-block', backdropFilter: 'blur(4px)' }}>
                  <Text style={{ color: 'white', fontSize: 'var(--font-sm)', fontWeight: 600 }}>Margin: <b>{(stats.profitMargin || 0).toFixed(1)}%</b></Text>
              </div>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 'var(--space-5)' }}>
              <Statistic 
                title={<Space style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: 'var(--font-xs)', letterSpacing: '0.05em' }}><Wallet size={14} /> Cost of Goods (COGS)</Space>}
                value={stats.totalCogs}
                prefix={<span style={{ marginRight: '4px', opacity: 0.8 }}>৳</span>}
                valueStyle={{ fontWeight: 800, color: 'var(--text-main)', fontSize: 'var(--font-2xl)', letterSpacing: '-0.02em' }}
              />
              <Text style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', fontWeight: 500 }}>Operational cost of inventory sold</Text>
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card className="glass-panel overflow-hidden" bodyStyle={{ padding: 'var(--space-5)' }}>
              <div className="flex-between" style={{ height: '100%' }}>
                  <div>
                      <Text style={{ fontSize: 'var(--font-xs)', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.01em' }}>Performance Index</Text>
                      <div style={{ marginTop: 'var(--space-1)' }}>
                          <Title level={3} style={{ margin: 0, fontWeight: 800, letterSpacing: '-0.02em' }}>Efficiency: High</Title>
                      </div>
                  </div>
                  <Progress 
                      type="dashboard" 
                      percent={Math.round(stats.profitMargin * 3) || 75} 
                      size={64} 
                      strokeWidth={10}
                      strokeColor={{ '0%': 'var(--primary-color)', '100%': 'var(--success)' }} 
                  />
              </div>
            </Card>
          </Col>
        </Row>
        <DashboardCharts salesTrend={salesTrend} topProducts={topProducts} />
      </Skeleton>

      <Row gutter={[24, 24]} style={{ marginTop: 'var(--space-5)' }}>
        <Col xs={24} lg={16}>
          <Card title={<span style={{ fontWeight: 700, letterSpacing: '-0.01em' }}>Inventory Valuation Report</span>} className="glass-panel" bodyStyle={{ padding: 0 }}>
            <Table 
              columns={stockColumns} 
              dataSource={stockData} 
              rowKey="productId"
              loading={loading}
              pagination={{ pageSize: 8 }}
              bordered={false}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title={<span style={{ fontWeight: 700, letterSpacing: '-0.01em' }}>Inventory Alerts</span>} 
            className="glass-panel"
            bodyStyle={{ padding: 'var(--space-5)' }}
          >
            <div style={{ marginBottom: 'var(--space-5)' }}>
                <div className="flex-between" style={{ marginBottom: 'var(--space-2)' }}>
                    <Text strong style={{ color: 'var(--text-main)', fontSize: 'var(--font-sm)' }}>High Expiry Risk (30 Days)</Text>
                    <Tag color="error" style={{ borderRadius: '4px', border: 'none', fontWeight: 700 }}>{expiryStats.highRiskCount || 0} Items</Tag>
                </div>
                <Progress percent={Math.min((expiryStats.highRiskCount / 10) * 100, 100)} strokeColor="var(--danger)" showInfo={false} strokeWidth={8} />
                <div style={{ marginTop: 'var(--space-1)' }}>
                    <Text className="text-xs" style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Potential Loss: ৳ {expiryStats.highRiskValue?.toLocaleString() || 0}</Text>
                </div>
            </div>
            
            <div style={{ marginBottom: 'var(--space-5)' }}>
                <div className="flex-between" style={{ marginBottom: 'var(--space-2)' }}>
                    <Text strong style={{ color: 'var(--text-main)', fontSize: 'var(--font-sm)' }}>Medium Risk (60 Days)</Text>
                    <Tag color="warning" style={{ borderRadius: '4px', border: 'none', fontWeight: 700 }}>{expiryStats.mediumRiskCount || 0} Items</Tag>
                </div>
                <Progress percent={Math.min((expiryStats.mediumRiskCount / 20) * 100, 100)} strokeColor="var(--warning)" showInfo={false} strokeWidth={8} />
            </div>

            <Card style={{ background: 'var(--primary-light)', border: '1px solid var(--border-color)', marginTop: 'var(--space-2)', borderRadius: '12px' }} bodyStyle={{ padding: 'var(--space-4)' }}>
                <Text strong style={{ fontSize: 'var(--font-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--primary-color)', letterSpacing: '0.01em' }}>
                    <Activity size={14} /> Action Strategy
                </Text>
                <div style={{ marginTop: 'var(--space-1)' }}>
                    <Text style={{ color: 'var(--text-main)', fontSize: 'var(--font-sm)', lineHeight: '1.4' }}>
                        Create returns for <b>{expiryStats.highRiskCount || 0} items</b> promptly or initiate clearance sales.
                    </Text>
                </div>
            </Card>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
