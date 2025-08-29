import React, { useState } from 'react';
import Table from '../Table/Table';
import { useNavigate } from "react-router-dom";
import ExpenseReportSummary from './ExpenseReportSummary';

// Define the type (adjust fields as per your API)
interface ExpenseRepo {
  id: number;
  employee_id: [number, string];
  company_id: [number, string];
  total_amount: number;
  state: string;
  payment_state: string;
}

interface ExpenseReportTableProps {
  data: ExpenseRepo[];
  loading?: boolean;
  className?: string;
  onCategoryCreated?: () => void;
  onCategoryUpdated?: (id: number) => void;
}

const ExpenseReportTable: React.FC<ExpenseReportTableProps> = ({
  data,
  loading,
  className,
  onCategoryCreated,
  onCategoryUpdated
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

  const columns = [
    {
      key: 'employee',
      title: 'Employee',
      render: (row: ExpenseRepo) => row.employee_id?.[1] ?? '',
      sortable: false,
    },
    {
      key: 'company',
      title: 'Company',
      render: (row: ExpenseRepo) => row.company_id?.[1] ?? '',
      sortable: false,
    },
    { key: 'total_amount', title: 'Total Amount', sortable: true },
    {
      key: 'state',
      title: 'Status',
      render: (row: ExpenseRepo) => {
        const state = String(row.state).toLowerCase();
        let color = '';
        let label = '';
        switch (state) {
          case 'draft':
            color = 'bg-blue-500 text-white'; label = 'To Submit'; break;
          case 'submit':
          case 'submitted':
            color = 'bg-orange-400 text-white'; label = 'Submitted'; break;
          case 'approve':
          case 'approved':
            color = 'bg-green-600 text-white'; label = 'Approved'; break;
          case 'posted':
          case 'done':
            color = 'bg-green-600 text-white'; label = state === 'posted' ? 'Posted' : 'Done'; break;
          case 'refused':
          case 'cancel':
            color = 'bg-red-500 text-white'; label = 'Refused'; break;
          default:
            color = 'bg-blue-400 text-white'; label = row.state.charAt(0).toUpperCase() + row.state.slice(1);
        }
        return (
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${color}`}>{label}</span>
        );
      },
      sortable: true,
    },
    {
      key: 'payment_state',
      title: 'Payment Status',
      render: (row: ExpenseRepo) => {
        const state = String(row.payment_state).toLowerCase();
        let color = '';
        let label = '';
        if (state === 'not paid' || state === 'unpaid') {
          color = 'bg-red-500 text-white';
          label = 'Not Paid';
        } else if (state === 'done' || state === 'paid') {
          color = 'bg-green-500 text-white';
          label = 'Done';
        }
        return (
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${color}`}>{label}</span>
        );
      },
      sortable: true,
    },
  ];

  const handleRowClick = (row: ExpenseRepo) => {
    console.log("clicked the row: ", row.id);
    setSelectedCategoryId(row.id);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedCategoryId(null);
  };

  return (
    <div className={`expense ${className}`}>
      

      <div className="overflow-x-auto">
        <Table
          columns={columns}
          data={data}
          rowKey={(row: ExpenseRepo) => row.id}
          className="expense-table w-full"
          onRowClick={handleRowClick}
        />
      </div>

      {loading && <div className="expense">Loading...</div>}

      {isFormOpen && selectedCategoryId && (
        <ExpenseReportSummary
          id={selectedCategoryId}
          onCategoryUpdated={onCategoryUpdated}
          onCategoryCreated={onCategoryCreated}
          onClose={handleFormClose}
        />
      )}
    </div>
  );
};

export default ExpenseReportTable;
