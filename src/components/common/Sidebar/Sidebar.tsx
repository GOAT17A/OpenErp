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
      { id: 'contracts', label: 'Contracts' }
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
      { id: 'pay-slip', label: 'Pay Slip' }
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
    id: 'department',
    label: 'Department',
    icon: Building,
    hasSubmenu: true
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
  const user = authService.getCurrentUser();

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleItemClick = (itemId: string, hasSubmenu: boolean) => {
    if (hasSubmenu) {
      toggleExpanded(itemId);
    } else {
      onSectionChange(itemId);
      if (window.innerWidth < 768) {
        onClose();
      }
    }
  };

  const handleSubmenuClick = (submenuId: string) => {
    onSectionChange(submenuId);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <h2 className="sidebar__title">Main Menu</h2>
        </div>
        
        <nav className="sidebar__nav">
          {menuItems.map(item => (
            <div key={item.id} className="sidebar__item">
              <button
                className={`sidebar__link ${activeSection === item.id ? 'sidebar__link--active' : ''}`}
                onClick={() => handleItemClick(item.id, item.hasSubmenu)}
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
                      className={`sidebar__sublink ${activeSection === subItem.id ? 'sidebar__sublink--active' : ''}`}
                      onClick={() => handleSubmenuClick(subItem.id)}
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