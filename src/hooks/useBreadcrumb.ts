import { useMemo } from 'react';
import { BreadcrumbItem } from '../components/common/Breadcrumb/Breadcrumb';

interface BreadcrumbConfig {
  [key: string]: {
    label: string;
    parent?: string;
  };
}

const breadcrumbConfig: BreadcrumbConfig = {
  '/': { label: 'Dashboard' },
  'employees': { label: 'Employees' },
  'employee-list': { label: 'Employee List', parent: 'employees' },
  'work-location': { label: 'Work Location', parent: 'employees' },
  'management': { label: 'Management', parent: 'employees' },
  'og-chart': { label: 'OG Chart', parent: 'employees' },
  'contracts': { label: 'Contracts', parent: 'employees' },
  'attendance': { label: 'Attendance' },
  'payroll': { label: 'Payroll' },
  'salary-structure': { label: 'Salary Structure', parent: 'payroll' },
  'pay-slip': { label: 'Pay Slip', parent: 'payroll' },
  'salary-rule-categories': { label: 'Salary Rule Categories', parent: 'payroll' },
  'salary-rules': { label: 'Salary Rules', parent: 'payroll' },
  'salary-structures': { label: 'Salary Structures', parent: 'payroll' },
  'cpf': { label: 'CPF' },
  'configuration': { label: 'Configuration', parent: 'cpf' },
  'reporting': { label: 'Reporting', parent: 'cpf' },
  'department': { label: 'Department' },
  'reporting-general': { label: 'Reporting' },
  'configuration-general': { label: 'Configuration' }
};

export const useBreadcrumb = (activeSection: string) => {
  const breadcrumbItems = useMemo((): BreadcrumbItem[] => {
    const items: BreadcrumbItem[] = [];
    
    const buildBreadcrumb = (section: string) => {
      const config = breadcrumbConfig[section];
      if (!config) return;
      
      if (config.parent) {
        buildBreadcrumb(config.parent);
      }
      
      items.push({
        label: config.label,
        path: section,
        isActive: section === activeSection
      });
    };
    
    if (activeSection && activeSection !== '/') {
      buildBreadcrumb(activeSection);
    }
    
    // Mark the last item as active
    if (items.length > 0) {
      items[items.length - 1].isActive = true;
    }
    
    return items;
  }, [activeSection]);
  
  return breadcrumbItems;
};