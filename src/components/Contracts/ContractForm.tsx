import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import CommonSelect from '../common/CommnSelect/CommonSelect';
import Breadcrumb from '../common/Breadcrumb/Breadcrumb';
import axiosInstance from '../../services/axiosInstance';

// Type definitions
interface ContractFormProps {
  isOpen: boolean;
  onClose: () => void;
  contractId?: number | null;
  onContractCreated: () => void;
  onContractUpdated: () => void;
}

interface ContractFormState {
  name: string;
  employee_id: [number, string] | '';
  department_id: [number, string] | '';
  job_id: [number, string] | '';
  date_start: string;
  date_end: string;
  resource_calendar_id: [number, string] | '';
  state: string;
  wage: number | string;
  notes: string;
  contract_type_id: [number, string] | '';
  schedule_pay: string;
  struct_id: [number, string] | '';
  [key: string]: any;
}

interface Employee {
  id: number;
  name: string;
  job_id: [number, string];
  department_id: [number, string];
  resource_calendar_id: [number, string];
  work_email: string;
  work_phone: string;
  mobile_phone: string;
  work_location_id: [number, string];
  address_id: [number, string];
  company_id: [number, string];
  [key: string]: any;
}

const initialFormState: ContractFormState = {
  name: '',
  employee_id: '',
  department_id: '',
  job_id: '',
  date_start: '',
  date_end: '',
  resource_calendar_id: '',
  state: 'draft',
  wage: '',
  notes: '',
  contract_type_id: '',
  schedule_pay: '',
  struct_id: '',
};

const ContractForm: React.FC<ContractFormProps> = ({ isOpen, onClose, contractId, onContractCreated, onContractUpdated }) => {
  const [form, setForm] = useState<ContractFormState>(initialFormState);
  const [activeTab, setActiveTab] = useState('basicInformation');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dropdownOptions, setDropdownOptions] = useState<any>({
    employees: [], departments: [], jobs: [], calendars: [], contractTypes: [], salaryStructures: [],
  });
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [scrollToField, setScrollToField] = useState<string | null>(null);
  
  // Refs for scrolling to fields
  const contractNameRef = useRef<HTMLInputElement>(null);
  const employeeRef = useRef<HTMLDivElement>(null);
  const startDateRef = useRef<HTMLInputElement>(null);
  const endDateRef = useRef<HTMLInputElement>(null);
  const jobPositionRef = useRef<HTMLDivElement>(null);
  const contractTypeRef = useRef<HTMLDivElement>(null);
  const monthlyWageRef = useRef<HTMLInputElement>(null);
  const salaryStructureRef = useRef<HTMLDivElement>(null);
  const schedulePayRef = useRef<HTMLSelectElement>(null);
  const workingHoursRef = useRef<HTMLDivElement>(null);

  // Reset form when opening for new contract
  useEffect(() => {
    if (isOpen && !contractId) {
      setForm(initialFormState);
      setActiveTab('basicInformation');
      setSelectedEmployee(null);
      setValidationErrors([]);
      setScrollToField(null);
    }
  }, [isOpen, contractId]);

  useEffect(() => {
    if (isOpen) {
      const fetchAllData = async () => {
        setLoading(true);
        try {
          // Fetch dropdown options
          const [employees, departments, jobs, calendars, contractTypes, salaryStructures] = await Promise.all([
            fetchEmployees(),
            fetchDepartments(),
            fetchJobs(),
            fetchCalendars(),
            fetchContractTypes(),
            fetchSalaryStructures(),
          ]);
          
          setDropdownOptions({ 
            employees, 
            departments, 
            jobs, 
            calendars, 
            contractTypes, 
            salaryStructures 
          });

          if (contractId) {
            const contractData = await fetchContractById(contractId);
            setForm(prev => ({ ...prev, ...contractData }));
            
            // If editing, fetch employee data for auto-fill
            if (contractData.employee_id) {
              const employeeId = Array.isArray(contractData.employee_id) ? contractData.employee_id[0] : contractData.employee_id;
              await fetchEmployeeDetails(employeeId);
              
              // Also ensure the employee is included in the dropdown options
              const employeeResponse = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
                jsonrpc: '2.0',
                method: 'call',
                params: {
                  model: 'hr.employee',
                  method: 'read',
                  args: [
                    [employeeId],
                    ['id', 'name', 'department_id', 'job_id', 'resource_calendar_id', 'work_email', 'work_phone', 'mobile_phone', 'work_location_id', 'address_id', 'company_id']
                  ],
                  kwargs: {}
                }
              });
 
              if (!employeeResponse.data.error) {
                const employeeData = employeeResponse.data.result[0];
                // Add the current employee to the dropdown options if not already present
                const currentEmployeeOption = {
                  id: employeeData.id,
                  name: employeeData.name,
                  value: [employeeData.id, employeeData.name]
                };
                
                setDropdownOptions((prev: any) => ({
                  ...prev,
                  employees: [currentEmployeeOption, ...prev.employees]
                }));
              }
            }
          }
        } catch (error) {
          toast.error('Failed to load initial data.');
          console.error(error);
        } finally {
          setLoading(false);
        }
      };

      fetchAllData();
    }
  }, [isOpen, contractId]);

  // Handle scrolling to field with error
  useEffect(() => {
    if (scrollToField) {
      const scrollToElement = () => {
        let targetRef: React.RefObject<any> | null = null;
        
        switch (scrollToField) {
          case 'Contract Name':
            targetRef = contractNameRef;
            break;
          case 'Employee':
            targetRef = employeeRef;
            break;
          case 'Start Date':
            targetRef = startDateRef;
            break;
          case 'End Date':
          case 'End Date must be after Start Date':
            targetRef = endDateRef;
            break;
          case 'Job Position':
            targetRef = jobPositionRef;
            break;
          case 'Contract Type':
            targetRef = contractTypeRef;
            break;
          case 'Monthly Wage':
            targetRef = monthlyWageRef;
            break;
          case 'Salary Structure':
            targetRef = salaryStructureRef;
            break;
          case 'Schedule Pay':
            targetRef = schedulePayRef;
            break;
          case 'Working Hours':
            targetRef = workingHoursRef;
            break;
        }
        
        if (targetRef?.current) {
          targetRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
          
          // Focus the field if it's an input
          if (targetRef.current.focus) {
            targetRef.current.focus();
          }
          
          // Add a subtle shake animation to draw attention
          targetRef.current.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            if (targetRef?.current) {
              targetRef.current.style.animation = '';
            }
          }, 500);
        }
      };
      
      // Small delay to ensure the DOM is updated
      setTimeout(scrollToElement, 100);
    }
  }, [scrollToField]);

  const fetchEmployees = async () => {
    try {
      // First, get all active employees
      const employeesResponse = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.employee',
          method: 'search_read',
          args: [
            [['active', '=', true]],
            ['id', 'name', 'department_id', 'job_id', 'resource_calendar_id', 'work_email', 'work_phone', 'mobile_phone', 'work_location_id', 'address_id', 'company_id']
          ],
          kwargs: {
            order: 'name asc'
          }
        }
      });

      if (employeesResponse.data.error) {
        throw new Error(employeesResponse.data.error.message);
      }

      const allEmployees = employeesResponse.data.result;

      // Get employees who already have active contracts
      const contractsResponse = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'search_read',
          args: [
            [['state', 'in', ['open', 'pending']]], // Active contracts (excluding draft and cancelled)
            ['employee_id']
          ],
          kwargs: {}
        }
      });

      if (contractsResponse.data.error) {
        throw new Error(contractsResponse.data.error.message);
      }

      // Extract employee IDs who already have active contracts
      const employeesWithActiveContracts = new Set(
        contractsResponse.data.result.map((contract: any) => 
          Array.isArray(contract.employee_id) ? contract.employee_id[0] : contract.employee_id
        )
      );

      // Filter out employees who already have active contracts
      // But include the current employee if we're editing a contract
      const availableEmployees = allEmployees.filter((employee: any) => {
        const hasActiveContract = employeesWithActiveContracts.has(employee.id);
        if (contractId && form.employee_id) {
          // If editing, include the current employee even if they have an active contract
          const currentEmployeeId = Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id;
          return !hasActiveContract || employee.id === currentEmployeeId;
        }
        return !hasActiveContract;
      });

      return availableEmployees.map((employee: any) => ({
        id: employee.id,
        name: employee.name,
        value: [employee.id, employee.name]
      }));
    } catch (error) {
      console.error('Failed to fetch employees:', error);
      return [];
    }
  };

  const fetchEmployeeDetails = async (employeeId: number) => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.employee',
          method: 'read',
          args: [
            [employeeId],
            ['id', 'name', 'job_id', 'department_id', 'resource_calendar_id', 'work_email', 'work_phone', 'mobile_phone', 'work_location_id', 'address_id', 'company_id']
          ],
          kwargs: {}
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      const employeeData = response.data.result[0];
      setSelectedEmployee(employeeData);
      
      // Auto-fill form fields based on employee data
      setForm(prev => ({
        ...prev,
        department_id: employeeData.department_id || '',
        job_id: employeeData.job_id || '',
        resource_calendar_id: employeeData.resource_calendar_id || '',
      }));
    } catch (error) {
      console.error('Failed to fetch employee details:', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.department', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.department',
          method: 'search_read',
          args: [
            [],
            ['id', 'name']
          ],
          kwargs: {
            order: 'name asc'
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result.map((dept: any) => ({
        id: dept.id,
        name: dept.name,
        value: [dept.id, dept.name]
      }));
    } catch (error) {
      console.error('Failed to fetch departments:', error);
      return [];
    }
  };

  const fetchJobs = async () => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.job', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.job',
          method: 'search_read',
          args: [
            [],
            ['id', 'name']
          ],
          kwargs: {
            order: 'name asc'
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result.map((job: any) => ({
        id: job.id,
        name: job.name,
        value: [job.id, job.name]
      }));
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      return [];
    }
  };

  const fetchCalendars = async () => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/resource.calendar', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'resource.calendar',
          method: 'search_read',
          args: [
            [],
            ['id', 'name']
          ],
          kwargs: {
            order: 'name asc'
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result.map((calendar: any) => ({
        id: calendar.id,
        name: calendar.name,
        value: [calendar.id, calendar.name]
      }));
    } catch (error) {
      console.error('Failed to fetch calendars:', error);
      return [];
    }
  };

  const fetchContractTypes = async () => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract.type', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract.type',
          method: 'search_read',
          args: [
            [],
            ['id', 'name']
          ],
          kwargs: {
            order: 'name asc'
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result.map((type: any) => ({
        id: type.id,
        name: type.name,
        value: [type.id, type.name]
      }));
    } catch (error) {
      console.error('Failed to fetch contract types:', error);
      return [];
    }
  };

  const fetchSalaryStructures = async () => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.payroll.structure', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.payroll.structure',
          method: 'search_read',
          args: [
            [],
            ['id', 'name']
          ],
          kwargs: {
            order: 'name asc'
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result.map((struct: any) => ({
        id: struct.id,
        name: struct.name,
        value: [struct.id, struct.name]
      }));
    } catch (error) {
      console.error('Failed to fetch salary structures:', error);
      return [];
    }
  };

  const fetchContractById = async (id: number) => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'read',
          args: [
            [id],
            [
              'id', 'name', 'employee_id', 'department_id', 'job_id',
              'date_start', 'date_end', 'resource_calendar_id', 'state',
              'wage', 'notes', 'contract_type_id', 'schedule_pay', 'struct_id'
            ]
          ],
          kwargs: {}
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      return response.data.result[0];
    } catch (error) {
      console.error('Failed to fetch contract:', error);
      throw error;
    }
  };

  const handleInputChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    
    // Auto-fill fields when employee is selected
    if (key === 'employee_id' && value) {
      const employeeId = Array.isArray(value) ? value[0] : value;
      fetchEmployeeDetails(employeeId);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation for required fields
    const requiredFields = [];
    
    // Basic Information validation
    if (!form.name) requiredFields.push('Contract Name');
    if (!form.employee_id) requiredFields.push('Employee');
    if (!form.date_start) requiredFields.push('Start Date');
    if (!form.date_end) requiredFields.push('End Date');
    
    // Date validation - ensure end_date is not earlier than start_date
    if (form.date_start && form.date_end && new Date(form.date_end) <= new Date(form.date_start)) {
      requiredFields.push('End Date must be after Start Date');
    }
    
    // Job Details validation
    // Only require job_id if no employee is selected (employee would auto-fill this)
    if (!form.job_id && !form.employee_id) requiredFields.push('Job Position');
    if (!form.contract_type_id) requiredFields.push('Contract Type');
    
    // Compensation validation
    if (!form.wage || parseFloat(form.wage as string) <= 0) requiredFields.push('Monthly Wage');
    if (!form.struct_id) requiredFields.push('Salary Structure');
    if (!form.schedule_pay) requiredFields.push('Schedule Pay');
    
    // Schedule validation
    // Only require resource_calendar_id if no employee is selected (employee would auto-fill this)
    if (!form.resource_calendar_id && !form.employee_id) requiredFields.push('Working Hours');
    
    if (requiredFields.length > 0) {
      setValidationErrors(requiredFields);
      
      // Determine which tab contains the first error field and switch to it
      const firstErrorField = requiredFields[0];
      let targetTab = 'basicInformation';
      
      if (['Job Position', 'Contract Type'].includes(firstErrorField)) {
        targetTab = 'jobDetails';
      } else if (['Monthly Wage', 'Salary Structure', 'Schedule Pay'].includes(firstErrorField)) {
        targetTab = 'compensation';
      } else if (['Working Hours'].includes(firstErrorField)) {
        targetTab = 'schedule';
      }
      
      // Switch to the correct tab
      setActiveTab(targetTab);
      
      // Small delay to ensure tab switch completes before scrolling
      setTimeout(() => {
        setScrollToField(firstErrorField);
      }, 150);
      return;
    }
    
    // Clear validation errors if all required fields are filled
    setValidationErrors([]);
    setScrollToField(null);

    setSaving(true);
    try {
      const payload: any = {
        name: form.name,
        employee_id: form.employee_id ? (Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id) : false,
        department_id: form.department_id ? (Array.isArray(form.department_id) ? form.department_id[0] : form.department_id) : false,
        job_id: form.job_id ? (Array.isArray(form.job_id) ? form.job_id[0] : form.job_id) : false,
        date_start: form.date_start || false,
        date_end: form.date_end || false,
        resource_calendar_id: form.resource_calendar_id ? (Array.isArray(form.resource_calendar_id) ? form.resource_calendar_id[0] : form.resource_calendar_id) : false,
        state: form.state || 'draft',
        wage: parseFloat(form.wage as string) || 0,
        notes: form.notes || false,
        contract_type_id: form.contract_type_id ? (Array.isArray(form.contract_type_id) ? form.contract_type_id[0] : form.contract_type_id) : false,
        schedule_pay: form.schedule_pay || false,
        struct_id: form.struct_id ? (Array.isArray(form.struct_id) ? form.struct_id[0] : form.struct_id) : false,
      };

      if (contractId) {
        await updateContract(contractId, payload);
        toast.success('Contract updated successfully!');
        onContractUpdated();
      } else {
        await createContract(payload);
        toast.success('Contract created successfully!');
        onContractUpdated();
      }
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save contract');
    } finally {
      setSaving(false);
    }
  };

  const createContract = async (payload: any) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'hr.contract',
        method: 'create',
        args: [payload],
        kwargs: {}
      }
    });

    if (response.data.error) {
      throw new Error(response.data.error.message);
    }

    return response.data.result;
  };

  const updateContract = async (id: number, payload: any) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'hr.contract',
        method: 'write',
        args: [[id], payload],
        kwargs: {}
      }
    });

    if (response.data.error) {
      throw new Error(response.data.error.message);
    }

    return response.data.result;
  };

  const tabs = [
    { id: 'basicInformation', label: 'Basic Information' },
    { id: 'jobDetails', label: 'Job Details' },
    { id: 'compensation', label: 'Compensation' },
    { id: 'schedule', label: 'Schedule' },
  ];

  if (!isOpen) return <></>;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
        `
      }} />
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {contractId ? 'Edit Contract' : 'Create New Contract'}
            </h2>
            {saving && (
              <div className="flex items-center gap-2 text-sm text-blue-800">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-800"></div>
                <span>Saving...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Status: {form.state || 'Draft'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-200">
          <Breadcrumb items={[
            { label: 'Contracts', path: '/contracts' },
            { label: contractId ? 'Edit' : 'New' }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Basic Contract Details */}
          <div className="p-4 sm:p-6 border-b border-gray-200 relative">
            {/* Contract Icon positioned absolutely in the top-right corner */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-2xl font-bold border border-blue-200">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            {/* First row: Contract Name, Employee, Department (with right padding for icon) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pr-20 sm:pr-24">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract Name *</label>
                <input
                  ref={contractNameRef}
                  type="text"
                  value={form.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    validationErrors.includes('Contract Name') 
                      ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-300'
                  }`}
                  placeholder="Enter contract name"
                  required
                />
                {validationErrors.includes('Contract Name') && (
                  <p className="text-xs text-red-600 mt-1">Contract Name is required</p>
                )}
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee *</label>
                <div ref={employeeRef}>
                  <CommonSelect
                    fieldKey="employee_id"
                    label="Employee"
                    value={form.employee_id}
                    options={dropdownOptions.employees}
                    onChange={handleInputChange}
                  />
                </div>
                {validationErrors.includes('Employee') && (
                  <p className="text-xs text-red-600 mt-1">Employee is required</p>
                )}
                {dropdownOptions.employees.length === 0 && (
                  <p className="text-xs text-orange-600 mt-1">
                    No available employees. All employees already have active contracts.
                  </p>
                )}
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                  {!selectedEmployee && <span className="text-red-500">*</span>}
                </label>
                <CommonSelect
                  fieldKey="department_id"
                  label="Department"
                  value={form.department_id}
                  options={dropdownOptions.departments}
                  onChange={handleInputChange}
                  disabled={!!selectedEmployee} // Readonly when employee is selected
                />
                {selectedEmployee && (
                  <p className="text-xs text-gray-500 mt-1">Auto-filled from employee data</p>
                )}
              </div>
            </div>

            {/* Second row: Job Position, Start Date, End Date (with right padding for icon) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Position
                  {!selectedEmployee && <span className="text-red-500">*</span>}
                </label>
                <div ref={jobPositionRef}>
                  <CommonSelect
                    fieldKey="job_id"
                    label="Job Position"
                    value={form.job_id}
                    options={dropdownOptions.jobs}
                    onChange={handleInputChange}
                    disabled={!!selectedEmployee} // Readonly when employee is selected
                  />
                </div>
                {validationErrors.includes('Job Position') && (
                  <p className="text-xs text-red-600 mt-1">Job Position is required</p>
                )}
                {selectedEmployee && (
                  <p className="text-xs text-gray-500 mt-1">Auto-filled from employee data</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                <input
                  ref={startDateRef}
                  type="date"
                  value={form.date_start || ''}
                  onChange={(e) => handleInputChange('date_start', e.target.value)}
                  className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    validationErrors.includes('Start Date') 
                      ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                      : 'border-gray-300'
                  }`}
                  required
                />
                {validationErrors.includes('Start Date') && (
                  <p className="text-xs text-red-600 mt-1">Start Date is required</p>
                )}
              </div>
              <div ref={endDateRef}>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                <input
                  type="date"
                  value={form.date_end || ''}
                  onChange={(e) => handleInputChange('date_end', e.target.value)}
                  className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    validationErrors.includes('End Date') || validationErrors.includes('End Date must be after Start Date') ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {(validationErrors.includes('End Date') || validationErrors.includes('End Date must be after Start Date')) && (
                  <p className="text-xs text-red-600 mt-1">
                    {validationErrors.includes('End Date must be after Start Date') ? 'End Date must be after Start Date' : 'End Date is required'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 sm:p-6">
            {loading && <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>}
            
            {activeTab === 'basicInformation' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Contract Status */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Contract Status
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                        value={form.state || 'draft'}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="draft">Draft</option>
                        <option value="open">Active</option>
                        <option value="close">Closed</option>
                        <option value="cancel">Cancelled</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Notes Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    Additional Information
                  </h4>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <textarea
                      value={form.notes || ''}
                      onChange={(e) => handleInputChange('notes', e.target.value)}
                      rows={4}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter any additional notes about this contract..."
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'jobDetails' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Job Details</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                  </svg>
                </div>

                {/* Contract Type */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    Contract Type
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contract Type *</label>
                      <div ref={contractTypeRef}>
                        <CommonSelect
                          fieldKey="contract_type_id"
                          label="Contract Type"
                          value={form.contract_type_id}
                          options={dropdownOptions.contractTypes}
                          onChange={handleInputChange}
                        />
                      </div>
                      {validationErrors.includes('Contract Type') && (
                        <p className="text-xs text-red-600 mt-1">Contract Type is required</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'compensation' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Compensation</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Wage Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                    </svg>
                    Wage Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Wage *</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                        <input
                          ref={monthlyWageRef}
                          type="number"
                          value={form.wage || ''}
                          onChange={(e) => handleInputChange('wage', e.target.value)}
                          className={`w-full border rounded-md pl-8 pr-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                            validationErrors.includes('Monthly Wage') 
                              ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                              : 'border-gray-300'
                          }`}
                          placeholder="0.00"
                          step="0.01"
                          min="0"
                          required
                        />
                        {validationErrors.includes('Monthly Wage') && (
                          <p className="text-xs text-red-600 mt-1">Monthly Wage is required and must be greater than 0</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Schedule Pay *</label>
                      <select
                        ref={schedulePayRef}
                        value={form.schedule_pay || ''}
                        onChange={(e) => handleInputChange('schedule_pay', e.target.value)}
                        className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                          validationErrors.includes('Schedule Pay') 
                            ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                            : 'border-gray-300'
                        }`}
                        required
                      >
                        <option value="">Select Schedule</option>
                        <option value="monthly">Monthly</option>
                        <option value="weekly">Weekly</option>
                        <option value="bi-weekly">Bi-Weekly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                      {validationErrors.includes('Schedule Pay') && (
                        <p className="text-xs text-red-600 mt-1">Schedule Pay is required</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Salary Structure *</label>
                      <div ref={salaryStructureRef}>
                        <CommonSelect
                          fieldKey="struct_id"
                          label="Salary Structure"
                          value={form.struct_id}
                          options={dropdownOptions.salaryStructures}
                          onChange={handleInputChange}
                        />
                      </div>
                      {validationErrors.includes('Salary Structure') && (
                        <p className="text-xs text-red-600 mt-1">Salary Structure is required</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Schedule</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Working Hours Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    Working Hours
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Working Hours
                        {!selectedEmployee && <span className="text-red-500">*</span>}
                      </label>
                      <div ref={workingHoursRef}>
                        <CommonSelect
                          fieldKey="resource_calendar_id"
                          label="Working Hours"
                          value={form.resource_calendar_id}
                          options={dropdownOptions.calendars}
                          onChange={handleInputChange}
                          disabled={!!selectedEmployee} // Readonly when employee is selected
                        />
                      </div>
                      {validationErrors.includes('Working Hours') && (
                        <p className="text-xs text-red-600 mt-1">Working Hours is required</p>
                      )}
                      {selectedEmployee && (
                        <p className="text-xs text-gray-500 mt-1">Auto-filled from employee data</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : (contractId ? 'Update Contract' : 'Create Contract')}
            </button>  
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
};

export default ContractForm; 