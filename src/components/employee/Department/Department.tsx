import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDepartments, Department as DepartmentType } from '../../../services/departmentApiService';
import { IoPeopleOutline } from 'react-icons/io5';
import { MdOutlineAccessTime } from 'react-icons/md';
import './Department.scss';

interface DepartmentProps {
  onDepartmentSelect?: (id: number) => void;
}

const Department: React.FC<DepartmentProps> = ({ onDepartmentSelect }) => {
  const [departments, setDepartments] = useState<DepartmentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('useEffect deparmnets');
    const loadDepartments = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchDepartments();
        setDepartments(data);
      } catch (err: any) {
        setError('Failed to fetch departments. ' + (err.message || ''));
      } finally {
        setLoading(false);
      }
    };
    loadDepartments();
  }, []);

  if (loading) return <div className="department-loading">Loading departments...</div>;
  if (error) return <div className="department-error">{error}</div>;

  const getDepartmentClass = (deptName: string) => {
    const name = deptName.toLowerCase();
    if (name.includes('admin')) return 'department-item--administration';
    if (name.includes('management')) return 'department-item--management';
    if (name.includes('human') || name.includes('hr')) return 'department-item--human-resources';
    if (name.includes('production')) return 'department-item--production';
    if (name.includes('development') || name.includes('dev')) return 'department-item--development';
    return '';
  };

  console.log(departments);
  return (
    <div>
      {/* Header Section */}
      {/* <div className="department-page__header">
        <div className="department-page__breadcrumb">
          <span className="breadcrumb-link">Main Menu</span>
          <span className="breadcrumb-separator">›</span>
          <span className="breadcrumb-link">Employees</span>
          <span className="breadcrumb-separator">›</span>
          <span className="breadcrumb-current">Department</span>
        </div>
        
        <div className="department-page__title-section">
          <h1 className="department-page__title">Department</h1>
          
          <div className="department-page__actions">
            <div className="department-page__status-dropdown">
              <select defaultValue="all">
                <option value="all">Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            
            <div className="department-page__search">
              <input 
                type="text" 
                placeholder="Search in all field"
              />
            </div>
            
            <button className="department-page__add-button">
              + Department
            </button>
          </div>
        </div>
      </div> */}

      {/* Department Cards Grid */}
      <div className="department-list">
        {departments.map((dept) => (
          onDepartmentSelect ? (
            <button
              key={dept.id}
              className="department-item-link"
              onClick={() => onDepartmentSelect(dept.id)}
            >
              <div className={`department-item ${getDepartmentClass(dept.name)}`}>
                <div className="department-header">
                  <div className="department-icon">
                    <IoPeopleOutline size={24} />
                  </div>
                </div>
                
                <div className="department-details">
                  <h3 className="department-name">{dept.name}</h3>
                  
                  <div className="department-stats">
                    <div className="department-stat">
                      <IoPeopleOutline className="stat-icon" size={16} />
                      <span className="stat-value">{dept.total_employee ?? 2}</span>
                      <span>Employee</span>
                    </div>
                    
                    <div className="department-stat">
                      <MdOutlineAccessTime className="stat-icon" size={16} />
                      <span className="stat-value">2</span>
                      <span>Allocation Request</span>
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ) : (
            <Link key={dept.id} to={`/department/${dept.id}`} className="department-item-link">
              <div className={`department-item ${getDepartmentClass(dept.name)}`}>
                <div className="department-header">
                  <div className="department-icon">
                    <IoPeopleOutline size={24} />
                  </div>
                </div>
                
                <div className="department-details">
                  <h3 className="department-name">{dept.name}</h3>
                  
                  <div className="department-stats">
                    <div className="department-stat">
                      <IoPeopleOutline className="stat-icon" size={16} />
                      <span className="stat-value">{dept.total_employee ?? 2}</span>
                      <span>Employee</span>
                    </div>
                    
                    <div className="department-stat">
                      <MdOutlineAccessTime className="stat-icon" size={16} />
                      <span className="stat-value">2</span>
                      <span>Allocation Request</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          )
        ))}
      </div>
    </div>
  );
};

export default Department;
