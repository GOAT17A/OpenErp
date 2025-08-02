
import './DashboardHome.scss';

const modules = [
  { icon: '👥', label: 'Employee', desc: 'HR Management & Payroll Processing' },
  { icon: '📄', label: 'Contracts', desc: 'Employee Contract Lifecycle Management' },
  { icon: '📅', label: 'Attendance', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '🏦', label: 'Payroll', desc: 'Financial Records & Tax Reporting' },
  // { icon: '💰', label: 'CPF', desc: 'Central Provident FundManagement' },
  // { icon: '🤝', label: 'CRM', desc: 'Salary, Pay-slip, Tax Report' },
  // { icon: '🏷️', label: 'Sales', desc: 'Salary, Pay-slip, Tax Report' },
];

const tasks = [
  { icon: '👥', title: 'New Employee Addition', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '👜', title: 'Department Selection', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '📋', title: 'Reporting Doc', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '🔧', title: 'CRM Configuration', desc: 'Salary, Pay-slip, Tax Report' },
];

import React, { useState } from 'react';
// import Sidebar from '../common/Sidebar/Sidebar';

interface DashboardHomeProps {
  onModuleSelect: (section: string) => void;
}

const moduleKeyMap: Record<string, string> = {
  'Employee': 'employee-list',
  'Contracts': 'contracts',
  'Attendance': 'attendance',
  'Payroll': 'salary-structures',
  'CPF': 'configuration',
  'CRM': 'crm', // Adjust as needed
  'Sales': 'sales', // Adjust as needed
};

const taskKeyMap: Record<string, string> = {
  'New Employee Addition': 'employee-list',
  'Department Selection': 'department',
  'Reporting Doc': 'reporting',
  'CRM Configuration': 'crm-configuration', // Adjust as needed
};

const DashboardHome: React.FC<DashboardHomeProps> = ({ onModuleSelect }) => {
  return (
    <div className="dashboard-home-layout">
      <div className="dashboard-home__section">
        <h2 className="text-2xl font-semibold text-gray-800">Modules : </h2>
        <div className="dashboard-home__modules">
          {modules.map((mod) => (  
            <div
              className="dashboard-home__module"
              key={mod.label}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                const key = moduleKeyMap[mod.label];
                if (key) onModuleSelect(key);
              }}
            >
              <div className="dashboard-home__module-icon">{mod.icon}</div>
              <div className="dashboard-home__module-label">{mod.label}</div>
              <div className="dashboard-home__module-desc">{mod.desc}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="dashboard-home__section">
        <h2>Resume Task <span className="dotdot">⋯</span></h2>
        <div className="dashboard-home__tasks">
          {tasks.map((task) => (
            <div
              className="dashboard-home__task"
              key={task.title}
              style={{ cursor: 'pointer' }}
              onClick={() => {
                const key = taskKeyMap[task.title];
                if (key) onModuleSelect(key);
              }}
            >
              <div className="dashboard-home__task-row">
                <span className="dashboard-home__task-icon">{task.icon}</span>
                <span className="dashboard-home__task-title">{task.title}</span>
                <span className="dashboard-home__task-action"><span className="dashboard-home__task-action-icon">🗗</span></span>
              </div>
              <div className="dashboard-home__task-desc">{task.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
