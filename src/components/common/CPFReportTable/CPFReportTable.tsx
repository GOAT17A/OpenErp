import React, { useMemo } from 'react';
import Table from '../Table/Table';
import { CPFReportSummary } from '../../../services/cpfApiService';
import './CPFReportTable.scss';

interface CPFReportTableProps {
  data: CPFReportSummary[];
  loading?: boolean;
  groupBy?: 'employee' | 'month';
  className?: string;
}

function groupData(
  data: CPFReportSummary[],
  groupBy: 'employee' | 'month'
): Record<string, CPFReportSummary[]> {
  return data.reduce((acc, item) => {
    const key = groupBy === 'employee'
      ? item.employee_id[1]
      : `${new Date(item.date_from).toLocaleString('default', { month: 'short', year: 'numeric' })}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, CPFReportSummary[]>);
}

const CPFReportTable: React.FC<CPFReportTableProps> = ({ data, loading = false, groupBy = 'employee', className = '' }) => {
  const grouped = useMemo(() => groupData(data, groupBy), [data, groupBy]);

  const columns = [
    groupBy === 'employee'
      ? { key: 'month', title: 'Month', render: (row: CPFReportSummary) => new Date(row.date_from).toLocaleString('default', { month: 'short', year: 'numeric' }) }
      : { key: 'employee', title: 'Employee', render: (row: CPFReportSummary) => row.employee_id[1] },
    { key: 'payslip', title: 'Payslip', render: (row: CPFReportSummary) => row.payslip_id[1] },
    { key: 'cpf_employee', title: 'CPF Employee', render: (row: CPFReportSummary) => row.cpf_employee.toFixed(2) },
    { key: 'cpf_employer', title: 'CPF Employer', render: (row: CPFReportSummary) => row.cpf_employer.toFixed(2) },
    { key: 'cpf_total', title: 'CPF Total', render: (row: CPFReportSummary) => row.cpf_total.toFixed(2) },
  ];

  // Compute grand totals
  const grandTotals = data.reduce(
    (acc, row) => {
      acc.cpf_employee += row.cpf_employee;
      acc.cpf_employer += row.cpf_employer;
      acc.cpf_total += row.cpf_total;
      return acc;
    },
    { cpf_employee: 0, cpf_employer: 0, cpf_total: 0 }
  );

  return (
    <div className={`cpf-report-table__wrapper ${className}`}>
      {Object.entries(grouped).map(([group, rows]) => {
        // Group totals
        const groupTotals = rows.reduce(
          (acc, row) => {
            acc.cpf_employee += row.cpf_employee;
            acc.cpf_employer += row.cpf_employer;
            acc.cpf_total += row.cpf_total;
            return acc;
          },
          { cpf_employee: 0, cpf_employer: 0, cpf_total: 0 }
        );
        return (
          <div key={group} className="cpf-report-group">
            <div className="cpf-report-group__header">
              <strong>{groupBy === 'employee' ? 'Employee: ' : 'Month: '}{group}</strong>
            </div>
            <Table
              columns={columns}
              data={rows}
              rowKey={row => row.id}
              className="cpf-report-table"
            />
            <div className="cpf-report-group__totals">
              <span>Total CPF Employee: {groupTotals.cpf_employee.toFixed(2)}</span>
              <span>Total CPF Employer: {groupTotals.cpf_employer.toFixed(2)}</span>
              <span>Total CPF: {groupTotals.cpf_total.toFixed(2)}</span>
            </div>
          </div>
        );
      })}
      <div className="cpf-report-grand-totals">
        <strong>Grand Total</strong> —
        <span>CPF Employee: {grandTotals.cpf_employee.toFixed(2)}</span>
        <span>CPF Employer: {grandTotals.cpf_employer.toFixed(2)}</span>
        <span>CPF: {grandTotals.cpf_total.toFixed(2)}</span>
      </div>
      {loading && <div className="cpf-report-table__loading">Loading...</div>}
    </div>
  );
};

export default CPFReportTable;
