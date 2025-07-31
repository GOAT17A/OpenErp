import React from 'react';
import Table from '../Table/Table';
import { SalaryRule } from '../../../services/salaryRuleApiService';
import './SalaryRuleTable.scss';

interface SalaryRuleTableProps {
  data: SalaryRule[];
  loading?: boolean;
  className?: string;
}

const columns = [
  { key: 'id', title: 'ID', sortable: true },
  { key: 'name', title: 'Name', sortable: true },
  { key: 'code', title: 'Code', sortable: true },
  {
    key: 'category_name',
    title: 'Category',
    render: (row: SalaryRule) => row.category_id ? row.category_id[1] : '',
    sortable: false
  },
  {
    key: 'register_name',
    title: 'Contribution Register',
    render: (row: SalaryRule) => row.register_id ? row.register_id[1] : '',
    sortable: false
  },
];

const SalaryRuleTable: React.FC<SalaryRuleTableProps> = ({ data, loading = false, className = '' }) => {
  return (
    <div className={`salary-rule-table__wrapper ${className}`}>
      <Table
        columns={columns}
        data={data}
        rowKey={row => row.id}
        className="salary-rule-table"
      />
      {loading && <div className="salary-rule-table__loading">Loading...</div>}
    </div>
  );
};

export default SalaryRuleTable;
