import React from 'react';
import Table from '../Table/Table';
import { SalaryRuleCategory } from '../../../services/salaryRuleCategoryApiService';
import './SalaryRuleCategoryTable.scss';

interface SalaryRuleCategoryTableProps {
  data: SalaryRuleCategory[];
  loading?: boolean;
  className?: string;
}

const columns = [
  { key: 'id', title: 'ID', sortable: true },
  { key: 'name', title: 'Name', sortable: true },
  { key: 'code', title: 'Code', sortable: true },
  { key: 'display_name', title: 'Display Name', sortable: true },
];

const SalaryRuleCategoryTable: React.FC<SalaryRuleCategoryTableProps> = ({ data, loading = false, className = '' }) => {
  return (
    <div className={`salary-rule-category-table__wrapper ${className}`}>
      <Table
        columns={columns}
        data={data}
        rowKey={row => row.id}
        className="salary-rule-category-table"
      />
      {loading && <div className="salary-rule-category-table__loading">Loading...</div>}
    </div>
  );
};

export default SalaryRuleCategoryTable;
