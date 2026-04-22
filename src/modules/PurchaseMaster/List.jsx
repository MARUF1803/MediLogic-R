import React from 'react';
import { Button } from 'antd';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import GenericTable from '../../components/GenericTable';

export default function PurchaseMasterList() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mt-4 h-full flex flex-col p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-slate-800">Purchase Management</h2>
        <Link to="/purchase/create">
          <Button type="primary" size="large" icon={<Plus size={18} />} className="flex items-center gap-2">
            Create Purchase
          </Button>
        </Link>
      </div>
      <GenericTable title="Purchase Management" moduleName="Purchase" />
    </div>
  );
}

