import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import './Breadcrumb.scss';

export interface BreadcrumbItem {
  label: string;
  path?: string;
  isActive?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  showHome?: boolean;
  onNavigate?: (path: string) => void;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ 
  items, 
  showHome = true, 
  onNavigate 
}) => {
  const handleClick = (item: BreadcrumbItem) => {
    if (item.path && onNavigate && !item.isActive) {
      onNavigate(item.path);
    }
  };

  return (
    <nav className="breadcrumb" aria-label="Breadcrumb navigation">
      <ol className="breadcrumb__list">
        {showHome && (
          <li className="breadcrumb__item">
            <button 
              className="breadcrumb__link breadcrumb__link--home"
              onClick={() => onNavigate?.('/')}
              aria-label="Home"
            >
              <Home size={16} />
            </button>
            <ChevronRight size={14} className="breadcrumb__separator" />
          </li>
        )}
        
        {items.map((item, index) => (
          <li key={index} className="breadcrumb__item">
            {item.isActive ? (
              <span className="breadcrumb__current" aria-current="page">
                {item.label}
              </span>
            ) : (
              <>
                <button
                  className="breadcrumb__link"
                  onClick={() => handleClick(item)}
                  disabled={!item.path}
                >
                  {item.label}
                </button>
                {index < items.length - 1 && (
                  <ChevronRight size={14} className="breadcrumb__separator" />
                )}
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumb;