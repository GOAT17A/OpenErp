import React, { useState, useEffect, useRef } from 'react';
import { createSalaryRule, updateSalaryRule, fetchSalaryRule } from '../../../services/salaryRuleApiService';
import axiosInstance from '../../../services/axiosInstance';
import CommonSelect from '../CommnSelect/CommonSelect';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './SalaryRuleForm.scss';

const SalaryRuleForm = ({ isOpen, onClose, salaryRuleId = null, onSalaryRuleCreated, onSalaryRuleUpdated }) => {
  const [form, setForm] = useState({
    name: '',
    code: '',
    category_id: '',
    register_id: '',
    sequence: '',
    condition_select: 'none',
    condition_python: '',
    condition_range: '',
    amount_select: 'fix',
    amount_fix: '',
    amount_percentage: '',
    amount_python_compute: '',
    quantity: 1,
    appears_on_payslip: true,
    active: true,
    note: '',
    // Only include fields that definitely exist in Odoo
    parent_rule_id: '',
    company_id: '',
  });

  const [activeTab, setActiveTab] = useState('basicInformation');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [dropdownOptions, setDropdownOptions] = useState({
    categories: [],
    registers: [],
    salaryRules: [],
    salaryRuleCategories: [],
    companies: [],
  });

  const tabs = [
    { id: 'basicInformation', label: 'Basic Information' },
    { id: 'computation', label: 'Computation' },
    { id: 'conditions', label: 'Conditions' },
    // { id: 'advanced', label: 'Advanced Settings' },
  ];

  useEffect(() => {
    if (isOpen) {
      fetchDropdownOptions();
      if (salaryRuleId) {
        fetchSalaryRuleData();
      } else {
        // Reset form to initial state when opening for new salary rule
        setForm({
          name: '',
          code: '',
          category_id: '',
          register_id: '',
          sequence: '',
          condition_select: 'none',
          condition_python: '',
          condition_range: '',
          amount_select: 'fix',
          amount_fix: '',
          amount_percentage: '',
          amount_python_compute: '',
          quantity: 1,
          appears_on_payslip: true,
          active: true,
          note: '',
          parent_rule_id: '',
          company_id: '',
        });
        setActiveTab('basicInformation');
      }
    }
  }, [isOpen, salaryRuleId]);

  const fetchDropdownOptions = async () => {
    try {
      // Fetch salary rule categories
      const categoriesResponse = await axiosInstance.post('/web/dataset/call_kw/hr.salary.rule.category', {
        jsonrpc: '2.0', method: 'call', params: { model: 'hr.salary.rule.category', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
      });
      setDropdownOptions(prev => ({ ...prev, categories: categoriesResponse.data.result || [] }));

      // Fetch contribution registers
      const registersResponse = await axiosInstance.post('/web/dataset/call_kw/hr.contribution.register', {
        jsonrpc: '2.0', method: 'call', params: { model: 'hr.contribution.register', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
      });
      setDropdownOptions(prev => ({ ...prev, registers: registersResponse.data.result || [] }));

      // Fetch salary rules for percentage base
      const salaryRulesResponse = await axiosInstance.post('/web/dataset/call_kw/hr.salary.rule', {
        jsonrpc: '2.0', method: 'call', params: { model: 'hr.salary.rule', method: 'search_read', args: [], kwargs: { fields: ['id', 'name', 'code'] } }
      });
      setDropdownOptions(prev => ({ ...prev, salaryRules: salaryRulesResponse.data.result || [] }));

      // Fetch companies
      const companiesResponse = await axiosInstance.post('/web/dataset/call_kw/res.company', {
        jsonrpc: '2.0', method: 'call', params: { model: 'res.company', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
      });
      setDropdownOptions(prev => ({ ...prev, companies: companiesResponse.data.result || [] }));

    } catch (error) {
      console.error('Error fetching dropdown options:', error);
    }
  };

  const fetchSalaryRuleData = async () => {
    if (!salaryRuleId) return;

    try {
      setLoading(true);
      const salaryRuleData = await fetchSalaryRule(parseInt(salaryRuleId));
      setForm(salaryRuleData);
    } catch (error) {
      toast.error('Failed to fetch salary rule data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const errors = {};
    
    if (!form.name) {
      errors.name = 'Name is required';
    }
    
    if (!form.code) {
      errors.code = 'Code is required';
    }
    
    if (!form.category_id) {
      errors.category_id = 'Category is required';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Clear previous validation errors
    setValidationErrors({});

    // Validate required fields
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setUploading(true);

    try {
      const dataToSubmit = {
        name: form.name,
        code: form.code,
        category_id: Array.isArray(form.category_id) ? form.category_id[0] : (form.category_id || false),
        register_id: Array.isArray(form.register_id) ? form.register_id[0] : (form.register_id || false),
        sequence: form.sequence === '' ? 0 : form.sequence,
        condition_select: form.condition_select || 'none',
        condition_python: form.condition_python || '',
        condition_range: form.condition_range || '',
        amount_select: form.amount_select || 'fix',
        amount_fix: form.amount_fix === '' ? 0 : form.amount_fix,
        amount_percentage: form.amount_percentage === '' ? 0 : form.amount_percentage,
        amount_python_compute: form.amount_python_compute || '',
        quantity: form.quantity === '' ? 1 : form.quantity,
        appears_on_payslip: form.appears_on_payslip !== false,
        active: form.active !== false,
        note: form.note || '',
        // Only include fields that definitely exist in Odoo
        parent_rule_id: Array.isArray(form.parent_rule_id) ? form.parent_rule_id[0] : (form.parent_rule_id || false),
        company_id: Array.isArray(form.company_id) ? form.company_id[0] : (form.company_id || false),
      };

      if (salaryRuleId) {
        await updateSalaryRule(parseInt(salaryRuleId), dataToSubmit);
        onSalaryRuleUpdated?.();
      } else {
        await createSalaryRule(dataToSubmit);
        onSalaryRuleCreated?.();
      }

      toast.success(salaryRuleId ? 'Salary rule updated successfully!' : 'Salary rule created successfully!');
      
      // Reset form after successful save
      setForm({
        name: '',
        code: '',
        category_id: '',
        register_id: '',
        sequence: '',
        condition_select: 'none',
        condition_python: '',
        condition_range: '',
        amount_select: 'fix',
        amount_fix: '',
        amount_percentage: '',
        amount_python_compute: '',
        quantity: 1,
        appears_on_payslip: true,
        active: true,
        note: '',
        parent_rule_id: '',
        company_id: '',
      });
      setActiveTab('basicInformation');
      
      onClose();
    } catch (error: any) {
      console.error('Error saving salary rule:', error);
      const errorMessage = error?.data?.message || error?.message || 'Failed to save salary rule';
      toast.error(errorMessage);
      // Don't close the form on error - let user fix the issues
      // Add a small delay to ensure toast is visible
      setTimeout(() => {
        // Form stays open - no onClose() call here
      }, 100);
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {salaryRuleId ? 'Edit Salary Rule' : 'New Salary Rule'}
            </h2>
            {uploading && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Uploading...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => {
                // Reset form when closing
                setForm({
                  name: '',
                  code: '',
                  category_id: '',
                  register_id: '',
                  sequence: '',
                  condition_select: 'none',
                  condition_python: '',
                  condition_range: '',
                  amount_select: 'fix',
                  amount_fix: '',
                  amount_percentage: '',
                  amount_python_compute: '',
                  quantity: 1,
                  appears_on_payslip: true,
                  active: true,
                  note: '',
                  parent_rule_id: '',
                  company_id: '',
                });
                setActiveTab('basicInformation');
                onClose();
              }}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-200">
          <Breadcrumb items={[
            { label: 'Salary Rules', to: '/salary-rules' },
            { label: salaryRuleId ? 'Edit' : 'New' }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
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

          {/* Tab Content */}
          <div className="p-4 sm:p-6">
            {activeTab === 'basicInformation' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Basic Information</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Basic Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                     <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name *</label>
                     <input
                       type="text"
                       value={form.name || ''}
                       onChange={(e) => handleInputChange('name', e.target.value)}
                       className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                         validationErrors.name ? 'border-red-500' : 'border-gray-300'
                       }`}
                       placeholder="Enter rule name"
                       required
                     />
                     {validationErrors.name && (
                       <p className="text-red-500 text-xs mt-1">{validationErrors.name}</p>
                     )}
                   </div>
                                     <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
                     <input
                       type="text"
                       value={form.code || ''}
                       onChange={(e) => handleInputChange('code', e.target.value)}
                       className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                         validationErrors.code ? 'border-red-500' : 'border-gray-300'
                       }`}
                       placeholder="Enter code"
                       required
                     />
                     {validationErrors.code && (
                       <p className="text-red-500 text-xs mt-1">{validationErrors.code}</p>
                     )}
                   </div>
                                                          <div>
                       <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                       <CommonSelect
                         fieldKey="category_id"
                         label="Category"
                         value={form.category_id}
                         options={dropdownOptions.categories}
                         onChange={handleInputChange}
                       />
                       {validationErrors.category_id && (
                         <p className="text-red-500 text-xs mt-1">{validationErrors.category_id}</p>
                       )}
                     </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Contribution Register</label>
                    <CommonSelect
                      fieldKey="register_id"
                      label="Contribution Register"
                      value={form.register_id}
                      options={dropdownOptions.registers}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sequence</label>
                    <input
                      type="number"
                      value={form.sequence === '' ? '' : form.sequence}
                      onChange={(e) => handleInputChange('sequence', e.target.value === '' ? '' : parseInt(e.target.value))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0"
                    />
                  </div>
                </div>

                {/* Payslip Settings */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    Payslip Settings
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="appears_on_payslip"
                        checked={form.appears_on_payslip}
                        onChange={(e) => handleInputChange('appears_on_payslip', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="appears_on_payslip" className="text-sm font-medium text-gray-700">
                        Appears on Payslip
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="active"
                        checked={form.active}
                        onChange={(e) => handleInputChange('active', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="active" className="text-sm font-medium text-gray-700">
                        Active
                      </label>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    value={form.note || ''}
                    onChange={(e) => handleInputChange('note', e.target.value)}
                    rows={3}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter notes..."
                  />
                </div>
              </div>
            )}

            {activeTab === 'computation' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Computation</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>

                {/* Amount Type Selection */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    Amount Type
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Amount Type</label>
                      <select
                        value={form.amount_select || 'fix'}
                        onChange={(e) => handleInputChange('amount_select', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="code">Python Code</option>
                        <option value="fix">Fixed Amount</option>
                        <option value="percentage">Percentage</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Amount Configuration */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                    Amount Configuration
                  </h4>
                  
                  {form.amount_select === 'fix' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Fixed Amount</label>
                        <input
                          type="number"
                          step="0.01"
                          value={form.amount_fix === '' ? '' : form.amount_fix}
                          onChange={(e) => handleInputChange('amount_fix', e.target.value === '' ? '' : parseFloat(e.target.value))}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="0.00"
                        />
                      </div>
                    </div>
                  )}

                  {form.amount_select === 'percentage' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Percentage</label>
                        <input
                          type="number"
                          step="0.01"
                          value={form.amount_percentage === '' ? '' : form.amount_percentage}
                          onChange={(e) => handleInputChange('amount_percentage', e.target.value === '' ? '' : parseFloat(e.target.value))}
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Percentage Base</label>
                        <CommonSelect
                          fieldKey="amount_percentage_base_id"
                          label="Percentage Base"
                          value={form.amount_percentage_base_id}
                          options={dropdownOptions.salaryRules}
                          onChange={handleInputChange}
                        />
                      </div>
                    </div>
                  )}

                  {form.amount_select === 'code' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Python Code</label>
                      <textarea
                        value={form.amount_python_compute || ''}
                        onChange={(e) => handleInputChange('amount_python_compute', e.target.value)}
                        rows={8}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                        placeholder="result = 0.0
# Available variables:
# - payslip: payslip object
# - employee: employee object
# - contract: contract object
# - rules: all rules
# - categories: all categories
# - worked_days: worked days
# - inputs: inputs"
                      />
                    </div>
                  )}
                </div>

                {/* Quantity */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.quantity === '' ? '' : form.quantity}
                      onChange={(e) => handleInputChange('quantity', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="1.0"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'conditions' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Conditions</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Condition Type Selection */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z" clipRule="evenodd" />
                    </svg>
                    Condition Type
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Condition Type</label>
                      <select
                        value={form.condition_select || 'none'}
                        onChange={(e) => handleInputChange('condition_select', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="none">No Condition</option>
                        <option value="python">Python Code</option>
                        <option value="range">Range</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Condition Configuration */}
                {form.condition_select === 'python' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Python Condition Code</label>
                    <textarea
                      value={form.condition_python || ''}
                      onChange={(e) => handleInputChange('condition_python', e.target.value)}
                      rows={6}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                      placeholder="result = True
# Available variables:
# - payslip: payslip object
# - employee: employee object
# - contract: contract object
# - rules: all rules
# - categories: all categories
# - worked_days: worked days
# - inputs: inputs"
                    />
                  </div>
                )}

                {form.condition_select === 'range' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Range Condition</label>
                    <textarea
                      value={form.condition_range || ''}
                      onChange={(e) => handleInputChange('condition_range', e.target.value)}
                      rows={4}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter range condition..."
                    />
                  </div>
                )}
              </div>
            )}

            {/* {activeTab === 'advanced' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Advanced Settings</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                </div>

                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                    </svg>
                    Advanced Configuration
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Percentage Base Field</label>
                      <input
                        type="text"
                        value={form.amount_percentage_base_field || ''}
                        onChange={(e) => handleInputChange('amount_percentage_base_field', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter field name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Percentage Base Rule</label>
                      <CommonSelect
                        fieldKey="amount_percentage_base_rule_id"
                        label="Percentage Base Rule"
                        value={form.amount_percentage_base_rule_id}
                        options={dropdownOptions.salaryRules}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rule Type</label>
                      <input
                        type="text"
                        value={form.amount_percentage_base_rule_type || ''}
                        onChange={(e) => handleInputChange('amount_percentage_base_rule_type', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter rule type"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rule Field</label>
                      <input
                        type="text"
                        value={form.amount_percentage_base_rule_field || ''}
                        onChange={(e) => handleInputChange('amount_percentage_base_rule_field', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter rule field"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )} */}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => {
                // Reset form when canceling
                setForm({
                  name: '',  
                  code: '',
                  category_id: '',  
                  register_id: '',
                  sequence: '',
                  condition_select: 'none',
                  condition_python: '',
                  condition_range: '',
                  amount_select: 'fix',
                  amount_fix: '',
                  amount_percentage: '',
                  amount_python_compute: '',
                  quantity: 1,
                  appears_on_payslip: true,
                  active: true,
                  note: '',
                  parent_rule_id: '',
                  company_id: '',
                });
                setActiveTab('basicInformation');
                onClose();
              }}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Saving...' : (salaryRuleId ? 'Update Salary Rule' : 'Create Salary Rule')}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
};

export default SalaryRuleForm; 