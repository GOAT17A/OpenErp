import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import CommonSelect from '../CommnSelect/CommonSelect';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import './PayslipForm.scss';
import {
  fetchEmployees,
  fetchSalaryStructures,
  fetchPayslipRuns,
  fetchPayslips,
  createPayslip,
  updatePayslip,
  fetchPayslipById,
  computePayslip,
  getPayslipLines,
  getPayslipDetails,
  getEmployeeSalaryStructure,
  getEmployeeContract,
  getSalaryStructureRules,
  getPayslipSalaryRules,
  getContractSalaryRules,
  triggerPayslipOnchange,
  fetchEmployeesData,
  getPayslipWorkedDays,
} from '../../../services/payslipApiService';
import axiosInstance from '../../../services/axiosInstance';

// Type definitions
interface PayslipFormProps {
  isOpen: boolean;
  onClose: () => void;
  payslipId?: number | null;
  onPayslipCreated: () => void;
  onPayslipUpdated: () => void;
}

interface PayslipFormState {
  name: string;
  employee_id: [number, string] | '';
  date_from: string;
  date_to: string;
  struct_id: [number, string] | '';
  contract_id: [number, string] | '';
  state: string;
  number: string;
  credit_note: boolean;
  payslip_run_id: [number, string] | '';
  [key: string]: any; // For other dynamic properties
}

const initialFormState: PayslipFormState = {
  name: '',
  employee_id: '',
  date_from: '',
  date_to: '',
  struct_id: '',
  contract_id: '',
  state: 'draft',
  number: '',
  credit_note: false,
  payslip_run_id: '',
};

const PayslipForm: React.FC<PayslipFormProps> = ({ isOpen, onClose, payslipId, onPayslipCreated, onPayslipUpdated }) => {
  const [form, setForm] = useState<PayslipFormState>(initialFormState);
  const [activeTab, setActiveTab] = useState('basicInformation');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [computing, setComputing] = useState(false);
  const [payslipLines, setPayslipLines] = useState<any[]>([]);
  const [workedDays, setWorkedDays] = useState<any[]>([]);
  const [hasComputedData, setHasComputedData] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [scrollToField, setScrollToField] = useState<string | null>(null);
  const [currentPayslipId, setCurrentPayslipId] = useState<number | null>(payslipId);
  const [dropdownOptions, setDropdownOptions] = useState<any>({
    employees: [], 
    salaryStructures: [], 
    payslipRuns: [],
  });
  
  // Refs for scrolling to fields
  const employeeRef = useRef<HTMLDivElement>(null);
  const dateFromRef = useRef<HTMLInputElement>(null);
  const dateToRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Clear validation errors when form opens
      setValidationErrors({});
      setScrollToField(null);
      
      // Set current payslip ID
      setCurrentPayslipId(payslipId);
      
      // Reset form to initial state when opening for new payslip
      if (!payslipId) {
        setForm(initialFormState);
        setPayslipLines([]);
        setActiveTab('basicInformation');
      }

      const fetchAllData = async () => {
        setLoading(true);
        try {
          console.log('Fetching dropdown data...');
          const [employees, salaryStructures, payslipRuns] = await Promise.all([
            fetchEmployeesData(),
            fetchSalaryStructures(),
            fetchPayslipRuns(),
          ]);
           
          console.log('Dropdown data received:', {
            employees: employees?.length || 0,
            salaryStructures: salaryStructures?.length || 0,
            payslipRuns: payslipRuns?.length || 0
          });
        
          console.log('Dropdown data received:', {
            employees: employees,
            salaryStructures: salaryStructures,
            payslipRuns: payslipRuns
          });
          
          
          setDropdownOptions({ employees, salaryStructures, payslipRuns });

          if (payslipId) {
            const payslipData = await fetchPayslipById(payslipId);
            setForm(prev => ({ ...prev, ...payslipData }));
            
            // Load existing payslip lines if editing
            let loadedLines: any[] = [];
            try {
              loadedLines = await getPayslipLines(payslipId);
              console.log('Loaded existing payslip lines:', loadedLines.length);
              setPayslipLines(loadedLines);
            } catch (error) {
              console.log('No existing payslip lines found or error loading them:', error);
              setPayslipLines([]);
            }
            
            // Load existing worked days if editing
            let loadedWorkedDays: any[] = [];
            try {
              loadedWorkedDays = await getPayslipWorkedDays(payslipId);
              console.log('Loaded existing worked days:', loadedWorkedDays.length);
              setWorkedDays(loadedWorkedDays);
            } catch (error) {
              console.log('No existing worked days found or error loading them:', error);
              setWorkedDays([]);
            }
            
            // Check if this payslip has computed data
            const hasLines = loadedLines.length > 0 || loadedWorkedDays.length > 0;
            setHasComputedData(hasLines);
            console.log('Payslip has computed data:', hasLines);
          }
        } catch (error: any) {
          console.error('Error fetching dropdown data:', error);
          let errorMessage = 'Failed to load initial data.';
          if (error.response?.data?.error?.data?.message) {
            errorMessage = error.response.data.error.data.message;
          } else if (error.message) {
            errorMessage = error.message;
          }
          toast.error(errorMessage);
        } finally {
          setLoading(false);
        }
      };

      fetchAllData();
    }
  }, [isOpen, payslipId]);

  // Handle scrolling to field with error
  useEffect(() => {
    if (scrollToField) {
      const scrollToElement = () => {
        let targetRef: React.RefObject<any> | null = null;
        
        switch (scrollToField) {
          case 'employee_id':
            targetRef = employeeRef;
            break;
          case 'date_from':
            targetRef = dateFromRef;
            break;
          case 'date_to':
            targetRef = dateToRef;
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

  const handleInputChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    // Clear validation error for this field when user starts typing
    if (validationErrors[key]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const handleEmployeeChange = async (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[key]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
    
    // If employee is selected, auto-fill contract and structure
    if (key === 'employee_id' && value) {
      const employeeId = Array.isArray(value) ? value[0] : value;
      
      try {
        console.log('Fetching employee data for ID:', employeeId);
        
        // Get employee data including contract and structure
        const [employeeData, employeeContract] = await Promise.all([
          getEmployeeSalaryStructure(employeeId),
          getEmployeeContract(employeeId)
        ]);
        
        console.log('Employee data:', employeeData);
        console.log('Employee contract:', employeeContract);
        
        // Auto-fill structure from contract (employee doesn't have struct_id directly)
        let structureToUse: [number, string] | '' = '';
        if (employeeContract && employeeContract.struct_id) {
          // Get the structure name to create proper [id, name] format
          try {
            const structureId = Array.isArray(employeeContract.struct_id) ? employeeContract.struct_id[0] : employeeContract.struct_id;
            const structureName = Array.isArray(employeeContract.struct_id) ? employeeContract.struct_id[1] : '';
            
            // If we don't have the name, try to get it from the structure  
            if (!structureName && structureId) {
              const structureResponse = await axiosInstance.post('/web/dataset/call_kw', {
                jsonrpc: '2.0',
                method: 'call',  
                params: {
                  model: 'hr.payroll.structure',
                  method: 'read',
                  args: [[structureId], ['id', 'name']],
                  kwargs: {}
                }
              });
              if (structureResponse.data.result && structureResponse.data.result[0]) {
                structureToUse = [structureId, structureResponse.data.result[0].name];
              } else {
                structureToUse = [structureId, ''];
              }
            } else {
              structureToUse = [structureId, structureName];
            }
          } catch (error) {
            console.error('Error getting structure name:', error);
            // Fallback to just the ID
            const structureId = Array.isArray(employeeContract.struct_id) ? employeeContract.struct_id[0] : employeeContract.struct_id;
            structureToUse = [structureId, ''];
          }
        }
        
        // Auto-fill contract
        let contractToUse: [number, string] | '' = '';
        if (employeeContract) {
          contractToUse = [employeeContract.id, employeeContract.name];
        }
          
        // Update form with auto-filled values
        setForm(prev => ({
          ...prev,
          struct_id: structureToUse as [number, string] | '' || '',
          contract_id: contractToUse,
        }));
        
        if (structureToUse) {
          toast.success(`Auto-filled salary structure: ${structureToUse[1]}`);
        }
        if (contractToUse) {
          toast.success(`Auto-filled contract: ${contractToUse[1]}`);
        }
        
      } catch (error: any) {
        console.error('Error fetching employee data:', error);
        toast.error('Failed to auto-fill employee data');
      }
    }
  };

  const validateForm = () => {
    const errors: {[key: string]: string} = {};

    // Employee validation
    if (!form.employee_id) {
      errors.employee_id = 'Employee is required';
    }

    // Date From validation
    if (!form.date_from) {
      errors.date_from = 'Date From is required';
    }

    // Date To validation
    if (!form.date_to) {
      errors.date_to = 'Date To is required';
    }

    // Date range validation
    if (form.date_from && form.date_to) {
      const dateFrom = new Date(form.date_from);
      const dateTo = new Date(form.date_to);
      if (dateTo <= dateFrom) {
        errors.date_to = 'Date To must be after Date From';
      }
    }

    setValidationErrors(errors);
    
    // If there are errors, scroll to the first one
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];
      setScrollToField(firstErrorField);
    }
    
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      const payload: any = {
        ...form,
        employee_id: form.employee_id ? (Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id) : false,
        contract_id: form.contract_id ? (Array.isArray(form.contract_id) ? form.contract_id[0] : form.contract_id) : false,
        struct_id: form.struct_id ? (Array.isArray(form.struct_id) ? form.struct_id[0] : form.struct_id) : false,
        payslip_run_id: form.payslip_run_id ? (Array.isArray(form.payslip_run_id) ? form.payslip_run_id[0] : form.payslip_run_id) : false,
        // Handle date fields properly
        date_from: form.date_from || false,
        date_to: form.date_to || false,
      };

      // Remove empty string values that could cause database errors
      if (payload.name === '') payload.name = false;
      if (payload.number === '') payload.number = false;

      let payslipIdToUse = currentPayslipId;

      if (currentPayslipId) {
        await updatePayslip(currentPayslipId, payload);
        toast.success('Payslip updated successfully!');
        onPayslipUpdated();
      } else {
        payslipIdToUse = await createPayslip(payload);
        setCurrentPayslipId(payslipIdToUse);
        toast.success('Payslip created successfully!');
        onPayslipCreated();
        // Set the payslip ID for computing
        if (payslipIdToUse) {
          setForm(prev => ({ ...prev, id: payslipIdToUse }));
        }
      }

      // If we have computed data (salary lines or worked days), ensure it's persisted
      if (payslipIdToUse && (payslipLines.length > 0 || workedDays.length > 0)) {
        console.log('Ensuring computed data is persisted for payslip ID:', payslipIdToUse);
        
        // Re-save the payslip to ensure computed data is persisted
        await updatePayslip(payslipIdToUse, payload);
        
        // Verify the data is still there by reloading it
        try {
          const [reloadedLines, reloadedWorkedDays] = await Promise.all([
            getPayslipLines(payslipIdToUse),
            getPayslipWorkedDays(payslipIdToUse).catch(() => [])
          ]);
          
          console.log('Verified persisted data - Lines:', reloadedLines.length, 'Worked Days:', reloadedWorkedDays.length);
          
          if (reloadedLines.length === 0 && payslipLines.length > 0) {
            console.warn('Computed salary lines were lost during save, attempting to recompute...');
            // If lines were lost, try to recompute them
            await computePayslip(payslipIdToUse);
            const newLines = await getPayslipLines(payslipIdToUse);
            console.log('Recomputed lines:', newLines.length);
          }
        } catch (error) {
          console.error('Error verifying persisted data:', error);
        }
      }

      // Clear validation errors on successful save
      setValidationErrors({});
      setScrollToField(null);
      onClose();
    } catch (error: any) {
      let errorMessage = 'Failed to save payslip';
      
      if (error.response?.data?.error?.data?.message) {
        errorMessage = error.response.data.error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleComputeSheet = async () => {
    // Validate form
    if (!validateForm()) {
      return;
    }

    setComputing(true);
    try {
      // First, ensure we have a payslip to compute
      let payslipIdToUse = currentPayslipId;
      
      if (!payslipIdToUse) {
        // Create payslip first if it doesn't exist
        const payload: any = {
          ...form,
          employee_id: form.employee_id ? (Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id) : false,
          contract_id: form.contract_id ? (Array.isArray(form.contract_id) ? form.contract_id[0] : form.contract_id) : false,
          struct_id: form.struct_id ? (Array.isArray(form.struct_id) ? form.struct_id[0] : form.struct_id) : false,
          payslip_run_id: form.payslip_run_id ? (Array.isArray(form.payslip_run_id) ? form.payslip_run_id[0] : form.payslip_run_id) : false,
          date_from: form.date_from || false,
          date_to: form.date_to || false,
        };

        if (payload.name === '') payload.name = false;
        if (payload.number === '') payload.number = false;

        payslipIdToUse = await createPayslip(payload);
        setCurrentPayslipId(payslipIdToUse);
        setForm(prev => ({ ...prev, id: payslipIdToUse }));
        toast.success('Payslip created successfully!');
      }

      console.log('Computing payslip sheet for ID:', payslipIdToUse);
      
      // Validate employee has salary structure and check rules from both sources
      const employeeId = form.employee_id ? (Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id) : null;
      if (employeeId) {
        console.log('Checking employee salary structure for ID:', employeeId);
        const employeeData = await getEmployeeSalaryStructure(employeeId);
        console.log('Employee data:', employeeData);
        
        // Check if employee has a contract with salary structure
        if (!form.contract_id) {
          toast.error('Employee does not have a contract assigned. Please assign a contract to the employee first.');
          return;
        }
        
        // Get contract data to check structure
        const contractId = Array.isArray(form.contract_id) ? form.contract_id[0] : form.contract_id;
        const contractData = await getEmployeeContract(employeeId);
        
        if (!contractData || !contractData.struct_id) {
          toast.error('Employee contract does not have a salary structure assigned. Please assign a salary structure to the contract first.');
          return;
        }
        
        // Check if salary structure has rules
        const structureId = contractData.struct_id[0];
        console.log('Checking salary structure rules for ID:', structureId);
        const salaryRules = await getSalaryStructureRules(structureId);
        console.log('Salary rules from employee structure:', salaryRules);
        
        // Also check contract rules if contract is available
        let contractRules: any[] = [];
        if (form.contract_id) {
          const contractId = Array.isArray(form.contract_id) ? form.contract_id[0] : form.contract_id;
          console.log('Checking contract salary rules for contract ID:', contractId);
          contractRules = await getContractSalaryRules(contractId);
          console.log('Salary rules from contract structure:', contractRules);
        }
        
        // Check if we have any rules at all
        const totalRules = salaryRules.length + contractRules.length;
        if (totalRules === 0) {
          toast.error('No salary rules found in either employee structure or contract structure. Please add salary rules to the structures first.');
          return;
        }
        
        console.log(`Found ${salaryRules.length} rules from employee structure and ${contractRules.length} rules from contract structure (total: ${totalRules})`);
        
        // Show detailed rule information
        if (salaryRules.length > 0) {
          console.log('Employee structure rules:', salaryRules.map(rule => ({ id: rule.id, name: rule.name, code: rule.code })));
        }
        if (contractRules.length > 0) {
          console.log('Contract structure rules:', contractRules.map(rule => ({ id: rule.id, name: rule.name, code: rule.code })));
        }
      }

      // Trigger the onchange to populate worked days first
      await triggerPayslipOnchange(payslipIdToUse);
      
      // Now compute the salary lines
      await computePayslip(payslipIdToUse);
      
      // Get the actual salary rules that Odoo used during computation
      console.log('Getting salary rules that Odoo used for computation...');
      const payslipRules = await getPayslipSalaryRules(payslipIdToUse);
      console.log('Salary rules used by Odoo for computation:', payslipRules);
      
      // Get detailed payslip information
      const payslipDetails = await getPayslipDetails(payslipIdToUse);
      console.log('Payslip details after computation:', payslipDetails);
      
      // Fetch the computed payslip lines
      const lines = await getPayslipLines(payslipIdToUse);
      console.log('Payslip lines computed:', lines);
      
      // Fetch worked days data
      try {
        const workedDaysData = await getPayslipWorkedDays(payslipIdToUse);
        console.log('Worked days loaded:', workedDaysData);
        setWorkedDays(workedDaysData);
      } catch (error) {
        console.log('No worked days found or error loading them:', error);
        setWorkedDays([]);
      }
      
      // Save the payslip to persist the computed data
      const payload: any = {
        ...form,
        employee_id: form.employee_id ? (Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id) : false,
        contract_id: form.contract_id ? (Array.isArray(form.contract_id) ? form.contract_id[0] : form.contract_id) : false,
        struct_id: form.struct_id ? (Array.isArray(form.struct_id) ? form.struct_id[0] : form.struct_id) : false,
        payslip_run_id: form.payslip_run_id ? (Array.isArray(form.payslip_run_id) ? form.payslip_run_id[0] : form.payslip_run_id) : false,
        date_from: form.date_from || false,
        date_to: form.date_to || false,
      };

      // Remove empty string values
      if (payload.name === '') payload.name = false;
      if (payload.number === '') payload.number = false;

      // Save the payslip with computed data
      await updatePayslip(payslipIdToUse, payload);
      
      // Verify the computed data is properly saved by reloading it
      try {
        const [savedLines, savedWorkedDays] = await Promise.all([
          getPayslipLines(payslipIdToUse),
          getPayslipWorkedDays(payslipIdToUse).catch(() => [])
        ]);
        
        console.log('Computed data verification - Lines saved:', savedLines.length, 'Worked Days saved:', savedWorkedDays.length);
        
        // Update the state with the verified data
        setPayslipLines(savedLines);
        setWorkedDays(savedWorkedDays);
        setHasComputedData(savedLines.length > 0 || savedWorkedDays.length > 0);
      } catch (error) {
        console.error('Error verifying saved computed data:', error);
      }
      
      if (lines.length === 0) {
        toast.warning('Computation completed but no salary lines were generated. Please check if the salary structure has salary rules configured.');
      } else {
        toast.success(`Sheet computed and saved successfully! Generated ${lines.length} salary lines and persisted the data.`);
      }
      
      setPayslipLines(lines);
      // Don't call onPayslipCreated() here - let user manually save the payslip
    } catch (error: any) {
      console.error('Error computing payslip:', error);
      let errorMessage = 'Failed to compute sheet';
      
      if (error.response?.data?.error?.data?.message) {
        errorMessage = error.response.data.error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setComputing(false);
    }
  };



  const tabs = [
    { id: 'basicInformation', label: 'Basic Information' },
    { id: 'salaryDetails', label: 'Salary Details' },
    { id: 'workedDaysInputs', label: 'Worked Days' },
    // { id: 'advancedSettings', label: 'Advanced Settings' },
  ];

  if (!isOpen) return <></>;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {payslipId ? 'Edit Payslip' : 'New Payslip'}
            </h2>
            {saving && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Saving...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6z" />
                </svg>
                Employee: {form.employee_id ? (Array.isArray(form.employee_id) ? form.employee_id[1] : form.employee_id) : 'Not Selected'}
              </span>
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
            { label: 'Payroll', path: '/payroll' },
            { label: 'Payslips', path: '/payroll/payslips' },
            { label: payslipId ? 'Edit' : 'New' }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Basic Payslip Details */}
          <div className="p-4 sm:p-6 border-b border-gray-200 relative">
            {/* Status indicator positioned absolutely in the top-right corner */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                form.state === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                form.state === 'done' ? 'bg-green-100 text-green-800' :
                form.state === 'verify' ? 'bg-blue-100 text-blue-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {form.state ? form.state.charAt(0).toUpperCase() + form.state.slice(1) : 'Draft'}
              </div>
            </div>

                         {/* First row: Employee, Contract, Salary Structure (with right padding for status) */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pr-20 sm:pr-24">
               <div className="col-span-1" ref={employeeRef}>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Employee *</label>
                 <div className={validationErrors.employee_id ? 'border border-red-500 rounded-md' : ''}>
                   <CommonSelect
                     fieldKey="employee_id"
                     label="Employee"
                     value={form.employee_id}
                     options={dropdownOptions.employees || []}
                     onChange={handleEmployeeChange}
                   />
                 </div>
                 {validationErrors.employee_id && (
                   <p className="mt-1 text-sm text-red-600">{validationErrors.employee_id}</p>
                 )}
                 {loading ? (
                   <div className="text-xs text-blue-500 mt-1">
                     Loading employees...
                   </div>
                 ) : dropdownOptions.employees && (
                   <div className="text-xs text-gray-500 mt-1">
                     {dropdownOptions.employees.length} employees loaded
                   </div>
                 )}
               </div>
               <div className="col-span-1">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Contract (Auto-filled)</label>
                 <input
                   type="text"
                   value={form.contract_id ? (Array.isArray(form.contract_id) ? form.contract_id[1] : form.contract_id) : ''}
                   className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-600"
                   placeholder="Select employee to auto-fill"
                   readOnly
                 />
                 <div className="text-xs text-blue-500 mt-1">
                   Auto-filled from employee
                 </div>
               </div>
               <div className="col-span-1">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Salary Structure (Auto-filled)</label>
                 <input
                   type="text"
                   value={form.struct_id ? (Array.isArray(form.struct_id) ? form.struct_id[1] : form.struct_id) : ''}
                   className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-600"
                   placeholder="Select employee to auto-fill"
                   readOnly
                 />
                 <div className="text-xs text-blue-500 mt-1">
                   Auto-filled from employee
                 </div>
               </div>
             </div>

             {/* Second row: Payslip Run, Date From, Date To (with right padding for status) */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
               <div className="col-span-1">
                 <label className="block text-sm font-medium text-gray-700 mb-1">Payslip Run</label>
                 <CommonSelect
                   fieldKey="payslip_run_id"
                   label="Payslip Run"
                   value={form.payslip_run_id}
                   options={dropdownOptions.payslipRuns || []}
                   onChange={handleInputChange}
                 />
                 {loading ? (
                   <div className="text-xs text-blue-500 mt-1">
                     Loading runs...
                   </div>
                 ) : dropdownOptions.payslipRuns && (
                   <div className="text-xs text-gray-500 mt-1">
                     {dropdownOptions.payslipRuns.length} runs loaded
                   </div>
                 )}
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Date From *</label>
                 <input
                   ref={dateFromRef}
                   type="date"
                   value={form.date_from || ''}
                   onChange={(e) => handleInputChange('date_from', e.target.value)}
                   className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                     validationErrors.date_from ? 'border-red-500' : 'border-gray-300'
                   }`}
                   required
                 />
                 {validationErrors.date_from && (
                   <p className="mt-1 text-sm text-red-600">{validationErrors.date_from}</p>
                 )}
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Date To *</label>
                 <input
                   ref={dateToRef}
                   type="date"
                   value={form.date_to || ''}
                   onChange={(e) => handleInputChange('date_to', e.target.value)}
                   className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                     validationErrors.date_to ? 'border-red-500' : 'border-gray-300'
                   }`}
                   required
                 />
                 {validationErrors.date_to && (
                   <p className="mt-1 text-sm text-red-600">{validationErrors.date_to}</p>
                 )}
               </div>
             </div>

                         {/* Third row: Reference, Credit Note (with right padding for status) */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
                 <input
                   type="text"
                   value={form.number || ''}
                   onChange={(e) => handleInputChange('number', e.target.value)}
                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                   placeholder="Enter reference"
                 />
               </div>
               <div className="col-span-2">
                 {/* <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                   <input
                     type="checkbox"
                     checked={form.credit_note || false}
                     onChange={(e) => handleInputChange('credit_note', e.target.checked)}
                     className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                   />
                   Credit Note
                 </label> */}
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

                {/* Payslip Information Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Payslip Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payslip Name</label>
                      <input
                        type="text"
                        value={form.name || ''}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter payslip name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                        value={form.state || 'draft'}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="draft">Draft</option>
                        <option value="verify">Verify</option>
                        <option value="done">Done</option>
                        <option value="cancel">Cancel</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Period Information Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    Period Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Period Start Date</label>
                      <input
                        type="date"
                        value={form.date_from || ''}
                        onChange={(e) => handleInputChange('date_from', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Period End Date</label>
                      <input
                        type="date"
                        value={form.date_to || ''}
                        onChange={(e) => handleInputChange('date_to', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'salaryDetails' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold text-gray-800">Salary Details</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6H8v4H4v2h4v4h2v-4h4v-2h-4V6zm9-1.5v14a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 010 18.5v-14A1.5 1.5 0 011.5 3h15A1.5 1.5 0 0120 4.5z" />
                  </svg>
                  </div>
                </div>

                {payslipLines.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                    <h4 className="text-md font-medium text-gray-700">Computed Salary Lines</h4>
                      <span className="text-sm text-green-600 font-medium">
                        {payslipLines.filter((line) => line.code !== 'SG_CPF_EMPLOYER').length} line(s) computed
                      </span>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {payslipLines
                            .filter((line) => line.code !== 'SG_CPF_EMPLOYER')
                            .map((line, index) => {
                              const category = line.category_id ? line.category_id[1] : '';  
                              const isDeduction = category === 'Deduction';
                              const totalValue = line.amount ? parseFloat(line.amount) : 0;

                              return (
                            <tr key={line.id || index} className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{line.name || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{category}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{line.quantity || '-'}</td>
                                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${isDeduction ? 'text-red-600' : 'text-green-600'}`}>
                                    ${totalValue.toFixed(2)}
                              </td>
                            </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>

                    {/* Summary Section */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-3">Salary Summary</h5>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {(() => {
                          // Calculate totals based on Total column values
                          const totals = payslipLines.reduce((acc, line) => {
                            let total = line.amount ? parseFloat(line.amount) : 0;
                            const category = line.category_id ? line.category_id[1] : '';
                            const code = line.code || '';
                            const name = line.name || '';

                            // Handle negative amounts for deductions properly
                            if (category === 'Deduction' || code === 'PT' || code === 'SG_CPF_EMPLOYEE' || name.toLowerCase().includes('deduction')) {
                              // For deductions, ensure we use the absolute value
                              total = Math.abs(total);
                            }

                            if (category === 'Basic' || category === 'Allowance') {
                              acc.totalEarnings += total;
                            } else if (category === 'Deduction') {
                              acc.totalDeductions += total;
                            }

                            return acc;
                          }, { totalEarnings: 0, totalDeductions: 0 });

                          const netPay = totals.totalEarnings - totals.totalDeductions;

                          return (
                            <>
                              <div>
                                <span className="text-xs text-gray-500">Total Earnings</span>
                                <div className="text-lg font-semibold text-green-600">
                                  ${totals.totalEarnings.toFixed(2)}
                                </div>
                              </div>
                              <div>
                                <span className="text-xs text-gray-500">Total Deductions</span>
                                <div className="text-lg font-semibold text-red-600">
                                  ${totals.totalDeductions.toFixed(2)}
                                </div>
                              </div>
                              <div>
                                <span className="text-xs text-gray-500">Net Pay</span>
                                <div className="text-lg font-semibold text-blue-600">
                                  ${netPay.toFixed(2)}
                                </div>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-yellow-800">
                        No salary lines found. This payslip has not been computed yet. Use the "Compute Sheet" button to generate salary lines.
                      </span>
                    </div>
                  </div>
                )}
                  </div>
                )}

            {activeTab === 'workedDaysInputs' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Worked Days</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                  </div>

                {/* Worked Days Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-md font-medium text-gray-700">WORKED DAYS</h4>
                  </div>

                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Days</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contract</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {workedDays.length > 0 ? (
                          workedDays.map((day, index) => (
                            <tr key={day.id || index} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {day.name || 'Normal Working Days paid at 100%'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {day.code || 'WORK100'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {day.number_of_days || '21.00'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {day.number_of_hours || '147.00'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {form.contract_id ? (Array.isArray(form.contract_id) ? form.contract_id[1] : form.contract_id) : 'Contract'}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">
                              No worked days found. Worked days will be generated when you compute the sheet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'advancedSettings' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Advanced Settings</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Credit Note</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.credit_note || false}
                        onChange={(e) => handleInputChange('credit_note', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-600">Mark as credit note</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
                    <input
                      type="text"
                      value={form.number || ''}
                      onChange={(e) => handleInputChange('number', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter reference number"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
            {/* Left side - Compute Sheet button */}
            <div>
              <button
                type="button"
                onClick={handleComputeSheet}
                disabled={!form.employee_id || !form.date_from || !form.date_to || computing}
                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                {computing ? 'Computing...' : 'Compute Sheet'}
              </button>
              <div className="text-xs text-gray-500 mt-1">
                Generate worked days and salary lines
              </div>
            </div>
            
            {/* Right side - Cancel and Save buttons */}
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : (payslipId ? 'Update Payslip' : 'Create Payslip')}
              </button>
            </div>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
};

export default PayslipForm; 
