import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import CommonSelect from '../CommnSelect/CommonSelect';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import {
  fetchPayslipById,
  updatePayslip,
  getPayslipLines,
  getPayslipDetails,
  fetchEmployees,
  fetchSalaryStructures,
  fetchPayslipRuns,
  getPayslipWorkedDays,
  deleteWorkedDay,
  generateWorkedDaysForPayslip,
  triggerPayslipOnchange,
  computePayslip
} from '../../../services/payslipApiService';
import './Payslip.scss';

interface PayslipProps {
  payslipId: number;
  onClose: () => void;
  onPayslipUpdated?: () => void;
}

interface PayslipFormState {
  id?: number;
  name: string;
  employee_id: [number, string] | '';
  date_from: string;
  date_to: string;
  state: string;
  struct_id: [number, string] | '';
  contract_id: [number, string] | '';
  number: string;
  credit_note: boolean;
  payslip_run_id: [number, string] | '';
  worked_days_line_ids: number[];
  input_line_ids: number[];
  line_ids: number[];
}

const Payslip: React.FC<PayslipProps> = ({ payslipId, onClose, onPayslipUpdated }) => {
  const [form, setForm] = useState<PayslipFormState>({
    name: '',
    employee_id: '',
    date_from: '',
    date_to: '',
    state: '',
    struct_id: '',
    contract_id: '',
    number: '',
    credit_note: false,
    payslip_run_id: '',
    worked_days_line_ids: [],
    input_line_ids: [],
    line_ids: []
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [salaryStructures, setSalaryStructures] = useState<any[]>([]);
  const [payslipRuns, setPayslipRuns] = useState<any[]>([]);
  const [payslipLines, setPayslipLines] = useState<any[]>([]);
  const [workedDays, setWorkedDays] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'basicInformation' | 'salaryDetails' | 'workedDaysInputs' | 'advancedSettings'>('basicInformation');

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        // Load payslip details
        const payslipData = await fetchPayslipById(payslipId);
        console.log('Payslip data:', payslipData);
        console.log('Employee ID from payslip:', payslipData.employee_id);

        // Load payslip lines
        const lines = await getPayslipLines(payslipId);
        console.log('Payslip lines loaded:', lines);

        // Load worked days
        const workedDaysData = await getPayslipWorkedDays(payslipId).catch(error => {
          console.error('Error loading worked days:', error);
          return [];
        });
        console.log('Worked days loaded:', workedDaysData);

        // ===== AUTO-POPULATION APPROACH (COMMENTED OUT FOR FUTURE USE) =====
        // This approach automatically triggers onchange when no worked days are found
        // To re-enable this behavior, uncomment the following code block:
        /*
        if (workedDaysData.length === 0 && payslipData.employee_id && payslipData.date_from && payslipData.date_to) {
          try {
            console.log('No worked days found, attempting to trigger onchange...');
            await triggerPayslipOnchange(payslipId);
            
            // Reload worked days after triggering onchange
            const newWorkedDaysData = await getPayslipWorkedDays(payslipId).catch(error => {
              console.error('Error loading worked days after onchange:', error);
              return [];
            });
            
            console.log('Worked days after onchange:', newWorkedDaysData);
            
            setWorkedDays(newWorkedDaysData);
          } catch (error) {
            console.error('Error triggering onchange:', error);
          }
        } else {
          setWorkedDays(workedDaysData);
        }
        */
         
        // ===== MANUAL APPROACH (CURRENT) =====
        // Simply set the worked days data without auto-population
        setWorkedDays(workedDaysData);
 
        // Add Total column to each line  
        const linesWithTotal = lines.map((line: any) => {
          const amount = parseFloat(line.amount) || 0;
          const rate = parseFloat(line.rate) || 0;
          const quantity = parseFloat(line.quantity) || 1;
          const total = amount * (rate / 100) * quantity;

          return {
            ...line,
            total: total.toFixed(2),
            totalValue: total // Keep numeric value for calculations
          };
        });

        console.log('Lines with Total column:', linesWithTotal);
        setPayslipLines(linesWithTotal);

        // Load dropdown data
        const [employeesData, structuresData, runsData] = await Promise.all([
          fetchEmployees(),
          fetchSalaryStructures(),
          fetchPayslipRuns()
        ]);

        setEmployees(employeesData);
        setSalaryStructures(structuresData);
        setPayslipRuns(runsData);

        console.log('Employees loaded:', employeesData);
        console.log('Employee ID from payslip:', payslipData.employee_id);

        // Ensure employee_id is in the correct format
        let employeeId = payslipData.employee_id;
        if (employeeId && Array.isArray(employeeId)) {
          // If it's already in [id, name] format, use it as is
          employeeId = employeeId;
        } else if (employeeId && typeof employeeId === 'number') {
          // If it's just the ID, find the employee name
          const employee = employeesData.find(emp => emp.id === employeeId);
          if (employee) {
            employeeId = [employeeId, employee.name];
          }
        } else if (employeeId && typeof employeeId === 'object' && employeeId.id) {
          // If it's an object with id property
          const employee = employeesData.find(emp => emp.id === employeeId.id);
          if (employee) {
            employeeId = [employeeId.id, employee.name];
          }
        }

        console.log('Processed employee_id:', employeeId);

        // Set form data
        setForm({
          id: payslipData.id,
          name: payslipData.name || '',
          employee_id: employeeId || '',
          date_from: payslipData.date_from || '',
          date_to: payslipData.date_to || '',
          state: payslipData.state || '',
          struct_id: payslipData.struct_id || '',
          contract_id: payslipData.contract_id || '',
          number: payslipData.number || '',
          credit_note: payslipData.credit_note || false,
          payslip_run_id: payslipData.payslip_run_id || '',
          worked_days_line_ids: payslipData.worked_days_line_ids || [],
          input_line_ids: payslipData.input_line_ids || [],
          line_ids: payslipData.line_ids || []
        });

      } catch (error: any) {
        console.error('Error loading payslip:', error);
        toast.error('Failed to load payslip details');
      } finally {
        setLoading(false);
      }
    };

    if (payslipId) {
      loadData();
    }
  }, [payslipId]);

  const handleFieldChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.employee_id || !form.date_from || !form.date_to) {
      toast.error('Employee, Date From, and Date To are required.');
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
        date_from: form.date_from || false,
        date_to: form.date_to || false,
      };

      // Remove empty string values
      if (payload.name === '') payload.name = false;
      if (payload.number === '') payload.number = false;

      await updatePayslip(payslipId, payload);
      toast.success('Payslip updated successfully!');
      onPayslipUpdated?.();
      onClose();
    } catch (error: any) {
      let errorMessage = 'Failed to update payslip';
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

  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-gray-600">Loading payslip details...</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'basicInformation' as const, label: 'Basic Information' },
    { id: 'salaryDetails' as const, label: 'Salary Details' },
    { id: 'workedDaysInputs' as const, label: 'Worked Days' },
    { id: 'advancedSettings' as const, label: 'Advanced Settings' },
  ];

  const handleDeleteWorkedDay = async (workedDayId: number) => {
    try {
      await deleteWorkedDay(workedDayId);
      toast.success('Worked day deleted successfully!');
      setWorkedDays(workedDays.filter(day => day.id !== workedDayId));
      onPayslipUpdated?.();
    } catch (error: any) {
      let errorMessage = 'Failed to delete worked day';
      if (error.response?.data?.error?.data?.message) {
        errorMessage = error.response.data.error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    }
  };



  const handleAddWorkedDay = async () => {
    try {
      if (!form.employee_id || !form.date_from || !form.date_to) {
        toast.error('Employee and date range are required to add worked days');
        return;
      }

      const employeeId = Array.isArray(form.employee_id) ? form.employee_id[0] : form.employee_id;
      await generateWorkedDaysForPayslip(payslipId, employeeId, form.date_from, form.date_to);
      
      // Reload worked days
      const newWorkedDays = await getPayslipWorkedDays(payslipId);
      setWorkedDays(newWorkedDays);
      toast.success('Worked days generated successfully!');
      onPayslipUpdated?.();
    } catch (error: any) {
      let errorMessage = 'Failed to generate worked days';
      if (error.response?.data?.error?.data?.message) {
        errorMessage = error.response.data.error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    }
  };

  const handleComputeSheet = async () => {
    try {
      if (!form.employee_id || !form.date_from || !form.date_to) {
        toast.error('Employee and date range are required to compute sheet');
        return;
      }

      // Show loading state
      toast.info('Computing sheet...');

      // Trigger the onchange to populate worked days
      await triggerPayslipOnchange(payslipId);
      
      // Reload worked days after triggering onchange
      const newWorkedDays = await getPayslipWorkedDays(payslipId);
      setWorkedDays(newWorkedDays);
      
      // Now compute the salary lines
      await computePayslip(payslipId);
      
      // Reload payslip lines after computation
      const newPayslipLines = await getPayslipLines(payslipId);
      
      // Add Total column to each line
      const linesWithTotal = newPayslipLines.map((line: any) => {
        const amount = parseFloat(line.amount) || 0;
        const rate = parseFloat(line.rate) || 0;
        const quantity = parseFloat(line.quantity) || 1;
        const total = amount * (rate / 100) * quantity;

        return {
          ...line,
          total: total.toFixed(2),
          totalValue: total // Keep numeric value for calculations
        };
      });
      
      setPayslipLines(linesWithTotal);
      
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

      await updatePayslip(payslipId, payload);
      
      toast.success('Sheet computed and saved successfully! Worked days and salary lines have been populated and persisted.');
      onPayslipUpdated?.();
    } catch (error: any) {
      let errorMessage = 'Failed to compute sheet';
      if (error.response?.data?.error?.data?.message) {
        errorMessage = error.response.data.error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    }
  };



  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              Payslip Details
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
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'Payslips', path: '/dashboard?section=pay-slip' },
            { label: `Payslip ${form.name || payslipId}` }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Basic Payslip Details */}
          <div className="p-4 sm:p-6 border-b border-gray-200 relative">
            {/* Status indicator positioned absolutely in the top-right corner */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${form.state === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                form.state === 'done' ? 'bg-green-100 text-green-800' :
                  form.state === 'verify' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                }`}>
                {form.state ? form.state.charAt(0).toUpperCase() + form.state.slice(1) : 'Draft'}
              </div>
            </div>

            {/* First row: Employee, Contract, Salary Structure (with right padding for status) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pr-20 sm:pr-24">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee *</label>
                <CommonSelect
                  fieldKey="employee_id"
                  label="Employee"
                  value={form.employee_id}
                  options={employees.map(emp => ({ id: emp.id, name: emp.name }))}
                  onChange={handleFieldChange}
                />
                <div className="text-xs text-gray-500 mt-1">
                  Employee cannot be changed after creation
                </div>
              </div>
              <div className="col-span-1">oi
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract (Auto-filled)</label>
                <input
                  type="text"
                  value={form.contract_id ? (Array.isArray(form.contract_id) ? form.contract_id[1] : form.contract_id) : ''}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50 text-gray-600"
                  placeholder="Auto-filled from employee"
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
                  placeholder="Auto-filled from employee"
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
                  options={payslipRuns.map(run => ({ id: run.id, name: run.name }))}
                  onChange={handleFieldChange}
                />
                <div className="text-xs text-gray-500 mt-1">
                  {payslipRuns.length} runs available
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date From *</label>
                <input
                  type="date"
                  value={form.date_from || ''}
                  onChange={(e) => handleFieldChange('date_from', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date To *</label>
                <input
                  type="date"
                  value={form.date_to || ''}
                  onChange={(e) => handleFieldChange('date_to', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
            </div>

            {/* Third row: Reference, Credit Note (with right padding for status) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reference</label>
                <input
                  type="text"
                  value={form.number || ''}
                  onChange={(e) => handleFieldChange('number', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter reference"
                />
              </div>
              <div className="col-span-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1">
                  <input
                    type="checkbox"
                    checked={form.credit_note || false}
                    onChange={(e) => handleFieldChange('credit_note', e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  Credit Note
                </label>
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
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter payslip name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                        value={form.state || 'draft'}
                        onChange={(e) => handleFieldChange('state', e.target.value)}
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
                        onChange={(e) => handleFieldChange('date_from', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Period End Date</label>
                      <input
                        type="date"
                        value={form.date_to || ''}
                        onChange={(e) => handleFieldChange('date_to', e.target.value)}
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
                            {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate (%)</th> */}
                            {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th> */}
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {payslipLines
                            .filter((line) => line.code !== 'SG_CPF_EMPLOYER')
                            .map((line, index) => {
                              const category = line.category_id ? line.category_id[1] : '';  
                              const isDeduction = category === 'Deduction';

                              return (
                                <tr key={line.id || index} className="hover:bg-gray-50">
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{line.name || '-'}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{category}</td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{line.quantity || '-'}</td>
                                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{line.rate || '-'}</td> */}
                                  {/* <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                     ${line.amount ? parseFloat(line.amount).toFixed(2) : '0.00'}
                                   </td> */} 
                                  <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${isDeduction ? 'text-red-600' : 'text-green-600'}`}>
                                    ${line.total || '0.00'}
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
                            let total = line.totalValue || 0; // Use the injected totalValue
                            const category = line.category_id ? line.category_id[1] : '';
                            const code = line.code || '';
                            const name = line.name || '';

                            console.log(`Processing line: ${line.name}, Category: ${category}, Code: ${code}, Original Total: ${total}`);

                            // Handle negative amounts for deductions properly
                            if (category === 'Deduction' || code === 'PT' || code === 'SG_CPF_EMPLOYEE' || name.toLowerCase().includes('deduction')) {
                              // For deductions, ensure we use the absolute value
                              total = Math.abs(total);
                              console.log(`Deduction line: ${line.name}, Adjusted Total: ${total}`);
                            }

                            if (category === 'Basic' || category === 'Allowance') {
                              acc.totalEarnings += total;
                              console.log(`Added to earnings: ${line.name} = ${total}`);
                            } else if (category === 'Deduction') {
                              acc.totalDeductions += total;
                              console.log(`Added to deductions: ${line.name} = ${total}`);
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
                        {/* <div>
                          <span className="text-xs text-gray-500">Lines Count</span>
                          <p className="text-sm font-medium text-gray-700">{payslipLines.length}</p>
                        </div> */}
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
                        No salary lines found. This payslip has not been computed yet. Use the "Compute Sheet" button in the PayslipForm to generate salary lines.
                      </span>
                    </div>
                  </div>
                )}

                {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Basic Salary</label>
                    <input
                      type="number"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50"
                      placeholder="Calculated automatically"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gross Salary</label>
                    <input
                      type="number"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50"
                      placeholder="Calculated automatically"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Net Salary</label>
                    <input
                      type="number"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50"
                      placeholder="Calculated automatically"
                      disabled
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Deductions</label>
                    <input
                      type="number"
                      className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50"
                      placeholder="Calculated automatically"
                      disabled
                    />
                  </div>
                </div> */}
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
                              No worked days found.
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
                        onChange={(e) => handleFieldChange('credit_note', e.target.checked)}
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
                      onChange={(e) => handleFieldChange('number', e.target.value)}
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
                 disabled={!form.employee_id || !form.date_from || !form.date_to}
                 className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
               >
                 Compute Sheet
               </button>
               <div className="text-xs text-gray-500 mt-1">
                 Generate worked days and salary lines
               </div>
             </div>
             
             {/* Right side - Cancel and Update buttons */}
             <div className="flex items-center gap-4">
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
                 className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 {saving ? 'Saving...' : 'Update Payslip'}
               </button>
             </div>
           </div>
        </form>
      </div>
    </div>
  );
};

export default Payslip; 