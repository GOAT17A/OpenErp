
import './DashboardHome.scss';

const modules = [
  { icon: '👥', label: 'Employee', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '📄', label: 'Contracts', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '📅', label: 'Attendance', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '🏦', label: 'Payroll', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '💰', label: 'CPF', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '🤝', label: 'CRM', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '🏷️', label: 'Sales', desc: 'Salary, Pay-slip, Tax Report' },
];

const tasks = [
  { icon: '👥', title: 'New Employee Addition', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '👜', title: 'Department Selection', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '📋', title: 'Reporting Doc', desc: 'Salary, Pay-slip, Tax Report' },
  { icon: '🔧', title: 'CRM Configuration', desc: 'Salary, Pay-slip, Tax Report' },
];

import React, { useState } from 'react';
// import Sidebar from '../common/Sidebar/Sidebar';

const DashboardHome: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('employees');

  return (
    <>
    <div className="dashboard-home-layout">

      {/* <div className="dashboard-home"> */}
        <div className="dashboard-home__section">
          <h2>Modules <span className="dotdot">⋯</span></h2>
          <div className="dashboard-home__modules">
            {modules.map((mod, i) => (
              <div className="dashboard-home__module" key={mod.label}>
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
            {tasks.map((task, i) => (
              <div className="dashboard-home__task" key={task.title}>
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
      
      </>
    // </div>
  );
};

export default DashboardHome;
