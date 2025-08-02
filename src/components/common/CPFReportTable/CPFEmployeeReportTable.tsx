import React, { useMemo } from 'react';
import Table from '../Table/Table';
import { CPFReportSummary } from '../../../services/cpfApiService';
import './CPFReportTable.scss';

interface CPFEmployeeReportTableProps {
  data: CPFReportSummary[];
  loading?: boolean;
  className?: string;
}

// Helper to group by employee name
function groupByEmployee(data: CPFReportSummary[]) {
  const empMap: Record<string, CPFReportSummary[]> = {};
  data.forEach(row => {
    const emp = row.employee_id[1];
    if (!empMap[emp]) empMap[emp] = [];
    empMap[emp].push(row);
  });
  return empMap;
}

const CPFEmployeeReportTable: React.FC<CPFEmployeeReportTableProps> = ({ data, loading = false, className = '' }) => {
  // Group by employee and flatten to one row per employee with totals
  const employeeRows = useMemo(() => {
    const grouped = groupByEmployee(data);
    return Object.entries(grouped).map(([employee, rows]) => {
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
        employee,
        cpf_employee: totals.cpf_employee,
        cpf_employer: totals.cpf_employer,
        cpf_total: totals.cpf_total,
      };
    });
  }, [data]);

  const columns = [
    { key: 'employee', title: 'Employee' },
    { key: 'cpf_employee', title: 'CPF Employee', render: (row: any) => row.cpf_employee.toFixed(2) },
    { key: 'cpf_employer', title: 'CPF Employer', render: (row: any) => row.cpf_employer.toFixed(2) },
    { key: 'cpf_total', title: 'CPF Total', render: (row: any) => row.cpf_total.toFixed(2) },
  ];

  // Grand totals for all employees
  const grandTotals = employeeRows.reduce(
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
        data={employeeRows}
        rowKey={row => row.employee}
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

export default CPFEmployeeReportTable;
