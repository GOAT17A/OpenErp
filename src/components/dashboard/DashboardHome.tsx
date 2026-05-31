
import './DashboardHome.scss';
import React, { useState } from 'react';
import { LucideContact } from 'lucide-react';
import { REDIRECT_URL } from '../../constants/config';
import EmployeeIcon from '../../components/assets/dashboardhome/EmployeeIcon.svg'
import ContractIcon from '../../components/assets/dashboardhome/ContractIcon.svg'
import AttendanceIcon from '../../components/assets/dashboardhome/AttendanceIcon.svg'
import PayrollIcon from '../../components/assets/dashboardhome/PayrollIcon.svg'
import CpfIcon from '../../components/assets/dashboardhome/CpfIcon.svg'
import CrmIcon from '../../components/assets/dashboardhome/CrmIcon.svg'
import SalesIcon from '../../components/assets/dashboardhome/SalesIcon.svg'
import InventoryIcon from '../../components/assets/dashboardhome/InventoryIcon.png'
import ExpenseIcon from '../../components/assets/dashboardhome/ExpenseIcon.png'
import MapPin from '../../components/assets/dashboardhome/MapPin.svg'
import Clock from '../../components/assets/dashboardhome/Clock.svg';


const modules = [
  { icon: EmployeeIcon, label: 'Employee', desc: 'HR Management & Employee Records' },
  { icon: ContractIcon, label: 'Contracts', desc: 'Employee Contract Lifecycle Management' },
  { icon: AttendanceIcon, label: 'Attendance', desc: 'Time Tracking' },
  { icon: PayrollIcon, label: 'Payroll', desc: 'Salary Processing' },
  { icon: CpfIcon, label: 'CPF', desc: 'Central Provident Fund Management' }, 
  { icon: CrmIcon, label: 'CRM', desc: 'Customer Relationship Management' },
  { icon: SalesIcon, label: 'Sales', desc: 'Sales Pipeline & Revenue Tracking' },
  { icon: InventoryIcon, label: 'Inventory', desc: 'Inventory Management & Tracking' },
  { icon: ExpenseIcon, label: 'Expense', desc: 'Expense Management & Tracking' },
  { icon: MapPin, label: 'Project', desc: 'Project Management & Tracking' },
  { icon: Clock, label: 'Timesheets', desc: 'Time Logging & Reporting' },
  { icon: LucideContact, label: 'Contacts', desc: 'Manage Customer and Vendor Contacts' },
];

interface Task {
  icon: string;
  title: string;
  desc: string;
}

const tasks: Task[] = [
  // { icon: '👥', title: 'New Employee Addition', desc: 'Add new employee to the system' },
  // { icon: '👜', title: 'Department Selection', desc: 'Configure department structure' },
  // { icon: '📋', title: 'Reporting Doc', desc: 'Generate and manage reports' },
  // { icon: '🔧', title: 'CRM Configuration', desc: 'Set up CRM workflows and rules' },
];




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
  'Sales': 'sales-specific',
  'Inventory': 'inventory-specific',
  'Expense': 'expense-dashboard',
  'Project': 'projects',
  'Timesheets': 'my-timesheets',
  'Contacts': 'contacts',
};

const taskKeyMap: Record<string, string> = {
  'New Employee Addition': 'employee-list',
  'Department Selection': 'department',
  'Reporting Doc': 'reporting',
  'CRM Configuration': 'crm-configuration',
};

const DashboardHome: React.FC<DashboardHomeProps> = ({ onModuleSelect }) => {
  const handleModuleClick = (moduleLabel: string) => {
    const key = moduleKeyMap[moduleLabel];
    if (key) {
      if (key === 'crm') {
        // Open specific CRM URL
        onModuleSelect('pipeline');
      }else if (key === 'contacts') {
        // Open specific CRM URL
        onModuleSelect('contacts');
      } else if (key === 'sales-specific') {
        // Open specific Sales URL
        const salesUrl = `${REDIRECT_URL}/web#action=609&model=sale.order&view_type=list&cids=1&menu_id=373`;
        window.open(salesUrl, '_blank');
      } else if (key === 'inventory-specific') {
        // Open specific Inventory URL
        const inventoryUrl = `${REDIRECT_URL}/web#action=488&model=stock.picking.type&view_type=kanban&cids=1&menu_id=267`;
        window.open(inventoryUrl, '_blank');
      }
      // else if (key === 'expense-specific') {
      //   // Open specific Expense URL
      //   const expenseUrl = `${REDIRECT_URL}/web#action=645&model=hr.expense&view_type=list&cids=1&menu_id=412`;
      //   window.open(expenseUrl, '_blank'); 
      // }
      else if (key.startsWith('odoo-')) {
        // Redirect to Odoo's native UI
        const odooModule = key.replace('odoo-', '');
        const odooUrl = `${window.location.origin}/web#action=menu&model=${odooModule}`;
        window.open(odooUrl, '_blank');
      } else {
        // Use custom UI
        onModuleSelect(key);
      }
    }
  };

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
                onClick={() => handleModuleClick(mod.label)}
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
