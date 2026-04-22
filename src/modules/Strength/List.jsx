import React from 'react';
import GenericTable from '../../components/GenericTable';

export default function StrengthList() {
  return (
    <div className="mt-4 h-full flex flex-col">
      <GenericTable 
        title="Medicine Strength Master" 
        moduleName="Strength" 
        onCreate="/strength/create" 
      />
    </div>
  );
}
