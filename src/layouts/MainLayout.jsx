import { Layout, Select, Space, Button, Tooltip, Input } from 'antd';
import { Outlet } from 'react-router-dom';
import { MapPin, LogOut, Search, Command, Sun, Moon, Store } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useBranch } from '../context/BranchContext';
import { useAuth } from '../context/AuthContext';

const { Content, Header } = Layout;
const { Option } = Select;

const MainLayout = ({ isDarkMode, toggleDarkMode }) => {
  const { branches, activeBranch, switchBranch } = useBranch();
  const { user, logout } = useAuth();

  return (
    <Layout style={{ minHeight: '100vh', background: 'var(--bg-color)' }}>
      <Sidebar />
      <Layout style={{ marginLeft: 280, background: 'transparent' }}>
        <Header className="glass-panel sticky-header" style={{ 
            height: '70px',
            margin: 'var(--space-4) var(--space-5) 0', 
            padding: '0 var(--space-5)', 
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)', flex: 1 }}>
             <div style={{ flex: 1, maxWidth: '480px' }}>
                <Input 
                    prefix={<Search size={18} color="var(--text-muted)" />}
                    suffix={<div style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)', padding: '2px var(--space-2)', borderRadius: '4px', fontSize: '10px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 700 }}><Command size={10} />K</div>}
                    placeholder="Search medicines, prescriptions or stock..."
                    style={{ 
                        borderRadius: 'var(--radius-md)', 
                        background: 'var(--bg-color)', 
                        border: '1px solid var(--border-color)', 
                        height: '42px',
                        fontSize: 'var(--font-md)',
                        color: 'var(--text-main)'
                    }}
                />
             </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
               <Tooltip title={isDarkMode ? "Switch to Light" : "Switch to Dark"}>
                  <Button 
                    type="text" 
                    className="flex-center"
                    icon={isDarkMode ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="var(--text-muted)" />} 
                    onClick={toggleDarkMode}
                    style={{ 
                        width: '40px', 
                        height: '40px', 
                        borderRadius: '12px', 
                        background: 'var(--bg-color)', 
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                  />
              </Tooltip>

               <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 'var(--space-2)',
                  background: 'var(--bg-color)', 
                  padding: '4px 12px', 
                  borderRadius: '12px', 
                  border: '1px solid var(--border-color)', 
                  height: '42px', 
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative'
               }}>
                  <MapPin size={16} color="var(--primary-color)" />
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '9px', fontWeight: 800, color: 'var(--primary-color)', textTransform: 'uppercase', letterSpacing: '0.05em', lineHeight: 1 }}>Pharmacy Branch</span>
                    <Select
                      value={activeBranch?.branchId}
                      onChange={(id) => switchBranch(branches.find(b => b.branchId === id))}
                      bordered={false}
                      placeholder="Select Branch"
                      loading={branches.length === 0}
                      style={{ width: 150, fontWeight: 700, color: 'var(--text-main)', fontSize: '13px', height: '20px' }}
                      dropdownStyle={{ borderRadius: 'var(--radius-md)', padding: 'var(--space-2)' }}
                    >
                      {branches.map(b => (
                          <Option key={b.branchId} value={b.branchId}>{b.branchName}</Option>
                      ))}
                    </Select>
                  </div>
              </div>
              
               <div className="flex-center" style={{ gap: 'var(--space-3)', paddingLeft: 'var(--space-3)', borderLeft: '1px solid var(--border-color)' }}>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, fontSize: 'var(--font-sm)', color: 'var(--text-main)' }}>{user?.userName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>{user?.roles?.[0] || 'Member'}</div>
                </div>
                <div className="flex-center aspect-square" style={{ width: '36px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', fontWeight: 600, fontSize: 'var(--font-md)' }}>
                    {user?.userName?.charAt(0).toUpperCase()}
                </div>
                <Tooltip title="Logout">
                    <Button 
                        type="text" 
                        danger 
                        className="flex-center"
                        icon={<LogOut size={20} />} 
                        onClick={logout}
                    />
                </Tooltip>
               </div>
          </div>
        </Header>
        <Content style={{ margin: '24px', minHeight: 280, display: 'flex', flexDirection: 'column' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;