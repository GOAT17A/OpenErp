import React, { useState, useEffect } from 'react';
import { dataService, CPFConfiguration as ICPFConfiguration, Employee } from '../../../services/dataService';
import { Edit, Trash2, Check } from 'lucide-react';
import { useToast } from '../../../contexts/ToastContext';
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
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" className="cpf-config__checkbox" />
                  </th>
                  <th>Employee</th>
                  <th>Contract Ref.</th>
                  <th>Department</th>
                  <th>Job Position</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Contract Type</th>
                  <th>Schedule</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee, index) => (
                  <tr key={employee.id}>
                    <td>
                      <input 
                        type="checkbox" 
                        className="cpf-config__checkbox"
                        defaultChecked={index === 0}
                      />
                    </td>
                    <td>
                      <div className="cpf-config__employee">
                        <img 
                          src={employee.avatar} 
                          alt={employee.name}
                          className="cpf-config__avatar"
                        />
                        <span>{employee.name}</span>
                      </div>
                    </td>
                    <td className="cpf-config__contract-ref">{employee.contractRef}</td>
                    <td>{employee.department}</td>
                    <td>{employee.position}</td>
                    <td className="cpf-config__date">{employee.startDate}</td>
                    <td className="cpf-config__date">{employee.endDate}</td>
                    <td className="cpf-config__contract-type">{employee.contractType}</td>
                    <td className="cpf-config__schedule">{employee.schedule}</td>
                    <td>
                      <span className={`cpf-config__status cpf-config__status--${employee.status.toLowerCase()}`}>
                        {employee.status}
                      </span>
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