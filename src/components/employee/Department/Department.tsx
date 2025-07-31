import React, { useEffect, useState } from 'react';
import axiosInstance from '../../../services/axiosInstance';
import Breadcrumb from '../../common/Breadcrumb/Breadcrumb';
import { IoPeopleOutline } from "react-icons/io5";
import { MdOutlineAccessTime } from "react-icons/md";
import './Department.scss';

interface Department {
  id: number;
  name: string;
  total_employee: number;
  color: number;
}

interface DepartmentProps {
  onDepartmentSelect?: (id: number) => void;
}

const Department: React.FC<DepartmentProps> = ({ onDepartmentSelect }) => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const departmentsResponse = await axiosInstance.post('/web/dataset/call_kw/hr.department', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'hr.department',
            method: 'search_read',
            args: [],
            kwargs: {
              fields: ['id', 'name', 'total_employee', 'color'],
            },
          },
        });
        if (departmentsResponse.data.error) {
          throw new Error(departmentsResponse.data.error.message);
        }
        setDepartments(departmentsResponse.data.result);
      } catch (err: any) {
        setError('Failed to fetch departments. ' + (err.message || ''));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Function to get very light background colors for the top section of the card
  const getLightBackgroundColor = (colorId: number): string => {
    switch (colorId) {
      case 1: return 'bg-red-50';
      case 2: return 'bg-orange-50';
      case 3: return 'bg-yellow-50';
      case 4: return 'bg-cyan-50';
      case 5: return 'bg-indigo-50';
      case 6: return 'bg-pink-50';
      case 7: return 'bg-blue-50';
      case 8: return 'bg-blue-50'; // Using a very light blue for darker blue IDs too
      case 9: return 'bg-fuchsia-50';
      case 10: return 'bg-green-50';
      case 11: return 'bg-purple-50';
      default: return 'bg-gray-50'; // Default very light gray
    }
  };

  if (loading) return <div className="p-6 text-gray-700">Loading departments...</div>;
  if (error) return <div className="p-6 text-red-600">{error}</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* <Breadcrumb items={[{ label: 'Employee', to: '/employees' }, { label: 'Department' }]} /> */}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Departments</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const topHalfBgColor = getLightBackgroundColor(dept.color);
          return (
            <div
              key={dept.id}
              className="relative rounded-xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow duration-200 overflow-hidden"
              style={{ minHeight: '120px' }} // Ensure a minimum height for consistent card appearance
            >
              {/* Top half background */}
              <div
                className={`absolute top-0 left-0 w-full h-1/2 rounded-t-xl ${topHalfBgColor}`}
              ></div>

              {/* Content within the card */}
              <div className="relative p-5 z-10 flex-grow flex flex-col justify-between">
                {/* Department Name and Options */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-semibold text-gray-800" title={dept.name}>{dept.name}</span>
                  <button className="text-gray-400 hover:text-gray-600 focus:outline-none">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                  </button>
                </div>

                {/* Employee and Allocation Request counts */}
                <div className="flex flex-wrap items-center gap-2 mt-auto"> {/* mt-auto pushes to bottom */}
                  <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-xs border border-gray-200 text-sm text-gray-700">
                    <IoPeopleOutline className="text-gray-500" />
                    <span>{dept.total_employee} Employee</span>
                  </div>
                  {/* Placeholder for 'Allocation Request' - assuming a similar data structure or static content */}
                  <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-xs border border-gray-200 text-sm text-gray-700">
                    <MdOutlineAccessTime className="text-gray-500" />
                    <span>2 Allocation Request</span> {/* Example static value, replace with actual data if available */}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Department;
