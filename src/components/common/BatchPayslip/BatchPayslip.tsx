import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import { fetchEmployees } from '../../../services/employeeApiService';
import { fetchSalaryStructures } from '../../../services/salaryStructureApiService';
import { createPayslip } from '../../../services/payslipApiService';
import './BatchPayslip.scss';

interface Employee {
  id: number;
  name: string;
  work_email?: string;
  work_phone?: string;
  job_id?: [number, string];
  category_ids?: [number, string][];
  image_1920?: string;
  user_id?: [number, string];
}

interface SalaryStructure {
  id: number;
  name: string;
  code: string;
}

interface BatchPayslipForm {
  selectedEmployees: number[];
  salaryStructureId: number | null;
  dateFrom: string;
  dateTo: string;
  name: string;
}

const BatchPayslip: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [form, setForm] = useState<BatchPayslipForm>({
    selectedEmployees: [],
    salaryStructureId: null,
    dateFrom: '',
    dateTo: '',
    name: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [employeesData, structuresData] = await Promise.all([
        fetchEmployees(),
        fetchSalaryStructures()
      ]);
      setEmployees(employeesData || []);
      setSalaryStructures(structuresData || []);
    } catch (error: any) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleEmployeeSelection = (employeeId: number, selected: boolean) => {
    setForm(prev => ({
      ...prev,
      selectedEmployees: selected
        ? [...prev.selectedEmployees, employeeId]
        : prev.selectedEmployees.filter(id => id !== employeeId)
    }));
  };

  const handleSelectAllEmployees = (selected: boolean) => {
    setForm(prev => ({
      ...prev,
      selectedEmployees: selected ? employees.map(emp => emp.id) : []
    }));
  };

  const handleInputChange = (field: keyof BatchPayslipForm, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleGeneratePayslips = async (e: React.FormEvent) => {
    e.preventDefault();

    if (form.selectedEmployees.length === 0) {
      toast.error('Please select at least one employee');
      return;
    }

    if (!form.salaryStructureId) {
      toast.error('Please select a salary structure');
      return;
    }

    if (!form.dateFrom || !form.dateTo) {
      toast.error('Please select date range');
      return;
    }

    if (!form.name) {
      toast.error('Please enter a batch name');
      return;
    }

    setGenerating(true);
    try {
      const promises = form.selectedEmployees.map(employeeId =>
        createPayslip({
          employee_id: employeeId,
          struct_id: form.salaryStructureId!,
          date_from: form.dateFrom,
          date_to: form.dateTo,
          name: `${form.name} - ${employees.find(emp => emp.id === employeeId)?.name}`
        })
      );

      await Promise.all(promises);
      toast.success(`Successfully generated ${form.selectedEmployees.length} payslips!`);
      
      // Reset form
      setForm({
        selectedEmployees: [],
        salaryStructureId: null,
        dateFrom: '',
        dateTo: '',
        name: ''
      });
    } catch (error: any) {
      console.error('Error generating payslips:', error);
      toast.error('Failed to generate payslips');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="flex flex-col items-center gap-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="text-gray-600">Loading batch payslip data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="batch-payslip">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Batch Payslip Generation</h1>
        <p className="text-gray-600">Generate payslips for multiple employees at once</p>
      </div>

      {/* Breadcrumb */}
      <div className="mb-6">
        <Breadcrumb items={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Payroll', path: '/dashboard?section=payroll' },
          { label: 'Batch Payslip' }
        ]} />
      </div>

      <form onSubmit={handleGeneratePayslips} className="space-y-6">
        {/* Configuration Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Configuration</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Batch Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter batch name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Salary Structure *
              </label>
              <select
                value={form.salaryStructureId || ''}
                onChange={(e) => handleInputChange('salaryStructureId', e.target.value ? parseInt(e.target.value) : null)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select salary structure</option>
                {salaryStructures.map(structure => (
                  <option key={structure.id} value={structure.id}>
                    {structure.name} ({structure.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date From *
              </label>
              <input
                type="date"
                value={form.dateFrom}
                onChange={(e) => handleInputChange('dateFrom', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date To *
              </label>
              <input
                type="date"
                value={form.dateTo}
                onChange={(e) => handleInputChange('dateTo', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>
        </div>

        {/* Employee Selection Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Employee Selection</h2>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                {form.selectedEmployees.length} of {employees.length} employees selected
              </span>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.selectedEmployees.length === employees.length && employees.length > 0}
                  onChange={(e) => handleSelectAllEmployees(e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                Select All
              </label>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={form.selectedEmployees.length === employees.length && employees.length > 0}
                      onChange={(e) => handleSelectAllEmployees(e.target.checked)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                     ID
                   </th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                     Name
                   </th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                     Job Position
                   </th>
                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                     Email
                   </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {employees.map((employee) => (
                  <tr key={employee.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={form.selectedEmployees.includes(employee.id)}
                        onChange={(e) => handleEmployeeSelection(employee.id, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                                         <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                       {employee.id}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                       {employee.name}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       {employee.job_id ? employee.job_id[1] : '-'}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       {employee.work_email || '-'}
                     </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Section */}
        {form.selectedEmployees.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <h3 className="text-lg font-semibold text-blue-800">Batch Summary</h3>
            </div>
            <div className="text-sm text-blue-700">
              <p>• {form.selectedEmployees.length} employee(s) selected</p>
              <p>• Payslips will be generated for the period: {form.dateFrom} to {form.dateTo}</p>
              {form.salaryStructureId && (
                <p>• Using salary structure: {salaryStructures.find(s => s.id === form.salaryStructureId)?.name}</p>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => {
              setForm({
                selectedEmployees: [],
                salaryStructureId: null,
                dateFrom: '',
                dateTo: '',
                name: ''
              });
            }}
            className="px-6 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={generating || form.selectedEmployees.length === 0}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Generate Payslips ({form.selectedEmployees.length})
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BatchPayslip; 