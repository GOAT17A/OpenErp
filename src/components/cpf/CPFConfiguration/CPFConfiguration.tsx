import React, { useState, useEffect } from 'react';
import { dataService, CPFConfiguration as ICPFConfiguration, Employee } from '../../../services/dataService';
import { Edit, Trash2, Check } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import Table from '../../common/Table/Table';
import './CPFConfiguration.scss';

const CPFConfiguration: React.FC = () => {
  const [activeTab, setActiveTab] = useState('sc');
  const [configurations, setConfigurations] = useState<ICPFConfiguration[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const { showSuccess, showError, showWarning } = useToast();

  // Residency status mapping for tabs
  const residencyStatusLabels: Record<string, string> = {
    sc: 'SC - Singapore Citizen (3rd Year+ SPR)',
    gg_1: 'G/G 1st Year - Graduated Rates',
    fg_1: 'F/G 1st Year - Full Employer, Graduated Employee',
    gg_2: 'G/G 2nd Year - Graduated Rates',
    fg_2: 'F/G 2nd Year - Full Employer, Graduated Employee',
  };
  const [cpfRates, setCpfRates] = useState<any[]>([]);
  const [residencyTabs, setResidencyTabs] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch CPF rates from Odoo
      const { fetchCPFContributionRates } = await import('../../../services/cpfApiService');
      const rates = await fetchCPFContributionRates();
      setCpfRates(rates);
      // Extract unique residency_status values for tabs
      const statuses = Array.from(new Set(rates.map((r: any) => r.residency_status)));
      setResidencyTabs(statuses);
      showSuccess('Configuration Loaded', 'CPF configuration data loaded successfully.');
    } catch (error) {
      console.error('Failed to load CPF configuration:', error);
      showError('Loading Failed', 'Unable to load CPF configuration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (index: number) => {
    showWarning('Edit Mode', 'Configuration editing is not yet implemented.');
  };

  const handleDelete = (index: number) => {
    showWarning('Delete Confirmation', 'Are you sure you want to delete this configuration?');
  };

  if (loading) {
    return (
      <div className="cpf-config">
        <div className="cpf-config__loading">Loading CPF configuration...</div>
      </div>
    );
  }

  return (
    <div className="cpf-config">
      <div className="cpf-config__header">
        <h2 className="cpf-config__title">CPF Configuration</h2>
      </div>

      <div className="cpf-config__tabs">
        {residencyTabs.map((tab, i) => (
          <button
            key={tab}
            className={`cpf-config__tab ${activeTab === tab ? 'cpf-config__tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {residencyStatusLabels[tab] || tab}
          </button>
        ))}
      </div>

      <div className="cpf-config__content">
        <div className="cpf-config__table-container">
          <Table
            columns={[
              { 
                key: 'age_min', 
                title: 'Age Min', 
                sortable: true,
                width: '10%'
              },
              { 
                key: 'age_max', 
                title: 'Age Max', 
                sortable: true,
                width: '10%'
              },
              { 
                key: 'wage_min', 
                title: 'Wage Min', 
                sortable: true,
                width: '15%'
              },
              { 
                key: 'wage_max', 
                title: 'Wage Max', 
                sortable: true, 
                width: '15%',
                render: (row) => row.wage_max === 1e19 ? 'max' : row.wage_max 
              },
              { 
                key: 'contribution_type', 
                title: 'Contribution Type', 
                sortable: true,
                width: '20%'
              },
              { 
                key: 'percentage', 
                title: 'Percentage', 
                sortable: true, 
                width: '10%',
                // render: (row) => row.percentage === 0.0 ? (row.python_expression ? row.python_expression : '-') : row.percentage + '%' 
                render: (row) => row.percentage === 0.0 ? "-": row.percentage + '%' 
              },
              { 
                key: 'formula', 
                title: 'Formula', 
                sortable: true, 
                width: '30%',
                render: (row) => row.percentage !== 0.0 ? "-" : row.python_expression
              },
            ]}
            data={cpfRates.filter(rate => rate.residency_status === activeTab)}
            rowKey={(row) => `${row.residency_status}-${row.age_min}-${row.age_max}-${row.wage_min}-${row.wage_max}-${row.contribution_type}`}
            withMultiSelect={true}
            withExport={true}
            exportFileName="cpf-configuration"
            className="cpf-config__table"
          />
        </div>
      </div>
    </div>
  );
};

export default CPFConfiguration;