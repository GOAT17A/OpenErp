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

  const tabs = [
    'SC/SPR (3rd year onwards)',
    'SPR (1st year G/C)',
    'SPR (1st year F/G)',
    'SPR (2nd year G/C)',
    'SPR (2nd year F/G)'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [configData, empData] = await Promise.all([
        dataService.getCPFConfigurations(),
        dataService.getEmployees()
      ]);
      setConfigurations(configData);
      setEmployees(empData);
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
        {tabs.map(tab => (
          <button
            key={tab}
            className={`cpf-config__tab ${activeTab === tab ? 'cpf-config__tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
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
                  <th>Employer %</th>
                  <th>Employee %</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {configurations.map((config, index) => (
                  <tr key={index}>
                    <td>{config.ageMin}</td>
                    <td>{config.ageMax}</td>
                    <td>{config.wageMin}</td>
                    <td>{config.wageMax}</td>
                    <td className="cpf-config__percentage">{config.employerPercentage}</td>
                    <td className="cpf-config__percentage">{config.employeePercentage}</td>
                    <td>
                      <div className="cpf-config__status-actions">
                        <button className="cpf-config__action-btn" onClick={() => handleEdit(index)}>
                          <Edit size={14} />
                        </button>
                        <button className="cpf-config__action-btn cpf-config__action-btn--danger" onClick={() => handleDelete(index)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="cpf-config__employees">
          <Table
            columns={[
              {
                key: 'avatar',
                title: '',
                render: (row) => (
                  <div className="common-table__employee">
                    <img src={row.avatar} alt={row.name} className="common-table__avatar" />
                    <span>{row.name}</span>
                  </div>
                ),
                width: 180,
              },
              { key: 'contractRef', title: 'Contract Ref.', sortable: true },
              { key: 'department', title: 'Department', sortable: true },
              { key: 'position', title: 'Job Position', sortable: true },
              { key: 'startDate', title: 'Start', sortable: true },
              { key: 'endDate', title: 'End', sortable: true },
              { key: 'contractType', title: 'Contract Type', sortable: true },
              { key: 'schedule', title: 'Schedule', sortable: true },
              {
                key: 'status',
                title: 'Status',
                render: (row) => (
                  <span className={`common-table__status common-table__status--${row.status.toLowerCase()}`}>{row.status}</span>
                ),
                sortable: true,
              },
            ]}
            data={employees}
            rowKey={(row) => row.id}
            withMultiSelect
            withExport
            exportFileName="Employees"
            className="cpf-config__table"
          />
        </div>
      </div>
    </div>
  );
};

export default CPFConfiguration;