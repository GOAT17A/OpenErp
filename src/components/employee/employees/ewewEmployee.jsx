// import React, { useState, useEffect } from 'react';
// import axiosInstance from '../../../Service/api/axios';
// import EmployeeForm from '../EmployeeForm';

// function Employee({ onNavigate, onActionButtonClick }) {
//     const [employeeData, setEmployeeData] = useState([]);
//     const [tagCategoriesData, setTagCategoriesData] = useState([]);
//     const [jobTitlesData, setJobTitlesData] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState(null);
//     const [showForm, setShowForm] = useState(false);
//     const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
//     const [activeFilter, setActiveFilter] = useState('all');
//     const [displayMode, setDisplayMode] = useState('grid');
//     const [searchTerm, setSearchTerm] = useState('');

//     // Listen for navbar button clicks
//     useEffect(() => {
//         if (onActionButtonClick) {
//             const handleNavbarAction = (action) => {
//                 if (action === 'addEmployee') {
//                     handleCreateEmployee();
//                 }
//             };
            
//             // Store the handler so we can remove it later
//             window.addEventListener('navbarAction', (event) => {
//                 handleNavbarAction(event.detail.action);
//             });
            
//             return () => {
//                 window.removeEventListener('navbarAction', handleNavbarAction);
//             };
//         }
//     }, [onActionButtonClick]);

//     const fetchEmployees = async (filter = 'all') => {
//         setLoading(true);
//         setError(null);
//         try {
//             let domain = [];
            
//             // Set domain based on filter
//             if (filter === 'management') {
//                 domain = [["category_ids.name", "=", "Management"]];
//             }

//             const employeesResponse = await axiosInstance.post('/web/dataset/call_kw', {
//                 jsonrpc: '2.0',
//                 method: 'call',
//                 params: {
//                     model: 'hr.employee',
//                     method: 'search_read',
//                     args: [],
//                     kwargs: {
//                         fields: ['id', 'name', 'work_email', 'work_phone', 'job_id', 'category_ids', 'image_1920', 'user_id'],
//                         domain: domain
//                     },
//                 },
//             });

//             if (employeesResponse.data.error) {
//                 throw new Error(employeesResponse.data.error.message);
//             }
//             const employees = employeesResponse.data.result;

//             // Fetch im_status for all user_ids
//             const userIds = employees
//                 .map(emp => Array.isArray(emp.user_id) ? emp.user_id[0] : null)
//                 .filter(Boolean);
//             let userStatusMap = {};
//             if (userIds.length > 0) {
//                 const usersResponse = await axiosInstance.post('/web/dataset/call_kw/res.users', {
//                     jsonrpc: '2.0',
//                     method: 'call',
//                     params: {
//                         model: 'res.users',
//                         method: 'search_read',
//                         args: [[['id', 'in', userIds]]],
//                         kwargs: { fields: ['id', 'im_status'] }
//                     }
//                 });
//                 if (usersResponse.data && usersResponse.data.result) {
//                     userStatusMap = usersResponse.data.result.reduce((acc, user) => {
//                         acc[user.id] = user.im_status;
//                         return acc;
//                     }, {});
//                 }
//             }
//             // Attach im_status to each employee
//             const employeesWithStatus = employees.map(emp => {
//                 const userId = Array.isArray(emp.user_id) ? emp.user_id[0] : null;
//                 return { ...emp, im_status: userId ? userStatusMap[userId] : null };
//             });
//             setEmployeeData(employeesWithStatus);

//         } catch (err) {
//             console.error("Error fetching data:", err);
//             setError("Failed to fetch data. Please check network or Odoo server.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         const fetchData = async () => {
//             setLoading(true);
//             setError(null);
//             try {
//                 const categoriesResponse = await axiosInstance.post('/web/dataset/call_kw', {
//                     jsonrpc: "2.0",
//                     method: "call",
//                     params: {
//                         model: "hr.employee.category",
//                         method: "search_read",
//                         args: [],
//                         kwargs: {
//                             fields: ["id", "name"],
//                         },
//                     },
//                 });

//                 if (categoriesResponse.data.error) {
//                     throw new Error(categoriesResponse.data.error.message);
//                 }
//                 setTagCategoriesData(categoriesResponse.data.result);

//                 // Fetch job titles
//                 const jobsResponse = await axiosInstance.post('/web/dataset/call_kw/hr.job', {
//                     jsonrpc: '2.0',
//                     method: 'call',
//                     params: {
//                         model: 'hr.job',
//                         method: 'search_read',
//                         args: [],
//                         kwargs: { fields: ['id', 'name'] }
//                     }
//                 });
//                 setJobTitlesData(jobsResponse.data.result || []);

//                 // Fetch all employees initially
//                 await fetchEmployees('all');

//             } catch (err) {
//                 console.error("Error fetching data:", err);
//                 setError("Failed to fetch data. Please check network or Odoo server.");
//             } finally {
//                 setLoading(false);
//             }
//         };

//         fetchData();
//     }, []);

//     const getCategoryNames = (categoryIds) => {
//         const categoryMap = tagCategoriesData.reduce((acc, category) => {
//             acc[category.id] = category.name;
//             return acc;
//         }, {});

//         return categoryIds.map(id => categoryMap[id] || "Unknown");
//     };

//     const getJobTitle = (jobId) => {
//         if (!jobId || !Array.isArray(jobId)) return '';
//         const job = jobTitlesData.find(j => j.id === jobId[0]);
//         return job ? job.name : '';
//     };

//     // Predefined tag colors
//     const getTagColor = (tagName) => {
//         const tagColors = {
//             'Sales': 'bg-red-100 text-red-700',
//             'Trainee': 'bg-yellow-100 text-yellow-700',
//             'Employee': 'bg-pink-100 text-red-700',
//             'Consultant': 'bg-blue-100 text-blue-700',
//             'Management': 'bg-purple-100 text-purple-700'
//         };
//         return tagColors[tagName] || 'bg-gray-100 text-gray-700';
//     };

//     const handleCardClick = (employeeId) => {
//         onNavigate(employeeId);
//     };

//     const handleCreateEmployee = () => {
//         setSelectedEmployeeId(null);
//         setShowForm(true);
//     };

//     const handleEditEmployee = (employeeId) => {
//         setSelectedEmployeeId(employeeId);
//         setShowForm(true);
//     };

//     const handleFormClose = () => {
//         setShowForm(false);
//         setSelectedEmployeeId(null);
//         // Refresh the employee list after form closes
//         fetchEmployees(activeFilter);
//     };

//     const handleFilterChange = (filter) => {
//         setActiveFilter(filter);
//         fetchEmployees(filter);
//     };

//     // Filter employees based on search term only (domain filtering is handled by API)
//     const filteredEmployees = employeeData.filter(emp => {
//         const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                             (emp.work_email && emp.work_email.toLowerCase().includes(searchTerm.toLowerCase()));
//         return matchesSearch;
//     });

//     const getFilterCount = (filter) => {
//         if (filter === 'all') return employeeData.length;
//         if (filter === 'management') {
//             return employeeData.filter(emp => {
//                 const categories = getCategoryNames(emp.category_ids);
//                 return categories.some(cat => cat.toLowerCase().includes('management'));
//             }).length;
//         }
//         return 0;
//     };

//     if (loading) {
//         return (
//             <div className="flex justify-center items-center h-screen bg-[#F0F4F8] text-gray-700">
//                 <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#3A6CB1]"></div>
//                 <span className="ml-4 text-xl">Loading Employees...</span>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="flex justify-center items-center h-screen bg-[#F0F4F8] text-red-600 text-xl">
//                 Error: {error}
//             </div>
//         );
//     }

//     return (
//         <div className="min-h-screen bg-[#F0F4F8]">
//             {/* Filter Tabs */}
//             { /* had to remove but it is in teams own chat with the name "employee filter tabs"} */}
            

//             {/* Employee Cards */}
//             <div className="p-6">
//                 <div className={`grid gap-6 ${
//                     displayMode === 'grid' 
//                         ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
//                         : 'grid-cols-1'
//                 }`}>
//                     {filteredEmployees.map((emp) => (
//                         <div
//                             key={emp.id}
//                             className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200 cursor-pointer relative group"
//                             onClick={() => handleCardClick(emp.id)}
//                         >
//                             {/* Edit button overlay */}
//                             <button
//                                 onClick={(e) => {
//                                     e.stopPropagation();
//                                     handleEditEmployee(emp.id);
//                                 }}
//                                 className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 text-white p-1.5 rounded-full hover:bg-blue-700 z-10"
//                                 title="Edit employee"
//                             >
//                                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
//                                 </svg>
//                             </button>

//                             <div className="flex items-start gap-4">
//                                 {/* Employee Info */}
//                                 <div className="flex-1 min-w-0">
//                                     {/* Name and Clock Icon */}
//                                     <div className="flex items-center gap-2 mb-1">
//                                         <h3 className="text-lg font-semibold text-gray-900 truncate">
//                                             {emp.name}
//                                         </h3>
//                                         <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                                         </svg>
//                                     </div>

//                                     {/* Job Title */}
//                                     <p className="text-sm text-gray-600 mb-3">
//                                         {getJobTitle(emp.job_id) || 'No title'}
//                                     </p>

//                                     {/* Contact Information */}
//                                     <div className="space-y-2 mb-4">
//                                         {emp.work_email && (
//                                             <div className="flex items-center gap-2 text-sm text-gray-600">
//                                                 <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
//                                                     <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
//                                                     <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
//                                                 </svg>
//                                                 <span className="truncate">{emp.work_email}</span>
//                                             </div>
//                                         )}
//                                         {emp.work_phone && (
//                                             <div className="flex items-center gap-2 text-sm text-gray-600">
//                                                 <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
//                                                     <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
//                                                 </svg>
//                                                 <span>{emp.work_phone}</span>
//                                             </div>
//                                         )}
//                                     </div>

//                                     {/* Tags */}
//                                     <div className="flex flex-wrap gap-2">
//                                         {getCategoryNames(emp.category_ids).map((tag, index) => (
//                                             <span
//                                                 key={index}
//                                                 className={`px-3 py-1 text-xs font-medium rounded-full ${getTagColor(tag)}`}
//                                             >
//                                                 {tag}
//                                             </span>
//                                         ))}
//                                     </div>
//                                 </div>

//                                 {/* Circular Profile Picture */}
//                                 <div className="flex-shrink-0 relative">
//                                     <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-xl font-bold overflow-hidden">
//                                         {emp.image_1920 ? (
//                                             <img
//                                                 src={`data:image/png;base64,${emp.image_1920}`}
//                                                 alt={emp.name}
//                                                 className="w-full h-full object-cover rounded-full"
//                                             />
//                                         ) : (
//                                             <span>{emp.name ? emp.name.charAt(0).toUpperCase() : 'E'}</span>
//                                         )}
//                                     </div>
//                                     {/* Online status indicator */}
//                                     <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${
//                                         emp.im_status === 'online' ? 'bg-green-500' : 
//                                         emp.im_status === 'away' ? 'bg-yellow-400' : 'bg-gray-400'
//                                     }`}></div>
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             </div>

//             {/* Employee Form Modal */}
//             <EmployeeForm
//                 isOpen={showForm}
//                 onClose={handleFormClose}
//                 employeeId={selectedEmployeeId}
//             />
//         </div>
//     );
// }

// export default Employee;
