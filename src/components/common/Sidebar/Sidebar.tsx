import React from 'react';
import { 
  Users, 
  BarChart3, 
  CreditCard, 
  Settings, 
  FileText,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  Clock,
  MapPin,
  Building
} from 'lucide-react';
import { authService } from '../../../services/authService';
import './Sidebar.scss';
import PayslipTable from '../PayslipTable/PayslipTable';
import { fetchPayslips, Payslip } from '../../../services/payslipApiService';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const menuItems = [
  {
    id: 'employees',
    label: 'Employees',
    icon: Users,
    hasSubmenu: true,
    submenu: [
      { id: 'employee-list', label: 'Employee List', count: 20 },
      { id: 'work-location', label: 'Work Location' },
      { id: 'management', label: 'Management', count: 20 },
      { id: 'og-chart', label: 'OG Chart' },
      { id: 'contracts', label: 'Contracts' },
      { id: 'department', label: 'Department' }
    ]
  },
  {
    id: 'attendance',
    label: 'Attendance',
    icon: Clock,
    hasSubmenu: false
  },
  {
    id: 'payroll',
    label: 'Payroll',
    icon: CreditCard,
    hasSubmenu: true,
    submenu: [
      { id: 'salary-structure', label: 'Salary Structure' },
      { id: 'salary-structures', label: 'Salary Structures' },
      { id: 'pay-slip', label: 'Pay Slip' },
      { id: 'salary-rule-categories', label: 'Salary Rule Categories' },
      { id: 'salary-rules', label: 'Salary Rules' }
    ]
  },
  {
    id: 'cpf',
    label: 'CPF',
    icon: FileText,
    hasSubmenu: true,
    submenu: [
      { id: 'configuration', label: 'Configuration' },
      { id: 'reporting', label: 'Reporting' }
    ]
  },
  {
    id: 'reporting',
    label: 'Reporting',
    icon: BarChart3,
    hasSubmenu: true
  },
  {
    id: 'configuration',
    label: 'Configuration',
    icon: Settings,
    hasSubmenu: true
  }
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeSection, onSectionChange }) => {
  const [expandedItems, setExpandedItems] = React.useState<string[]>(['employees', 'cpf']);
  const [payslips, setPayslips] = React.useState<Payslip[]>([]);
  const [loadingPayslips, setLoadingPayslips] = React.useState(false);
  const user = authService.getCurrentUser();

  React.useEffect(() => {
    if (activeSection === 'pay-slip') {
      setLoadingPayslips(true);
      fetchPayslips()
        .then(data => setPayslips(data))
        .finally(() => setLoadingPayslips(false));
    }
  }, [activeSection]);

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };



  const sidebarClasses = `sidebar ${isOpen ? 'is-open' : ''}`;

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}
      <aside className={sidebarClasses}>
        <div className="sidebar__header">
          <h2 className="sidebar__title">Main Menu</h2>
        </div>
        
        <nav className="sidebar__nav">
          {menuItems.map(item => (
            <div key={item.id} className="sidebar__item">
              <button
                className={`sidebar__menu-item ${activeSection === item.id ? 'active' : ''}`}
                onClick={() => {
                  if (item.hasSubmenu) {
                    toggleExpanded(item.id);
                  } else {
                    onSectionChange(item.id);
                  }
                }}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
                {item.hasSubmenu && (
                  expandedItems.includes(item.id) ? 
                    <ChevronDown size={16} /> : 
                    <ChevronRight size={16} />
                )}
              </button>
              
              {item.hasSubmenu && item.submenu && expandedItems.includes(item.id) && (
                <div className="sidebar__submenu">
                  {item.submenu.map(subItem => (
                    <button
                      key={subItem.id}
                      className={`sidebar__submenu-item ${activeSection === subItem.id ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation(); // Prevent parent onClick from firing
                        onSectionChange(subItem.id);
                      }}
                    >
                      <span>{subItem.label}</span>
                      {subItem.count && (
                        <span className="sidebar__count">{subItem.count}</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
        {activeSection === 'pay-slip' && (
          <div className="sidebar__payslip-table">
            <PayslipTable data={payslips} loading={loadingPayslips} className="sidebar-payslip-table" />
          </div>
        )}

        
        {user && (
          <div className="sidebar__user">
            <div className="sidebar__user-info">
              <div className="sidebar__user-avatar">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} />
                ) : (
                  <div className="sidebar__user-avatar-placeholder">
                    {user.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="sidebar__user-details">
                <div className="sidebar__user-name">{user.name}</div>
                <div className="sidebar__user-role">{user.role}</div>
              </div>
            </div>
            
            <div className="sidebar__user-actions">
              <button className="sidebar__action">
                <MessageSquare size={16} />
                <span>Messages</span>
                <span className="sidebar__badge">18</span>
              </button>
              <button className="sidebar__action">
                <Clock size={16} />
                <span>Progress</span>
                <span className="sidebar__badge sidebar__badge--error">3</span>
              </button>
              <button
                className="sidebar__action sidebar__action--logout"
                onClick={() => {
                  authService.logout();
                  window.location.href = '/login';
                }}
              >
                <span role="img" aria-label="Logout">🚪</span>
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
