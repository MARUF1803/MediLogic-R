import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../api/apiClient';

const BranchContext = createContext();

export const BranchProvider = ({ children }) => {
  const [branches, setBranches] = useState([]);
  const [activeBranch, setActiveBranch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await apiClient.get('Branch');
      setBranches(res.data);
      
      // Load saved branch or default to first
      const savedBranchId = localStorage.getItem('activeBranchId');
      if (savedBranchId) {
        const found = res.data.find(b => b.branchId === parseInt(savedBranchId));
        if (found) setActiveBranch(found);
        else setActiveBranch(res.data[0]);
      } else if (res.data.length > 0) {
        setActiveBranch(res.data[0]);
      }
      console.error('Failed to fetch branches', err);
      message.error('Connectivity Error: Could not load branches from backend. Please ensure the server is running on port 5097.');
    } finally {
      setLoading(false);
    }
  };

  const switchBranch = (branch) => {
    setActiveBranch(branch);
    localStorage.setItem('activeBranchId', branch.branchId);
    // Reload page to ensure all components refresh with new branch data
    window.location.reload();
  };

  return (
    <BranchContext.Provider value={{ branches, activeBranch, switchBranch, loading }}>
        {children}
    </BranchContext.Provider>
  );
};

export const useBranch = () => useContext(BranchContext);
