import React, { useState } from 'react';
import Table from '../Table/Table';
import PayslipForm from '../PayslipForm/PayslipForm';
import Payslip from '../Payslip/Payslip';
import { Payslip as PayslipType } from '../../../services/payslipApiService';
import './PayslipTable.scss';

interface PayslipTableProps {
  data: PayslipType[];
  loading?: boolean;
  className?: string;
  onPayslipCreated?: () => void;
  onPayslipUpdated?: () => void;
}

const statusMap: Record<string, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'status-draft' },
  done: { label: 'Done', className: 'status-done' },
  verify: { label: 'Verify', className: 'status-verify' },
  waiting: { label: 'Waiting', className: 'status-waiting' },
};

const columns = [
  { key: 'name', title: 'Reference', sortable: true },
  {
    key: 'employee_id',
    title: 'Employee',
    render: (row: PayslipType) => row.employee_id[1],
    sortable: true,
  },
  {
    key: 'name',
    title: 'Payslip Name',
    sortable: true,
  },
  {
    key: 'date_from',
    title: 'Date From',
    sortable: true,
    render: (row: PayslipType) => new Date(row.date_from).toLocaleDateString(),
  },
  {
    key: 'date_to',
    title: 'Date To',
    sortable: true,
    render: (row: PayslipType) => new Date(row.date_to).toLocaleDateString(),
  },
  {
    key: 'state',
    title: 'Status',
    render: (row: PayslipType) => {
      const status = statusMap[row.state] || { label: row.state, className: '' };
      return <span className={`status-chip ${status.className}`}>{status.label}</span>;
    },
    sortable: true,
  },
];

const PayslipTable: React.FC<PayslipTableProps> = ({ 
  data, 
  loading = false, 
  className = '',
  onPayslipCreated,
  onPayslipUpdated
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPayslipId, setSelectedPayslipId] = useState<number | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedPayslipForDetails, setSelectedPayslipForDetails] = useState<number | null>(null);

  const handleCreateNew = () => {
    setSelectedPayslipId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (payslipId: number) => {
    setSelectedPayslipId(payslipId);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedPayslipId(null);
  };

  const handlePayslipCreated = () => {
    onPayslipCreated?.();
    handleFormClose();
  };

  const handlePayslipUpdated = () => {
    onPayslipUpdated?.();
    handleFormClose();
  };

  const handleRowClick = (payslip: PayslipType) => {
    setSelectedPayslipForDetails(payslip.id);
    setIsDetailsOpen(true);
  };

  const handleDetailsClose = () => {
    setIsDetailsOpen(false);
    setSelectedPayslipForDetails(null);
  };

  const handleDetailsUpdated = () => {
    onPayslipUpdated?.();
  };

  return (
    <div className={`payslip-table__wrapper ${className}`}>
      {/* Header with Create Button */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Payslips</h3>
        <button
          onClick={handleCreateNew}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Create New Payslip
        </button>
      </div>

      <Table
        columns={columns}
        data={data}
        rowKey={row => row.id}
        className="payslip-table"
        withMultiSelect={true}
        onRowClick={handleRowClick}
      />
      {loading && <div className="payslip-table__loading">Loading...</div>}

      {/* Payslip Form Modal */}
      <PayslipForm
        isOpen={isFormOpen}
        onClose={handleFormClose}
        payslipId={selectedPayslipId}
        onPayslipCreated={handlePayslipCreated}
        onPayslipUpdated={handlePayslipUpdated}
      />

      {/* Payslip Details Modal */}
      {isDetailsOpen && selectedPayslipForDetails && (
            <Payslip
              payslipId={selectedPayslipForDetails}
              onClose={handleDetailsClose}
              onPayslipUpdated={handleDetailsUpdated}
            />
      )}
    </div>
  );
};

export default PayslipTable;
