import React, { useState } from 'react';
import Table from '../Table/Table';
import { SalaryRule } from '../../../services/salaryRuleApiService';
import SalaryRuleForm from '../SalaryRuleForm/SalaryRuleForm';
import './SalaryRuleTable.scss';

interface SalaryRuleTableProps {
  data: SalaryRule[];
  loading?: boolean;
  className?: string;
  onSalaryRuleCreated?: () => void;
  onSalaryRuleUpdated?: () => void;
}

const SalaryRuleTable: React.FC<SalaryRuleTableProps> = ({ 
  data, 
  loading = false, 
  className = '',
  onSalaryRuleCreated,
  onSalaryRuleUpdated
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSalaryRuleId, setSelectedSalaryRuleId] = useState<number | null>(null);

  const handleCreateNew = () => {
    setSelectedSalaryRuleId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (salaryRuleId: number) => {
    console.log('Edit button clicked for salary rule ID:', salaryRuleId);
    setSelectedSalaryRuleId(salaryRuleId);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedSalaryRuleId(null);
  };

  const handleSalaryRuleCreated = () => {
    onSalaryRuleCreated?.();
    handleFormClose();
  };

  const handleSalaryRuleUpdated = () => {
    onSalaryRuleUpdated?.();
    handleFormClose();
  };

  const columns = [
    { key: 'id', title: 'ID', sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'code', title: 'Code', sortable: true },
    {
      key: 'category_name',
      title: 'Category',
      render: (row: SalaryRule) => row.category_id ? row.category_id[1] : '',
      sortable: false
    },
    {
      key: 'register_name',
      title: 'Contribution Register',
      render: (row: SalaryRule) => row.register_id ? row.register_id[1] : '',
      sortable: false
    },
    { 
      key: 'actions', 
      title: 'Actions', 
      sortable: false,
      render: (row: SalaryRule) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleEdit(row.id);
          }}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          Edit
        </button>
      )
    },
  ];

  return (
    <div className={`salary-rule-table__wrapper ${className}`}>
      {/* Header with Create Button */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Salary Rules</h3>
        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-sky-800 text-white rounded-md hover:bg-sky-700 transition-colors duration-200"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Salary Rule
        </button>
      </div>
      
      <Table
        columns={columns}
        data={data}
        rowKey={row => row.id}
        className="salary-rule-table"
      />
      {loading && <div className="salary-rule-table__loading">Loading...</div>}

      {/* Salary Rule Form Modal */}
      <SalaryRuleForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        salaryRuleId={selectedSalaryRuleId as any}
        onSalaryRuleCreated={handleSalaryRuleCreated}
        onSalaryRuleUpdated={handleSalaryRuleUpdated}
      />
    </div>
  );
};

export default SalaryRuleTable;
