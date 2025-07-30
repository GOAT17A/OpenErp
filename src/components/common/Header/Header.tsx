import React from 'react';
import { Menu, X } from 'lucide-react';
import Breadcrumb, { BreadcrumbItem } from '../Breadcrumb/Breadcrumb';
import './Header.scss';

interface HeaderProps {
  title: string;
  isSidebarOpen: boolean;
  onMenuToggle: () => void;
  breadcrumbItems?: BreadcrumbItem[];
  onBreadcrumbNavigate?: (path: string) => void;
}

const Header: React.FC<HeaderProps> = ({ 
  title, 
  isSidebarOpen,
  onMenuToggle, 
  breadcrumbItems = [],
  onBreadcrumbNavigate
}) => {
  return (
    <header className="header">
      <div className="header__left">
        <button className="header__menu-toggle" onClick={onMenuToggle}>
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <h1 className="header__title">{title}</h1>
        {breadcrumbItems.length > 0 && (
          <div className="header__breadcrumb">
            <Breadcrumb 
              items={breadcrumbItems}
              onNavigate={onBreadcrumbNavigate}
            />
          </div>
        )}
      </div>
      
      {/* <div className="header__right">
        {showSearch && (
          <div className="header__search">
            <select className="header__search-filter">
              <option>All</option>
              <option>Employees</option>
              <option>Reports</option>
            </select>
          </div>
        )}
        
      </div> */}
    </header>
  );
};

export default Header;