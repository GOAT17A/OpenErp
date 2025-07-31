import React, { useState, useEffect } from 'react';
import { fetchEmployees, fetchEmployeeCategories, fetchJobTitles, fetchUserStatuses } from '../../../services/employeeApiService';
import EmployeeForm from '../EmployeeForm/EmployeeForm';
import EmployeeDetails from '../EmployeeDetails';
import './Employee.scss';

interface EmployeeProps {
  onNavigate: (id: number) => void;
}

interface Employee {
  id: number;
  name: string;
  work_email?: string;
  work_phone?: string;
  job_id?: [number, string];
  category_ids?: number[];
  image_1920?: string;
  im_status?: string;
  user_id?: [number, string];
}

interface Category {
  id: number;
  name: string;
}

interface JobTitle {
  id: number;
  name: string;
}

const Employee: React.FC<EmployeeProps> = ({ onNavigate }) => {
    const [employeeData, setEmployeeData] = useState<Employee[]>([]);
    const [tagCategoriesData, setTagCategoriesData] = useState<Category[]>([]);
    const [jobTitlesData, setJobTitlesData] = useState<JobTitle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [isEmployeeDetailsOpen, setIsEmployeeDetailsOpen] = useState(false);

    // Listen for navbar button clicks
    useEffect(() => {
        const handleNavbarAction = (event: CustomEvent) => {
            if (event.detail.action === 'addEmployee') {
                handleCreateEmployee();
            }
        };

        window.addEventListener('navbarAction', handleNavbarAction as EventListener);

        return () => {
            window.removeEventListener('navbarAction', handleNavbarAction as EventListener);
        };
    }, []);

    const fetchAllEmployees = async (filter = 'all') => {
        setError(null);
        try {
            const employees = await fetchEmployees(filter);
            // Fetch im_status for all user_ids
            const userIds = employees
                .map((emp: Employee) => Array.isArray(emp.user_id) ? emp.user_id[0] : null)
                .filter(Boolean);
            let userStatusMap: { [key: number]: string } = {};
            if (userIds.length > 0) {
                userStatusMap = await fetchUserStatuses(userIds);
            }
            // Attach im_status to each employee
            const employeesWithStatus = employees.map((emp: Employee) => {
                const userId = Array.isArray(emp.user_id) ? emp.user_id[0] : null;
                return { ...emp, im_status: userId ? userStatusMap[userId] : null };
            });
            setEmployeeData(employeesWithStatus);
        } catch (err) {
            console.error("Error fetching data:", err);
            setError("Failed to fetch data. Please check network or Odoo server.");
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            setError(null);
            try {
                const categories = await fetchEmployeeCategories();
                setTagCategoriesData(categories);
                const jobs = await fetchJobTitles();
                setJobTitlesData(jobs || []);
                await fetchAllEmployees('all');
                setLoading(false);
            } catch (err) {
                console.error("Error fetching data:", err);
                setError("Failed to fetch data. Please check network or Odoo server.");
            }
        };
        fetchData();
    }, []);

    const getCategoryNames = (categoryIds: number[]) => {
        const categoryMap = tagCategoriesData.reduce((acc: { [key: number]: string }, category: Category) => {
            acc[category.id] = category.name;
            return acc;
        }, {});

        return categoryIds.map(id => categoryMap[id] || "Unknown");
    };

    const getJobTitle = (jobId: [number, string] | undefined) => {
        if (!jobId || !Array.isArray(jobId)) return '';
        const job = jobTitlesData.find(j => j.id === jobId[0]);
        return job ? job.name : '';
    };

    const handleCardClick = (employeeId: number) => {
        handleViewEmployeeDetails(employeeId);
    };

    const handleCreateEmployee = () => {
        setSelectedEmployeeId(null);
        setIsFormOpen(true);
    };

    const handleEditEmployee = (employeeId: number) => {
        handleViewEmployeeDetails(employeeId);
    };

    const handleViewEmployeeDetails = (employeeId: number) => {
        setSelectedEmployeeId(employeeId);
        setIsEmployeeDetailsOpen(true);
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setSelectedEmployeeId(null);
    };

    const handleEmployeeCreated = () => {
        fetchAllEmployees(activeFilter);
        setIsFormOpen(false);
    };

    const handleEmployeeUpdated = () => {
        fetchAllEmployees(activeFilter);
        setIsFormOpen(false);
    };

    const handleFilterChange = (filter: string) => {
        setActiveFilter(filter);
        fetchAllEmployees(filter);
    };

    // Filter employees based on search term only (domain filtering is handled by API)
    const filteredEmployees = employeeData.filter(emp => {
        const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (emp.work_email && emp.work_email.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesSearch;
    });

    const getFilterCount = (filter: string) => {
        if (filter === 'all') return employeeData.length;
        if (filter === 'management') {
            return employeeData.filter(emp => {
                const categories = getCategoryNames(emp.category_ids || []);
                return categories.some(cat => cat.toLowerCase().includes('management'));
            }).length;
        }
        return 0;
    };

    if (loading) {
        return (
            <div className="employee-loading">
                <div className="spinner" />
                <span>Loading Employees...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="employee-error">
                Error: {error}
            </div>
        );
    }

    return (
        <div className="employee-page">
            {/* Add Employee Button */}
            <div className="employee-header mb-6">
                <div className="flex justify-between items-center">
                    <h1 className="text-2xl font-semibold text-gray-800">Employees</h1>
                    <button
                        onClick={handleCreateEmployee}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Employee
                    </button>
                </div>
            </div>

            {/* Filter Tabs */}
            { /* had to remove but it is in teams own chat with the name "employee filter tabs"} */}
            

            {/* Employee Cards */}
            <div className="employee-list">
                {filteredEmployees.map((emp) => (
                    <div
                        key={emp.id}
                        className="employee-card"
                        onClick={() => handleCardClick(emp.id)}
                    >
                        {/* Edit button overlay */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleEditEmployee(emp.id);
                            }}
                            className="employee-card__edit-btn"
                            title="Edit employee"
                        >
                            <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>

                        <div className="employee-card__main">
                            <div className="employee-card__info">
                                <div className="employee-card__name">
                                    {emp.name}
                                    <span className="clock-icon">
                                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </span>
                                </div>
                                <div className="employee-card__job">
                                    {getJobTitle(emp.job_id) || 'No title'}
                                </div>
                                <div className="employee-card__contact"> 
                                    {emp.work_email && (
                                        <div className="contact-item">
                                            <span className="icon">
                                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                                                </svg>
                                            </span>
                                            <span className="truncate">{emp.work_email}</span>
                                        </div>
                                    )}
                                    {emp.work_phone && (
                                        <div className="contact-item">
                                            <span className="icon">
                                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                                                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                                </svg>
                                            </span>
                                            <span>{emp.work_phone}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="employee-card__tags">
                                    {getCategoryNames(emp.category_ids || []).map((tag, index) => (
                                        <span
                                            key={index}
                                            className={`tag ${tag.toLowerCase()}`}
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            {/* Circular Profile Picture */}
                            <div className="employee-card__avatar">
                                {emp.image_1920 ? (
                                    <img
                                        src={`data:image/png;base64,${emp.image_1920}`}
                                        alt={emp.name}
                                        className="w-full h-full object-cover rounded-full"
                                    />
                                ) : (
                                    <span>{emp.name ? emp.name.charAt(0).toUpperCase() : 'E'}</span>
                                )}
                                <div className={`employee-card__status ${
                                    emp.im_status === 'online' ? 'online' : emp.im_status === 'away' ? 'away' : 'offline'
                                }`}></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Employee Form Modal */}
            <EmployeeForm
                isOpen={isFormOpen}
                onClose={handleFormClose}
                employeeId={selectedEmployeeId}
                onEmployeeCreated={handleEmployeeCreated}
                onEmployeeUpdated={handleEmployeeUpdated}
            />

            {/* Employee Details Modal */}
            {selectedEmployeeId && (
                <EmployeeDetails
                    isOpen={isEmployeeDetailsOpen}
                    onClose={() => setIsEmployeeDetailsOpen(false)}
                    employeeId={selectedEmployeeId}
                />
            )}
        </div>
    );
};

export default Employee;
