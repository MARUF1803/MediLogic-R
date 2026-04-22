import React from 'react';

import GenericTable from '../../components/GenericTable';

export default function UomList() {


  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mt-4 h-full flex flex-col">
      <GenericTable title="UOM Management" moduleName="Uom" onCreate="/uom/create" />
    </div>
  );
}
