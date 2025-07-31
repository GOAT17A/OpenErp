import React, { useState } from 'react';
import Header from '../common/Header/Header';
import Sidebar from '../common/Sidebar/Sidebar';
import CPFReporting from '../cpf/CPFReporting/CPFReporting';
import CPFConfiguration from '../cpf/CPFConfiguration/CPFConfiguration';
import { useBreadcrumb } from '../../hooks/useBreadcrumb';
import './Dashboard.scss';
import Department from '../employee/Department/Department';
import Employee from '../employee/employees/Employee';
import WorkLocation from '../WorkLocation/WorkLocation';
import Contract from '../Contracts/Contract';

const Dashboard: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('employee-list');
  const breadcrumbItems = useBreadcrumb(activeSection);

  const handleToggleSidebar = () => {
    setSidebarOpen(!isSidebarOpen);
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    if (window.innerWidth < 960) {
      setSidebarOpen(false);
    }
  };

  // Handle window resize for responsive behavior
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 960 && isSidebarOpen) {
        setSidebarOpen(false); // Only close sidebar when switching to mobile view if it was open
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  // Adjust content margin based on sidebar state for tablet/desktop
  React.useEffect(() => {
    const content = document.querySelector('.dashboard__content') as HTMLElement;
    if (content && window.innerWidth >= 960) {
      if (isSidebarOpen) {
        content.style.marginLeft = '300px';
      } else {
        content.style.marginLeft = '0px';
      }
    }
  }, [isSidebarOpen]);

  const handleEmployeeNavigate = (id: number) => {
    console.log(`Navigating to employee with ID: ${id}`);
    // You can implement navigation to a detail page here, e.g.:
    // setActiveSection(`employee/${id}`);
  };

  const getSectionTitle = () => {
    // This can be improved by fetching the title from a shared menuItems array
    return activeSection.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'reporting':
        return <CPFReporting />;
      case 'configuration':
        return <CPFConfiguration />;
      case 'employee-list':
        return <Employee onNavigate={handleEmployeeNavigate} />;
      case 'department':
        return <Department />;
      case 'work-location': 
        return <WorkLocation />;
      case 'contracts':  
        return <Contract />;
      default:
        return (
          <div className="dashboard__placeholder">
            <h3>{getSectionTitle()}</h3>
            <p>This section is under construction.</p>
          </div>
        );
    }
  };

  return (
    <div className="dashboard">
      {/* Header - Always visible at the top */}
      <Header 
        title={getSectionTitle()}
        isSidebarOpen={isSidebarOpen}
        onMenuToggle={handleToggleSidebar}
        breadcrumbItems={breadcrumbItems}
        onBreadcrumbNavigate={handleSectionChange}
      />
      
      {/* Main content area with sidebar and content */}
      <div className="dashboard__main-container">
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
        />
        <main className="dashboard__content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
