import React from 'react';
import { Search, Grid, FileText, Settings, User } from 'lucide-react';
import Breadcrumb, { BreadcrumbItem } from '../Breadcrumb/Breadcrumb';
import './Header.scss';

interface HeaderProps {
  title: string;
  onMenuToggle: () => void;
  showSearch?: boolean;
  breadcrumbItems?: BreadcrumbItem[];
  onBreadcrumbNavigate?: (path: string) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  title, 
  onMenuToggle, 
  showSearch = true,
  breadcrumbItems = [],
  onBreadcrumbNavigate
}) => {
  return (
    <header className="header">
      <div className="header__left">
        <button className="header__menu-toggle" onClick={onMenuToggle}>
          <Grid size={20} />
        </button>
        {breadcrumbItems.length > 0 && (
          <div className="header__breadcrumb">
            <Breadcrumb 
              items={breadcrumbItems}
              onNavigate={onBreadcrumbNavigate}
            />
          </div>
        )}
      </div>
      
      <div className="header__right">
        {showSearch && (
          <div className="header__search">
            <select className="header__search-filter">
              <option>All</option>
              <option>Employees</option>
              <option>Reports</option>
            </select>
            <div className="header__search-input">
              <Search size={16} />
              <input type="text" placeholder="Search in all field" />
            </div>
          </div>
        )}
        
        <button className="header__action-btn">
          <FileText size={20} />
          CPF Submission File
        </button>
      </div>
    </header>
  );
};

export default Header;