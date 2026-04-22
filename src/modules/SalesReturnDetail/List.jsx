import React from 'react';

import GenericTable from '../../components/GenericTable';

export default function SalesReturnDetailList() {


  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mt-4 h-full flex flex-col">
      <GenericTable title="SalesReturnDetail Management" moduleName="SalesReturnDetail" />
    </div>
  );
}

