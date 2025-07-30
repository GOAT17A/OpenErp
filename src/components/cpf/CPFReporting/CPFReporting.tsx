import React, { useState, useEffect } from 'react';
import { dataService, CPFEmployeeData, CPFMonthlyData } from '../../../services/dataService';
import { Trash2, Printer, FileDown } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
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
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Employee ID</th>
                  <th>Employee Contribution</th>
                  <th>Employer Contribution</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {employeeData.map((employee, index) => (
                  <tr key={index}>
                    <td>
                      <div className="cpf-reporting__employee">
                        <img 
                          src={employee.avatar} 
                          alt={employee.employeeName}
                          className="cpf-reporting__avatar"
                        />
                        <span>{employee.employeeName}</span>
                      </div>
                    </td>
                    <td className="cpf-reporting__employee-id">{employee.employeeId}</td>
                    <td className="cpf-reporting__amount">{employee.employeeContribution}</td>
                    <td className="cpf-reporting__amount">{employee.employerContribution}</td>
                    <td className="cpf-reporting__total">{employee.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="cpf-reporting__content">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Employee Contribution</th>
                  <th>Employer Contribution</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.map((month, index) => (
                  <tr key={index}>
                    <td className="cpf-reporting__month">{month.month}</td>
                    <td className="cpf-reporting__amount">{month.employeeContribution}</td>
                    <td className="cpf-reporting__amount">{month.employerContribution}</td>
                    <td className="cpf-reporting__total">{month.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CPFReporting;