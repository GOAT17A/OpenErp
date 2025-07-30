import React from 'react';
import Table from '../Table/Table';
import { Payslip } from '../../../services/payslipApiService';
import './PayslipTable.scss';

interface PayslipTableProps {
  data: Payslip[];
  loading?: boolean;
  className?: string;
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
    render: (row: Payslip) => row.employee_id[1],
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
    render: (row: Payslip) => new Date(row.date_from).toLocaleDateString(),
  },
  {
    key: 'date_to',
    title: 'Date To',
    sortable: true,
    render: (row: Payslip) => new Date(row.date_to).toLocaleDateString(),
  },
  {
    key: 'state',
    title: 'Status',
    render: (row: Payslip) => {
      const status = statusMap[row.state] || { label: row.state, className: '' };
      return <span className={`status-chip ${status.className}`}>{status.label}</span>;
    },
    sortable: true,
  },
];

const PayslipTable: React.FC<PayslipTableProps> = ({ data, loading = false, className = '' }) => {
  return (
    <div className={`payslip-table__wrapper ${className}`}>
      <Table
        columns={columns}
        data={data}
        rowKey={row => row.id}
        className="payslip-table"
        withMultiSelect={true}
      />
      {loading && <div className="payslip-table__loading">Loading...</div>}
    </div>
  );
};

export default PayslipTable;
