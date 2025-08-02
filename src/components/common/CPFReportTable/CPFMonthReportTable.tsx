import React, { useMemo } from 'react';
import Table from '../Table/Table';
import { CPFReportSummary } from '../../../services/cpfApiService';
import './CPFReportTable.scss';

interface CPFMonthReportTableProps {
  data: CPFReportSummary[];
  loading?: boolean;
  className?: string;
}

// Helper to group by month string (e.g., 'Jul 2025')
function groupByMonth(data: CPFReportSummary[]) {
  const monthMap: Record<string, CPFReportSummary[]> = {};
  data.forEach(row => {
    const month = new Date(row.date_from).toLocaleString('default', { month: 'short', year: 'numeric' });
    if (!monthMap[month]) monthMap[month] = [];
    monthMap[month].push(row);
  });
  return monthMap;
}

const CPFMonthReportTable: React.FC<CPFMonthReportTableProps> = ({ data, loading = false, className = '' }) => {
  // Group by month and flatten to one row per month with totals
  const monthRows = useMemo(() => {
    const grouped = groupByMonth(data);
    return Object.entries(grouped).map(([month, rows]) => {
      const totals = rows.reduce(
        (acc, row) => {
          acc.cpf_employee += row.cpf_employee;
          acc.cpf_employer += row.cpf_employer;
          acc.cpf_total += row.cpf_total;
          return acc;
        },
        { cpf_employee: 0, cpf_employer: 0, cpf_total: 0 }
      );
      return {
        month,
        cpf_employee: totals.cpf_employee,
        cpf_employer: totals.cpf_employer,
        cpf_total: totals.cpf_total,
      };
    });
  }, [data]);

  const columns = [
    { key: 'month', title: 'Month' },
    { key: 'cpf_employee', title: 'CPF Employee', render: (row: any) => row.cpf_employee.toFixed(2) },
    { key: 'cpf_employer', title: 'CPF Employer', render: (row: any) => row.cpf_employer.toFixed(2) },
    { key: 'cpf_total', title: 'CPF Total', render: (row: any) => row.cpf_total.toFixed(2) },
  ];

  // Grand totals for all months
  const grandTotals = monthRows.reduce(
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
      <Table
        columns={columns}
        data={monthRows}
        rowKey={row => row.month}
        withExport={true}
        className="cpf-report-table"
      />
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

export default CPFMonthReportTable;
