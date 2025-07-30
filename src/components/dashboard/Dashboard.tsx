import React, { useState } from 'react';
import Header from '../common/Header/Header';
import Sidebar from '../common/Sidebar/Sidebar';
import { useBreadcrumb } from '../../hooks/useBreadcrumb';
import CPFReporting from '../cpf/CPFReporting/CPFReporting';
import CPFConfiguration from '../cpf/CPFConfiguration/CPFConfiguration';
import './Dashboard.scss';

const Dashboard: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('reporting');
  const breadcrumbItems = useBreadcrumb(activeSection);

  const handleMenuToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };
  
  const handleBreadcrumbNavigate = (path: string) => {
    if (path === '/') {
      setActiveSection('dashboard');
    } else {
      setActiveSection(path);
    }
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case 'reporting':
        return 'Reporting';
      case 'configuration':
        return 'Configuration';
      case 'employee-list':
        return 'Employee List';
      case 'work-location':
        return 'Work Location';
      case 'management':
        return 'Management';
      case 'attendance':
        return 'Attendance';
      case 'salary-structure':
        return 'Salary Structure';
      case 'pay-slip':
        return 'Pay Slip';
      default:
        return 'Dashboard';
    }
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'reporting':
        return <CPFReporting />;
      case 'configuration':
        return <CPFConfiguration />;
      case 'employee-list':
        return (
          <div className="dashboard__placeholder">
            <h3>Employee List</h3>
            <p>Employee management functionality coming soon...</p>
          </div>
        );
      case 'work-location':
        return (
          <div className="dashboard__placeholder">
            <h3>Work Location</h3>
            <p>Work location management functionality coming soon...</p>
          </div>
        );
      case 'management':
        return (
          <div className="dashboard__placeholder">
            <h3>Management</h3>
            <p>Management functionality coming soon...</p>
          </div>
        );
      case 'attendance':
        return (
          <div className="dashboard__placeholder">
            <h3>Attendance</h3>
            <p>Attendance tracking functionality coming soon...</p>
          </div>
        );
      case 'salary-structure':
        return (
          <div className="dashboard__placeholder">
            <h3>Salary Structure</h3>
            <p>Salary structure management functionality coming soon...</p>
          </div>
        );
      case 'pay-slip':
        return (
          <div className="dashboard__placeholder">
            <h3>Pay Slip</h3>
            <p>Pay slip generation functionality coming soon...</p>
          </div>
        );
      default:
        return (
          <div className="dashboard__welcome">
            <h2>Welcome to LocalEdge ERP</h2>
            <p>Select a module from the sidebar to get started.</p>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      <Sidebar 
        isOpen={sidebarOpen}
        onClose={handleSidebarClose}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      
      <div className="dashboard__main">
        <Header 
          title={getSectionTitle()}
          onMenuToggle={handleMenuToggle}
          breadcrumbItems={breadcrumbItems}
          onBreadcrumbNavigate={handleBreadcrumbNavigate}
        />
        
        <main className="dashboard__content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;