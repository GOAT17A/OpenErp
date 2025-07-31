import React, { useState, useEffect } from 'react';
import { fetchCPFReportSummary, CPFReportSummary } from '../../../services/cpfApiService';
import { Trash2, Printer, FileDown } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import CPFReportTable from '../../common/CPFReportTable/CPFReportTable';
import './CPFReporting.scss';
import CPFMonthReportTable from '../../common/CPFReportTable/CPFMonthReportTable';
import CPFEmployeeReportTable from '../../common/CPFReportTable/CPFEmployeeReportTable';

const CPFReporting: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'month' | 'employee'>('employee');
  const [cpfData, setCpfData] = useState<CPFReportSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const { showSuccess, showError, showInfo } = useToast();

  useEffect(() => {
    setLoading(true);
    fetchCPFReportSummary()
      .then(data => setCpfData(data))
      .catch(error => {
        console.error('Failed to load CPF data:', error);
        showError('Loading Failed', 'Unable to load CPF data. Please try again.');
      })
      .finally(() => setLoading(false));
  }, []);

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

      <div className="cpf-reporting__content">

      {/* <CPFReportTable
          data={cpfData}
          loading={loading}
          groupBy={activeTab === 'employee' ? 'employee' : 'month'}
        /> */}
       
        {activeTab === 'month' ?   <CPFMonthReportTable
          data={cpfData}
          loading={loading}
        /> : <CPFEmployeeReportTable  
          data={cpfData}
          loading={loading}
        />}



      </div>
    </div>
  );
};

export default CPFReporting;