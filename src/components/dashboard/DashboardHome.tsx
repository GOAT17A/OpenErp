
import './DashboardHome.scss';
import EmployeeIcon from '../../components/assets/dashboardhome/EmployeeIcon.svg'
import ContractIcon from '../../components/assets/dashboardhome/ContractIcon.svg'
import AttendanceIcon from '../../components/assets/dashboardhome/AttendanceIcon.svg'
import PayrollIcon from '../../components/assets/dashboardhome/PayrollIcon.svg'
import CpfIcon from '../../components/assets/dashboardhome/CpfIcon.svg'
import CrmIcon from '../../components/assets/dashboardhome/CrmIcon.svg'
import SalesIcon from '../../components/assets/dashboardhome/SalesIcon.svg'
import InventoryIcon from '../../components/assets/dashboardhome/InventoryIcon.png'

const modules = [
  { icon: EmployeeIcon, label: 'Employee', desc: 'HR Management & Employee Records' },
  { icon: ContractIcon, label: 'Contracts', desc: 'Employee Contract Lifecycle Management' },
  { icon: AttendanceIcon, label: 'Attendance', desc: 'Time Tracking & Leave Management' },
  { icon: PayrollIcon, label: 'Payroll', desc: 'Salary Processing & Tax Reporting' },
  { icon: CpfIcon, label: 'CPF', desc: 'Central Provident Fund Management' },
  { icon: CrmIcon, label: 'CRM', desc: 'Customer Relationship Management' },
  { icon: SalesIcon, label: 'Sales', desc: 'Sales Pipeline & Revenue Tracking' },
  { icon: InventoryIcon, label: 'Inventory', desc: 'Inventory Management & Tracking' },
];

const tasks = [
  // { icon: '👥', title: 'New Employee Addition', desc: 'Add new employee to the system' },
  // { icon: '👜', title: 'Department Selection', desc: 'Configure department structure' },
  // { icon: '📋', title: 'Reporting Doc', desc: 'Generate and manage reports' },
  // { icon: '🔧', title: 'CRM Configuration', desc: 'Set up CRM workflows and rules' },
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
  'CRM': 'crm',
  'Sales': 'sales',
};

const taskKeyMap: Record<string, string> = {
  'New Employee Addition': 'employee-list',
  'Department Selection': 'department',
  'Reporting Doc': 'reporting',
  'CRM Configuration': 'crm-configuration',
};

const DashboardHome: React.FC<DashboardHomeProps> = ({ onModuleSelect }) => {
  return (
    <div className="dashboard-home-layout">
      <div className="dashboard-home">
        <div className="dashboard-home__section">
          <div className="dashboard-home__header">
            <h2 className="dashboard-home__title">Modules :</h2>
            <span className="dashboard-home__menu-icon">⋯</span>
          </div>
          <div className="dashboard-home__modules">
            {modules.map((mod) => (
              <div
                className="dashboard-home__module"
                key={mod.label}
                onClick={() => {
                  const key = moduleKeyMap[mod.label];
                  if (key) onModuleSelect(key);
                }}
              >
                <div className="dashboard-home__module-icon flex" style={{ justifyContent: 'center' }}>
                  <img src={mod.icon} alt="" />
                </div>
                <div className="dashboard-home__module-label">{mod.label}</div>
                <div className="dashboard-home__module-desc">{mod.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-home__section">
          <div className="dashboard-home__header">
            {/* <h2 className="dashboard-home__title">Resume Task :</h2> */}
            <span className="dashboard-home__menu-icon">⋯</span>
          </div>
          <div className="dashboard-home__tasks">
            {tasks.map((task) => (
              <div
                className="dashboard-home__task"
                key={task.title}
                onClick={() => {
                  const key = taskKeyMap[task.title];
                  if (key) onModuleSelect(key);
                }}
              >
                <div className="dashboard-home__task-row">
                  <span className="dashboard-home__task-icon">{task.icon}</span>
                  <span className="dashboard-home__task-title">{task.title}</span>
                  <span className="dashboard-home__task-action">
                    <span className="dashboard-home__task-action-icon">↗</span>
                  </span>
                </div>
                <div className="dashboard-home__task-desc">{task.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
