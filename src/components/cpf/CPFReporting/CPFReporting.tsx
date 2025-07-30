import React, { useState, useEffect } from 'react';
import { dataService, CPFEmployeeData, CPFMonthlyData } from '../../../services/dataService';
import { Trash2, Printer, FileDown } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import Table from '../../common/Table/Table';
import './CPFReporting.scss';

const CPFReporting: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'month' | 'employee'>('employee');
  const [employeeData, setEmployeeData] = useState<CPFEmployeeData[]>([]);
  const [monthlyData, setMonthlyData] = useState<CPFMonthlyData[]>([]);
  const [loading, setLoading] = useState(true);
  const { showSuccess, showError, showInfo } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [empData, monthData] = await Promise.all([
        dataService.getCPFEmployeeData(),
        dataService.getCPFMonthlyData()
      ]);
      setEmployeeData(empData);
      setMonthlyData(monthData);
      showSuccess('Data Loaded', 'CPF reports have been loaded successfully.');
    } catch (error) {
      console.error('Failed to load CPF data:', error);
      showError('Loading Failed', 'Unable to load CPF data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    showInfo('Print Started', 'Preparing report for printing...');
    // Print logic would go here
  };

  const handleExport = () => {
    showSuccess('Export Started', 'Report is being exported to Excel...');
    // Export logic would go here
  };

  const handleDelete = () => {
    showInfo('Delete Confirmation', 'Please confirm deletion of selected items.');
    // Delete logic would go here
  };

  if (loading) {
    return (
      <div className="cpf-reporting">
        <div className="cpf-reporting__loading">Loading CPF reports...</div>
      </div>
    );
  }

  return (
    <div className="cpf-reporting">
      <div className="cpf-reporting__header">
        <div className="cpf-reporting__tabs">
          <button
            className={`cpf-reporting__tab ${activeTab === 'month' ? 'cpf-reporting__tab--active' : ''}`}
            onClick={() => setActiveTab('month')}
          >
            Month Wise
          </button>
          <button
            className={`cpf-reporting__tab ${activeTab === 'employee' ? 'cpf-reporting__tab--active' : ''}`}
            onClick={() => setActiveTab('employee')}
          >
            Employee Wise
          </button>
        </div>
        
        <div className="cpf-reporting__actions">
          <button className="cpf-reporting__action-btn cpf-reporting__action-btn--danger">
            onClick={handleDelete}
            <Trash2 size={16} />
          </button>
          <button className="cpf-reporting__action-btn" onClick={handlePrint}>
            <Printer size={16} />
          </button>
          <button className="cpf-reporting__action-btn" onClick={handleExport}>
            <FileDown size={16} />
          </button>
        </div>
      </div>

      {activeTab === 'employee' ? (
        <div className="cpf-reporting__content">
          <Table
            columns={[
              {
                key: 'avatar',
                title: '',
                render: (row) => (
                  <div className="common-table__employee">
                    <img src={row.avatar} alt={row.employeeName} className="common-table__avatar" />
                    <span>{row.employeeName}</span>
                  </div>
                ),
                width: 180,
              },
              { key: 'employeeId', title: 'Employee ID', sortable: true },
              { key: 'employeeContribution', title: 'Employee Contribution', sortable: true },
              { key: 'employerContribution', title: 'Employer Contribution', sortable: true },
              { key: 'total', title: 'Total', sortable: true },
            ]}
            data={employeeData}
            rowKey={(row) => row.employeeId}
            withMultiSelect={true}
            withExport={false}
            exportFileName="Employee-CPF-Report"
            className="cpf-reporting__table"
          />
        </div>
      ) : (
        <div className="cpf-reporting__content">
          <Table
            columns={[
              { key: 'month', title: 'Month', sortable: true },
              { key: 'employeeContribution', title: 'Employee Contribution', sortable: true },
              { key: 'employerContribution', title: 'Employer Contribution', sortable: true },
              { key: 'total', title: 'Total', sortable: true },
            ]}
            data={monthlyData}
            rowKey={(row) => row.month}
            withMultiSelect={true}
            withExport={false}
            exportFileName="Monthly-CPF-Report"
            className="cpf-reporting__table"
          />
        </div>
      )}
    </div>
  );
};

export default CPFReporting;