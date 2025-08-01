import React, { useState } from 'react';
import Table from '../Table/Table';
import { SalaryRuleCategory } from '../../../services/salaryRuleCategoryApiService';
import SalaryRuleCategoryForm from '../SalaryRuleCategoryForm/SalaryRuleCategoryForm';
import './SalaryRuleCategoryTable.scss';

interface SalaryRuleCategoryTableProps {
  data: SalaryRuleCategory[];
  loading?: boolean;
  className?: string;
  onCategoryCreated?: () => void;
  onCategoryUpdated?: () => void;
}



const SalaryRuleCategoryTable: React.FC<SalaryRuleCategoryTableProps> = ({ 
  data, 
  loading = false, 
  className = '',
  onCategoryCreated,
  onCategoryUpdated
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const handleCreateNew = () => {
    setSelectedCategoryId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (categoryId: number) => {
    console.log('Edit button clicked for category ID:', categoryId);
    setSelectedCategoryId(categoryId);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedCategoryId(null);
  };

  const handleCategoryCreated = () => {
    onCategoryCreated?.();
    handleFormClose();
  };

  const handleCategoryUpdated = () => {
    onCategoryUpdated?.();
    handleFormClose();
  };

  const columns = [
    { key: 'id', title: 'ID', sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'code', title: 'Code', sortable: true },
    { key: 'display_name', title: 'Display Name', sortable: true },
    { 
      key: 'actions', 
      title: 'Actions', 
      sortable: false,
      render: (value: any, record: SalaryRuleCategory) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleEdit(record.id);
          }}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          Edit
        </button>
      )
    },
  ];

  return (
    <div className={`salary-rule-category-table__wrapper ${className}`}>
      {/* Header with Create Button */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Salary Rule Categories</h3>
        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Category
        </button>
      </div>
      <Table
        columns={columns}
        data={data}
        rowKey={row => row.id}
        className="salary-rule-category-table"
      />
      {loading && <div className="salary-rule-category-table__loading">Loading...</div>}

      {/* Salary Rule Category Form Modal */}
      <SalaryRuleCategoryForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        categoryId={selectedCategoryId}
        onCategoryCreated={handleCategoryCreated}
        onCategoryUpdated={handleCategoryUpdated}
      />
    </div>
  );
};

export default SalaryRuleCategoryTable;
