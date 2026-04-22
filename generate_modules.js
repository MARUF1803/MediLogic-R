import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const models = [
  'AssignRole', 'BatchStock', 'Branch', 'Category', 'Company',
  'Party', 'Product', 'ProductMaster', 'PurchaseDetail', 'PurchaseMaster',
  'PurchaseReturnDetail', 'PurchaseReturnMaster', 'Role', 'SalesDetail',
  'SalesMaster', 'SalesReturnDetail', 'SalesReturnMaster', 'Tax', 'Uom',
  'User', 'UserRefreshToken'
];

const basePath = path.join(__dirname, 'src', 'modules');

if (!fs.existsSync(basePath)) {
  fs.mkdirSync(basePath, { recursive: true });
}

models.forEach(model => {
  const modelDir = path.join(basePath, model);
  if (!fs.existsSync(modelDir)) {
    fs.mkdirSync(modelDir, { recursive: true });
  }

  const componentContent = `import React, { useEffect, useState } from 'react';
import apiClient from '../../api/apiClient';
import GenericTable from '../../components/GenericTable';

export default function ${model}List() {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await apiClient.get('/${model}');
        setData(response.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 mt-4 h-full flex flex-col">
      <GenericTable title="${model} Management" data={data} isLoading={isLoading} />
    </div>
  );
}
`;

  fs.writeFileSync(path.join(modelDir, 'List.jsx'), componentContent.trim());
});

console.log('Successfully generated models');
