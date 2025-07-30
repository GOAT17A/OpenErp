import React, { useState, useEffect } from 'react';
import axiosInstance from '../../../../Service/api/axios';
import CommonSelect from '../../CommonSelect';

const ContractForm = ({ isOpen, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    name: '',
    employee_id: '',
    date_start: '',
    date_end: '',
    department_id: '',
    job_id: '',
    contract_type_id: '',
    schedule_pay: '',
    wage: '',
    struct_id: '',
    resource_calendar_id: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Dropdown options
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [contractTypes, setContractTypes] = useState([]);
  const [schedulePayOptions, setSchedulePayOptions] = useState([]);
  const [salaryStructures, setSalaryStructures] = useState([]);
  const [resourceCalendars, setResourceCalendars] = useState([]);

  // Fetch all dropdown data
  useEffect(() => {
    if (isOpen) {
      fetchDropdownData();
    }
  }, [isOpen]);

  const fetchDropdownData = async () => {
    try {
      // Fetch employees
      const employeesResponse = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.employee',
          method: 'search_read',
          args: [],
          kwargs: { fields: ['id', 'name'] },
        },
      });
      if (employeesResponse.data.result) {
        setEmployees(employeesResponse.data.result);
      }

      // Fetch departments
      const departmentsResponse = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.department',
          method: 'search_read',
          args: [],
          kwargs: { fields: ['id', 'name'] },
        },
      });
      if (departmentsResponse.data.result) {
        setDepartments(departmentsResponse.data.result);
      }

      // Fetch jobs
      const jobsResponse = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.job',
          method: 'search_read',
          args: [],
          kwargs: { fields: ['id', 'name'] },
        },
      });
      if (jobsResponse.data.result) {
        setJobs(jobsResponse.data.result);
      }

      // Fetch contract types
      const contractTypesResponse = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract.type',
          method: 'search_read',
          args: [],
          kwargs: { fields: ['id', 'name'] },
        },
      });
      if (contractTypesResponse.data.result) {
        setContractTypes(contractTypesResponse.data.result);
      }

      // Fetch salary structures
      const salaryStructuresResponse = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.payroll.structure',
          method: 'search_read',
          args: [],
          kwargs: { fields: ['id', 'name'] },
        },
      });
      if (salaryStructuresResponse.data.result) {
        setSalaryStructures(salaryStructuresResponse.data.result);
      }

      // Fetch resource calendars
      const resourceCalendarsResponse = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'resource.calendar',
          method: 'search_read',
          args: [],
          kwargs: { fields: ['id', 'name'] },
        },
      });
      if (resourceCalendarsResponse.data.result) {
        setResourceCalendars(resourceCalendarsResponse.data.result);
      }

      // Set static options for schedule pay
      setSchedulePayOptions([
        { id: 'monthly', name: 'Monthly' },
        { id: 'weekly', name: 'Weekly' },
        { id: 'bi-weekly', name: 'Bi-Weekly' },
        { id: 'quarterly', name: 'Quarterly' },
        { id: 'yearly', name: 'Yearly' }
      ]);

    } catch (err) {
      console.error('Error fetching dropdown data:', err);
    }
  };

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Simple validation for required fields
      if (!form.name || form.name.trim() === '') {
        setError('Please enter a contract name.');
        setLoading(false);
        return;
      }
      
      if (!form.employee_id || form.employee_id === '') {
        setError('Please select an employee.');
        setLoading(false);
        return;
      }
      
      if (!form.date_start || form.date_start === '') {
        setError('Please select a start date.');
        setLoading(false);
        return;
      }
      
      if (!form.wage || form.wage === '') {
        setError('Please enter a wage amount.');
        setLoading(false);
        return;
      }
      
      if (!form.resource_calendar_id || form.resource_calendar_id === '') {
        setError('Please select a working schedule.');
        setLoading(false);
        return;
      }

      const response = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'create',
          args: [{
            name: form.name,
            employee_id: form.employee_id,
            date_start: form.date_start,
            date_end: form.date_end || false,
            department_id: form.department_id || false,
            job_id: form.job_id || false,
            contract_type_id: form.contract_type_id || false,
            schedule_pay: form.schedule_pay || false,
            wage: parseFloat(form.wage),
            struct_id: form.struct_id || false,
            resource_calendar_id: form.resource_calendar_id,
          }],
          kwargs: {},
        },
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      setSuccess('Contract created successfully!');
      setForm({
        name: '',
        employee_id: '',
        date_start: '',
        date_end: '',
        department_id: '',
        job_id: '',
        contract_type_id: '',
        schedule_pay: '',
        wage: '',
        struct_id: '',
        resource_calendar_id: ''
      });

      // Close form after a short delay
      setTimeout(() => {
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (err) {
      setError('Failed to create contract. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden mx-4 my-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Create New Contract</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-gray-100 transition-colors"
          >
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Contract Information Section */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Contract Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Contract Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contract Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                    placeholder="Enter contract name"
                    required
                  />
                </div>

                {/* Employee */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee <span className="text-red-500">*</span>
                  </label>
                  <CommonSelect
                    fieldKey="employee_id"
                    value={form.employee_id}
                    options={employees}
                    onChange={handleFormChange}
                    hideNoneOption={false}
                  />
                </div>

                {/* Contract Start Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contract Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.date_start}
                    onChange={(e) => handleFormChange('date_start', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                {/* Contract End Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contract End Date
                  </label>
                  <input
                    type="date"
                    value={form.date_end}
                    onChange={(e) => handleFormChange('date_end', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Job Details Section */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                </svg>
                Job Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Department */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <CommonSelect
                    fieldKey="department_id"
                    value={form.department_id}
                    options={departments}
                    onChange={handleFormChange}
                    hideNoneOption={true}
                  />
                </div>

                {/* Job Position */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Position
                  </label>
                  <CommonSelect
                    fieldKey="job_id"
                    value={form.job_id}
                    options={jobs}
                    onChange={handleFormChange}
                    hideNoneOption={true}
                  />
                </div>

                {/* Contract Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contract Type
                  </label>
                  <CommonSelect
                    fieldKey="contract_type_id"
                    value={form.contract_type_id}
                    options={contractTypes}
                    onChange={handleFormChange}
                    hideNoneOption={true}
                  />
                </div>

                {/* Working Schedule */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Working Schedule <span className="text-red-500">*</span>
                  </label>
                  <CommonSelect
                    fieldKey="resource_calendar_id"
                    value={form.resource_calendar_id}
                    options={resourceCalendars}
                    onChange={handleFormChange}
                    hideNoneOption={true}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Salary Information Section */}
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                <svg className="w-5 h-5 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                Salary Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Wage */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Wage <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.wage}
                    onChange={(e) => handleFormChange('wage', e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                    placeholder="Enter wage amount"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                {/* Schedule Pay */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Schedule Pay
                  </label>
                  <CommonSelect
                    fieldKey="schedule_pay"
                    value={form.schedule_pay}
                    options={schedulePayOptions}
                    onChange={handleFormChange}
                    hideNoneOption={true}
                  />
                </div>

                {/* Salary Structure */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Salary Structure
                  </label>
                  <CommonSelect
                    fieldKey="struct_id"
                    value={form.struct_id}
                    options={salaryStructures}
                    onChange={handleFormChange}
                    hideNoneOption={true}
                  />
                </div>
              </div>
            </div>

            {/* Error and Success Messages */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                {success}
              </div>
            )}

            {/* Form Actions */}
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Contract'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContractForm; 