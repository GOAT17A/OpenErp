import React, { useState } from 'react';
import Table from '../Table/Table';
import ExpenseCategoriesForm from '../ExpenseCategoriesForm/ExpenseCategoriesForm';


interface ExpenseCategory {
  id : number;
  name: string;
  default_code:string ;
  description: string;
  lst_price: number;
  standard_price: number;
  supplier_taxes_id: number;
}

interface ExpenseCategoryProps {
  data: ExpenseCategory[];
  loading?: boolean;
  className?: string;
  onCategoryCreated?: () => void;
  onCategoryUpdated?: (id: number) => void;
}

const ExpenseCategoriesTable: React.FC<ExpenseCategoryProps> = ({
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

  const handleEdit = (expenseId: number) => {
    console.log('Edit button clicked for expense ID:', expenseId);
    setSelectedCategoryId(expenseId);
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
    onCategoryUpdated?.(selectedCategoryId!);
    handleFormClose();
  };

  const columns = [
    // { key: 'id', title: 'ID', sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'default_code', title: 'Reference', sortable: true },
    { key: 'description', title: 'Description', sortable: true },
    { key: 'lst_price', title: 'Sales Price', sortable: true },
    { key: 'standard_price', title: 'Cost', sortable: true },
    { key: 'supplier_taxes_id', title: 'Purchase Taxes', sortable: true },
  ];

  return (
    <div className={`expense ${className}`}>
      {/* Header with Create Button */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Expense Categories List</h3>
        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-sky-800 text-white rounded-md"
        >
          <svg
            className="w-4 h-4 inline mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          Add Category
        </button>
      </div>

      <Table
        columns={columns}
        data={data}
        rowKey={(row: ExpenseCategory) => row.id}
        className="expense"
      />

      {loading && <div className="expense">Loading...</div>}

      {isFormOpen && (
  <ExpenseCategoriesForm
    isOpen={isFormOpen}
    onClose={handleFormClose}
    expenseId={selectedCategoryId}
    onExpenseCreated={handleCategoryCreated}
    onExpenseUpdated={handleCategoryUpdated}
  />
)}

    </div>
  );
};

export default ExpenseCategoriesTable;
