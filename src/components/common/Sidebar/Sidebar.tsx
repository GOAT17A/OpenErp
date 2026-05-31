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
  Building,
  ShoppingCart,
  Home,
  ContactIcon,
  ProjectorIcon,
  CodeIcon
} from 'lucide-react';
import { authService } from '../../../services/authService';
import { GiReceiveMoney } from "react-icons/gi";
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
    id: 'dashboard',
    label: 'Dashboard',
    icon: Home,
    hasSubmenu: false,
  },
  {
    id: 'employees',
    label: 'Employees',
    icon: Users,
    hasSubmenu: true,
    submenu: [
      { id: 'employee-list', label: 'Employee List'},
      { id: 'work-location', label: 'Work Location' },
      // { id: 'management', label: 'Management'},
      // { id: 'og-chart', label: 'OG Chart' }, 
      { id: 'contracts', label: 'Contracts' },
      { id: 'department', label: 'Department' }
    ]
  },
  {
    id: 'attendance',
    label: 'Attendance',
    icon: Clock,
    hasSubmenu: true,
    submenu: [
      { id: 'attendance', label: 'Attendance' },
    ]
  },
  {
    id: 'contacts',
    label: 'Contacts',
    icon: ContactIcon,
    hasSubmenu: true,
    submenu: [
      { id: 'contacts', label: 'Contacts' },
    ]
  },
  { 
    id: 'payroll',
    label: 'Payroll',
    icon: CreditCard,
    hasSubmenu: true,
    submenu: [
      { id: 'salary-structures', label: 'Salary Structures' },
      { id: 'pay-slip', label: 'Pay Slip' },
      { id: 'batch-payslip', label: 'Batch Payslip' },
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
    id: 'Expense',
    label: 'Expense',
    icon: GiReceiveMoney,
    hasSubmenu: true,
    submenu: [
      {
        id: 'expense-dashboard', label: 'Expense Dashboard'
      },
      {
        id: 'expense-report', label: 'Expense Report'
      },  
      {
        id: 'expense-category', label: 'Expense Categories'
      },
      {
        id: 'expense-approvals', label: 'Expense Approvals'
      }

    ]
  },
  {
    id:'project',
    label: 'Project',
    icon: MapPin,
    hasSubmenu: true,
    submenu: [
      { id: 'projects', label: 'Projects' },
      { id: 'my-tasks', label: 'My Tasks' },
      { id: 'all-task', label: 'All Task' }
      
    ]
  },
  {
  id: 'timesheets',
  label: 'Timesheets',
  icon: Clock,
  hasSubmenu: true,
  submenu: [
    { id: 'my-timesheets', label: 'My Timesheets' },
    { id: 'all-timesheets', label: 'All Timesheets' },
    {
      id: 'report',
      label: 'Report',
      hasSubmenu: true,
      submenu: [
        { id: 'by-project', label: 'By Project' },
        { id: 'by-employee', label: 'By Employee' },
       
      ]
    }
  ]
},

  {
  id: 'crm',
  label: 'CRM',
  icon: BarChart3,
  hasSubmenu: true,
  submenu: [
    { id: 'pipeline', label: 'Pipeline' },
    { id: 'my-pipeline', label: 'My Pipeline' },
    { id: 'activities', label: 'Activities' },
    { id: 'myactivities', label: 'My Activities' },
    { id: 'teams', label: 'Teams' },
    { id: 'forecast-report', label: 'Forecast Report' },
  ]
},
{
  id: 'timeoff',
  label: 'TimeOff',
  icon: Clock,
  hasSubmenu: true,
  submenu: [
    { id: 'my-timeoff', label: 'My TimeOff' },
    { id: 'all-timeoff', label: 'All TimeOff' },
    { id: 'my-calendar', label: 'My Calendar' },
    { id: 'all-allocations', label: 'All Allocations' },
    { id: 'my-allocations', label: 'My Allocations' },
    { id: 'managerial-calendar', label: 'Managerial Calendar' },
    {
      id: 'report',
      label: 'Report',
      hasSubmenu: true,
      submenu: [
        { id: 'by-leavetypereport', label: 'By Leave Type' },
        { id: 'by-employeereport', label: 'By Employee' },
       
      ]
    }
  ]
}


  // {
  //   id: 'debug',
  //   label: 'Debug',
  //   icon: Settings, 
  //   hasSubmenu: true, 
  //   submenu: [ 
  //     { id: 'api-test', label: 'API Test' }
  //   ]
  // },
  // {
  //   id: 'reporting',
  //   label: 'Reporting',
  //   icon: BarChart3,
  //   hasSubmenu: true
  // },
  // {
  //   id: 'configuration', 
  //   label: 'Configuration',
  //   icon: Settings,
  //   hasSubmenu: true
  // }
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, activeSection, onSectionChange }) => {
  const [expandedItems, setExpandedItems] = React.useState<string[]>(['employees', 'cpf']);
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 960);
  const user = authService.getCurrentUser();

  React.useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 960);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
      {isOpen && isMobile && <div className="sidebar-overlay" onClick={onClose}></div>}
      <aside className={sidebarClasses}>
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
                    <div key={subItem.id}>
                      <button
                        className={`sidebar__submenu-item ${activeSection === subItem.id ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (subItem.hasSubmenu) {
                            toggleExpanded(subItem.id);
                          } else {
                            onSectionChange(subItem.id);
                          }
                        }}
                      >
                        <span>{subItem.label}</span>
                        {subItem.hasSubmenu && (
                          expandedItems.includes(subItem.id) ? 
                            <ChevronDown size={14} /> : 
                            <ChevronRight size={14} />
                        )}
                      </button>
                      {/* Nested submenu */}
                      {subItem.hasSubmenu && subItem.submenu && expandedItems.includes(subItem.id) && (
                        <div className="sidebar__submenu sidebar__submenu--nested">
                          {subItem.submenu.map(nestedItem => (
                            <button
                              key={nestedItem.id}
                              className={`sidebar__submenu-item ${activeSection === nestedItem.id ? 'active' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSectionChange(nestedItem.id);
                              }}
                            >
                              <span>{nestedItem.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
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
              {/* <button className="sidebar__action">
                <MessageSquare size={16} />
                <span>Messages</span>
                <span className="sidebar__badge">18</span>
              </button>
              <button className="sidebar__action">
                <Clock size={16} />
                <span>Progress</span>
                <span className="sidebar__badge sidebar__badge--error">3</span>
              </button> */}
              <button
                className="sidebar__action sidebar__action--logout"
                onClick={() => {
                  authService.logout();
                  window.location.href = '/';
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
