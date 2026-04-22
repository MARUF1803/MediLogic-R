import React from 'react';

import GenericTable from '../../components/GenericTable';

export default function TaxList() {


  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mt-4 h-full flex flex-col">
      <GenericTable title="Tax Management" moduleName="Tax" onCreate="/tax/create" />
    </div>
  );
}

