import React, { useState, useEffect } from 'react';
import { Layout, Menu } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Pill, Users, FileText, Settings, ShieldCheck, Box, BookOpen, Percent, Scaling, Store, Building, Dumbbell } from 'lucide-react';

const { Sider } = Layout;

const Sidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname.split('/')[1] || 'dashboard';
  
  // State to manage open submenus (Accordion behavior)
  const [openKeys, setOpenKeys] = useState([]);

  // Mapping to determine which submenu should be open based on the path
  const rootSubmenuKeys = ['sales-group', 'purchase-group', 'accounts', 'setup'];

  useEffect(() => {
    // Determine which submenu to open based on the current path
    const pathToKeyMap = {
      'sales': 'sales-group',
      'salesmaster': 'sales-group',
      'salesreturnmaster': 'sales-group',
      'purchase': 'purchase-group',
      'purchasereturnmaster': 'purchase-group',
      'ledger': 'accounts',
      'branch': 'setup',
      'company': 'setup',
      'tax': 'setup',
      'uom': 'setup',
      'category': 'setup',
      'strength': 'setup'
    };
    
    const parentKey = pathToKeyMap[currentPath];
    if (parentKey) {
      setOpenKeys([parentKey]);
    }
  }, [currentPath]);

  const onOpenChange = (keys) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    if (rootSubmenuKeys.indexOf(latestOpenKey) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  const menuItems = [
    { key: 'dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard', path: '/dashboard' },
    { 
      key: 'sales-group', 
      icon: <ShoppingCart size={18} />, 
      label: 'Sales Transaction',
      children: [
        { key: 'sales', label: 'Point of Sale (POS)', path: '/sales/create' },
        { key: 'salesmaster', label: 'Sales History', path: '/sales' },
        { key: 'salesreturnmaster', label: 'Sales Returns', path: '/salesreturnmaster' },
      ]
    },
    { 
      key: 'purchase-group', 
      icon: <Box size={18} />, 
      label: 'Purchase & Inventory',
      children: [
        { key: 'purchase-qty', label: 'Add New Purchase', path: '/purchase/create' },
        { key: 'purchase', label: 'Purchase History', path: '/purchase' },
        { key: 'purchasereturnmaster', label: 'Purchase Returns', path: '/purchasereturnmaster' },
        { key: 'batchstock', label: 'Stock / Inventory', path: '/batchstock' },
      ]
    },
    { key: 'product', icon: <Pill size={18} />, label: 'Medicines List', path: '/product' },
    { key: 'party', icon: <Users size={18} />, label: 'Customers / Suppliers', path: '/party' },
    { 
      key: 'accounts', 
      icon: <BookOpen size={18} />, 
      label: 'Accounting & Ledger',
      children: [
        { key: 'ledger', label: 'Daily Entry Ledger', path: '/accounts/ledger' },
      ]
    },
    { 
      key: 'setup', 
      icon: <Settings size={18} />, 
      label: 'Setup / Master Data',
      children: [
        { key: 'branch', icon: <Store size={14} />, label: 'Branch Management', path: '/branch' },
        { key: 'company', icon: <Building size={14} />, label: 'Company Profile', path: '/company' },
        { key: 'uom', icon: <Scaling size={14} />, label: 'UOM / Units', path: '/uom' },
        { key: 'category', icon: <Box size={14} />, label: 'Medicine Categories', path: '/category' },
        { key: 'strength', icon: <Dumbbell size={14} />, label: 'Medicine Strength', path: '/strength' },
        { key: 'tax', icon: <Percent size={14} />, label: 'Tax Configuration', path: '/tax' },
      ]
    },
    { key: 'reports', icon: <FileText size={18} />, label: 'Reports', path: '/reports' },
    { key: 'role', icon: <ShieldCheck size={18} />, label: 'User Roles & Access', path: '/role' },
  ];

  return (
    <Sider width={280} style={{ 
        minHeight: '100vh', 
        position: 'fixed', 
        left: 0, 
        top: 0, 
        bottom: 0, 
        background: 'var(--card-bg)',
        borderRight: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-md)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        zIndex: 100
    }}>
      <div style={{ height: 74, margin: 'var(--space-4) var(--space-5)', display: 'flex', alignItems: 'center', gap: 'var(--space-3)', borderBottom: '1px solid var(--border-color)', paddingBottom: 'var(--space-4)' }}>
        <div style={{ background: 'var(--primary-color)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 16px rgba(12, 99, 228, 0.2)' }}>
            <Pill size={24} color="white" />
        </div>
        <h2 style={{ color: 'var(--text-main)', margin: 0, fontWeight: 800, fontSize: '18px', letterSpacing: '-0.03em' }}>
            Medilogic<span style={{ color: 'var(--primary-color)' }}>Fontend</span> React
        </h2>
      </div>
      <Menu 
        mode="inline" 
        selectedKeys={[currentPath]}
        openKeys={openKeys}
        onOpenChange={onOpenChange}
        style={{ padding: '0 var(--space-3)', border: 'none', background: 'transparent' }}
      >
        {menuItems.map(item => (
          item.children ? (
            <Menu.SubMenu key={item.key} icon={React.cloneElement(item.icon, { size: 20 })} title={<span style={{ fontWeight: 600, fontSize: '14px' }}>{item.label}</span>}>
              {item.children.map(child => (
                <Menu.Item key={child.key} icon={child.icon && React.cloneElement(child.icon, { size: 16 })}>
                  <Link to={child.path} style={{ fontWeight: 500, fontSize: '13px' }}>{child.label}</Link>
                </Menu.Item>
              ))}
            </Menu.SubMenu>
          ) : (
            <Menu.Item key={item.key} icon={React.cloneElement(item.icon, { size: 20 })}>
              <Link to={item.path} style={{ fontWeight: 600, fontSize: '14px' }}>{item.label}</Link>
            </Menu.Item>
          )
        ))}
      </Menu>
    </Sider>
  );
};

export default Sidebar;