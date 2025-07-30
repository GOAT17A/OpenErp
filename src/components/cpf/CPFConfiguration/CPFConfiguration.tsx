import React, { useState, useEffect } from 'react';
import { dataService, CPFConfiguration as ICPFConfiguration, Employee } from '../../../services/dataService';
import { Edit, Trash2, Check } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
import Table from '../../common/Table/Table';
import './CPFConfiguration.scss';

const CPFConfiguration: React.FC = () => {
  const [activeTab, setActiveTab] = useState('SC/SPR (3rd year onwards)');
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
      <div className="cpf-config__tabs">
        {residencyTabs.map(tab => (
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
        <div className="cpf-config__rates">
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Age Min</th>
                  <th>Age Max</th>
                  <th>Wage Min</th>
                  <th>Wage Max</th>
                  <th>Contribution Type</th>
                  <th>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {cpfRates
                  .filter(rate => rate.residency_status === activeTab)
                  .map((rate, index) => (
                    <tr key={index}>
                      <td>{rate.age_min}</td>
                      <td>{rate.age_max}</td>
                      <td>{rate.wage_min}</td>
                      <td>{rate.wage_max === 1e19 ? 'max' : rate.wage_max}</td>
                      <td>{rate.contribution_type}</td>
                      <td className="cpf-config__percentage">
                        {rate.percentage === 0.0 ? rate.python_expression==false ? "-": rate.python_expression : rate.percentage + '%'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CPFConfiguration;