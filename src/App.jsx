import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';

// Import all generated modules dynamically
import AssignRoleList from './modules/AssignRole/List';
import BatchStockList from './modules/BatchStock/List';
import BranchList from './modules/Branch/List';
import CreateBranch from './modules/Branch/Create';
import CategoryList from './modules/Category/List';
import CreateCategory from './modules/Category/Create';
import CompanyList from './modules/Company/List';
import CreateCompany from './modules/Company/Create';
import PartyList from './modules/Party/List';
import CreateParty from './modules/Party/Create';
import ProductList from './modules/Product/List';
import CreateProduct from './modules/Product/Create';
import ProductMasterList from './modules/ProductMaster/List';
import PurchaseDetailList from './modules/PurchaseDetail/List';
import PurchaseMasterList from './modules/PurchaseMaster/List';
import CreatePurchase from './modules/PurchaseMaster/Create';
import PurchaseReturnDetailList from './modules/PurchaseReturnDetail/List';
import PurchaseReturnMasterList from './modules/PurchaseReturnMaster/List';
import CreatePurchaseReturn from './modules/PurchaseReturnMaster/Create';
import RoleList from './modules/Role/List';
import SalesDetailList from './modules/SalesDetail/List';
import SalesMasterList from './modules/SalesMaster/List';
import CreateSale from './modules/SalesMaster/Create';
import SalesReturnDetailList from './modules/SalesReturnDetail/List';
import SalesReturnMasterList from './modules/SalesReturnMaster/List';
import CreateSalesReturn from './modules/SalesReturnMaster/Create';
import TaxList from './modules/Tax/List';
import CreateTax from './modules/Tax/Create';
import UomList from './modules/Uom/List';
import CreateUom from './modules/Uom/Create';
import UserList from './modules/User/List';
import UserRefreshTokenList from './modules/UserRefreshToken/List';
import StrengthList from './modules/Strength/List';
import CreateStrength from './modules/Strength/Create';
import LedgerList from './modules/Accounts/List';
import ReportDashboard from './modules/Reports/ReportDashboard';

import { ConfigProvider, theme as antdTheme } from 'antd';
import { BranchProvider } from './context/BranchContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './modules/Auth/Login';

function App() {
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
           (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  React.useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: '#0c63e4',
          borderRadius: 12,
          fontFamily: "'Inter', sans-serif",
          fontSize: 14,
          colorBgContainer: isDarkMode ? '#1e293b' : '#ffffff',
          colorBgLayout: isDarkMode ? '#0f172a' : '#f8fafc',
          colorText: isDarkMode ? '#f8fafc' : '#0f172a',
          colorTextSecondary: isDarkMode ? '#94a3b8' : '#64748b',
        },
        components: {
          Button: {
            controlHeight: 40,
            fontWeight: 600,
            borderRadius: 10,
          },
          Table: {
            headerBg: isDarkMode ? 'rgba(30, 41, 59, 0.5)' : '#f8fafc',
            headerColor: isDarkMode ? '#94a3b8' : '#475569',
            headerBorderRadius: 12,
            cellPaddingBlock: 16,
            fontSize: 14,
          },
          Card: {
            borderRadiusLG: 16,
          }
        },
      }}
    >
      <AuthProvider>
        <BranchProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/" element={<MainLayout isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} />}>
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  
                  {/* Dashboard & Reporting */}
                  <Route path="dashboard" element={<ReportDashboard />} />
                  <Route path="reports" element={<ReportDashboard />} />
                  <Route path="accounts/ledger" element={<LedgerList />} />
                  
                  {/* Dashboard Modules Routes */}
                  <Route path="assignrole" element={<AssignRoleList />} />
                  <Route path="batchstock" element={<BatchStockList />} />
                  <Route path="branch" element={<BranchList />} />
                  <Route path="branch/create" element={<CreateBranch />} />
                  <Route path="category" element={<CategoryList />} />
                  <Route path="category/create" element={<CreateCategory />} />
                  <Route path="company" element={<CompanyList />} />
                  <Route path="company/create" element={<CreateCompany />} />
                  <Route path="party" element={<PartyList />} />
                  <Route path="party/create" element={<CreateParty />} />
                  <Route path="product" element={<ProductList />} />
                  <Route path="product/create" element={<CreateProduct />} />
                  <Route path="productmaster" element={<ProductMasterList />} />
                  <Route path="purchasedetail" element={<PurchaseDetailList />} />
                  <Route path="purchasemaster" element={<PurchaseMasterList />} />
                  <Route path="purchase" element={<PurchaseMasterList />} />
                  <Route path="purchase/create" element={<CreatePurchase />} />
                  <Route path="purchasereturndetail" element={<PurchaseReturnDetailList />} />
                  <Route path="purchasereturnmaster" element={<PurchaseReturnMasterList />} />
                  <Route path="purchasereturnmaster/create" element={<CreatePurchaseReturn />} />
                  <Route path="role" element={<RoleList />} />
                  <Route path="salesdetail" element={<SalesDetailList />} />
                  <Route path="salesmaster" element={<SalesMasterList />} />
                  <Route path="sales" element={<SalesMasterList />} />
                  <Route path="sales/create" element={<CreateSale />} />
                  <Route path="salesreturndetail" element={<SalesReturnDetailList />} />
                  <Route path="salesreturnmaster" element={<SalesReturnMasterList />} />
                  <Route path="salesreturnmaster/create" element={<CreateSalesReturn />} />
                  <Route path="tax" element={<TaxList />} />
                  <Route path="tax/create" element={<CreateTax />} />
                  <Route path="uom" element={<UomList />} />
                  <Route path="uom/create" element={<CreateUom />} />
                  <Route path="strength" element={<StrengthList />} />
                  <Route path="strength/create" element={<CreateStrength />} />
                  <Route path="user" element={<UserList />} />
                  <Route path="userrefreshtoken" element={<UserRefreshTokenList />} />
                </Route>
              </Route>
              
              {/* Fallback */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </BranchProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
