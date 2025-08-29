import React, { useState } from 'react';
import Table from '../Table/Table';
import { Expense } from '../../../services/expenseApiService';
import ExpenseForm from '../ExpenseForm/ExpenseForm';

interface ExpenseTableProps {
  data: Expense[];
  loading?: boolean;
  className?: string;
  onExpenseCreated?: () => void;
  onExpenseUpdated?: (id: number) => void;
}

const ExpenseTable: React.FC<ExpenseTableProps> = ({
  data,
  loading = false,
  className = '',
  onExpenseCreated,
  onExpenseUpdated
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedExpenseId, setSelectedExpenseId] = useState<number | null>(null);
  const [selecttedExpenseStatus,setSelectedExpenseStatus] = useState<string>("")

  const handleCreateNew = () => {
    setSelectedExpenseId(null);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedExpenseStatus("")
    setSelectedExpenseId(null);
  };

  const handleExpenseCreated = () => {
    onExpenseCreated?.();
    handleFormClose();
  };

  const handleExpenseUpdated = (id: number) => {
    onExpenseUpdated?.(id);
    handleFormClose();
  };

  const columns = [
    { key: 'date', title: 'Expense Date', sortable: true },
    { key: 'name', title: 'Expense Name', sortable: true },
    {
      key: 'employee',
      title: 'Employee',
      render: (row: Expense) => row.employee_id?.[1] ?? '',
      sortable: false,
    },
    { key: 'payment_mode', title: 'Paid By', sortable: true },
    { key: 'total_amount', title: 'Total Amount', sortable: true },
    {
      key: 'state',
      title: 'Status',
      render: (row: Expense) => {
        const state = String(row.state).toLowerCase();
        let color = '';
        let label = '';
        switch (state) {
          case 'draft':
            color = 'bg-blue-500 text-white'; label = 'To Submit'; break;
          case 'submit':
          case 'submitted':
            color = 'bg-orange-500 text-white'; label = 'Submitted'; break;
          case 'approve':
          case 'approved':
            color = 'bg-green-600 text-white'; label = 'Approved'; break;
          case 'refused':
          case 'cancel':
            color = 'bg-red-500 text-white'; label = 'Refused'; break;
          default:
            color = 'bg-gray-400 text-white'; label = row.state.charAt(0).toUpperCase() + row.state.slice(1);
        }
        return (
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${color}`}>{label}</span>
        );
      },
      sortable: true
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (row: Expense) =>
        // row.state === 'draft' ? (
        //   <button
        //     onClick={(e) => {
        //       e.stopPropagation();
        //       handleEdit(row.id);
        //     }}
        //     className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        //   >
        //     Edit
        //   </button>
        // ) : 
        (
          <button
            onClick={(e) => {
              e.stopPropagation();
            setSelectedExpenseId(row.id);
            setSelectedExpenseStatus(row.state)
              setIsFormOpen(true);
            }}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View
          </button>
        ),
    },
  ];

  return (
    <div className={`expense ${className}`}>
      {/* Header with Create Button */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Expense List</h3>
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
          Add Expense
        </button>
      </div>

      <Table
        columns={columns}
        data={data}
        rowKey={(row: Expense) => row.id.toString()}
        className="expense"
      />

      {loading && <div className="expense">Loading...</div>}

      {isFormOpen && (
        <ExpenseForm
          isOpen={isFormOpen}
          onClose={handleFormClose}
          expenseId={selectedExpenseId}
          onExpenseCreated={handleExpenseCreated}
          onExpenseUpdated={handleExpenseUpdated}
          status={selecttedExpenseStatus}
        />
      )}
    </div>
  );
};

export default ExpenseTable;
