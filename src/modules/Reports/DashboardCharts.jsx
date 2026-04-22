import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { Card, Typography } from 'antd';

const { Title, Text } = Typography;

const COLORS = ['#0c63e4', '#0ea5e9', '#38bdf8', '#22c55e', '#f59e0b'];

export default function DashboardCharts({ salesTrend, topProducts }) {
  return (
    <div style={{ marginTop: '24px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        
        {/* Sales Performance Area Table */}
        <Card className="glass-panel" bodyStyle={{ padding: '24px' }} title={<Title level={4} style={{ margin: 0 }}>Sales Performance (Last 30 Days)</Title>}>
            <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesTrend}>
                        <defs>
                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--primary-color)" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="var(--primary-color)" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                        <XAxis 
                            dataKey="date" 
                            tickFormatter={(str) => new Date(str).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                        />
                        <YAxis 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                            tickFormatter={(val) => `৳${val/1000}k`}
                        />
                        <Tooltip 
                            contentStyle={{ 
                                borderRadius: '12px', 
                                border: '1px solid var(--border-color)', 
                                background: 'var(--card-bg)',
                                backdropFilter: 'blur(8px)',
                                boxShadow: 'var(--shadow-md)',
                                color: 'var(--text-main)'
                            }}
                            itemStyle={{ color: 'var(--primary-color)' }}
                            formatter={(val) => [`৳${val.toLocaleString()}`, 'Revenue']}
                        />
                        <Area 
                            type="monotone" 
                            dataKey="amount" 
                            stroke="var(--primary-color)" 
                            strokeWidth={3}
                            fillOpacity={1} 
                            fill="url(#colorAmount)" 
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </Card>

        {/* Top Products Bar Chart */}
        <Card className="glass-panel" bodyStyle={{ padding: '24px' }} title={<Title level={4} style={{ margin: 0 }}>Top Selling Medicines</Title>}>
            <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topProducts} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-color)" />
                        <XAxis type="number" axisLine={false} tickLine={false} hide />
                        <YAxis 
                            dataKey="productName" 
                            type="category" 
                            axisLine={false} 
                            tickLine={false}
                            width={120}
                            tick={{ fill: 'var(--text-main)', fontSize: 12, fontWeight: 500 }}
                        />
                        <Tooltip 
                            cursor={{ fill: 'var(--bg-color)', opacity: 0.5 }}
                            contentStyle={{ 
                                borderRadius: '12px', 
                                border: '1px solid var(--border-color)', 
                                background: 'var(--card-bg)',
                                backdropFilter: 'blur(8px)',
                                boxShadow: 'var(--shadow-md)',
                                color: 'var(--text-main)'
                            }}
                        />
                        <Bar dataKey="totalRevenue" radius={[0, 4, 4, 0]} barSize={24}>
                            {topProducts?.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </Card>

      </div>
    </div>
  );
}
