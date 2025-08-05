import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import CommonSelect from '../CommnSelect/CommonSelect';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import {
  createSalaryStructure,
  updateSalaryStructure,
  fetchSalaryRuleCategories,
  fetchSalaryStructureById
} from '../../../services/salaryStructureApiService';
import { fetchSalaryRules } from '../../../services/salaryRuleApiService';
import './SalaryStructureForm.scss';

interface SalaryStructureFormProps {
  isOpen: boolean;
  onClose: () => void;
  structureId?: number | null;
  onStructureCreated: () => void;
  onStructureUpdated: () => void;
}

interface SalaryStructureFormState {
  name: string;
  code: string;
  rule_ids: number[];
  [key: string]: any;
}

const SalaryStructureForm: React.FC<SalaryStructureFormProps> = ({ 
  isOpen, 
  onClose, 
  structureId, 
  onStructureCreated, 
  onStructureUpdated 
}) => {
  const [form, setForm] = useState<SalaryStructureFormState>({
    name: '',
    code: '',
    rule_ids: []
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [salaryRules, setSalaryRules] = useState<any[]>([]);
  const [ruleCategories, setRuleCategories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'basicInformation' | 'salaryRules'>('basicInformation');
  const [rulesLoading, setRulesLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});

  // Load existing structure data when editing
  useEffect(() => {
    const loadExistingData = async () => {
      if (!isOpen || !structureId) return;
      
      try {
        setLoading(true);
        const structureData = await fetchSalaryStructureById(structureId);
        
        // Handle rule_ids - they might come as [id, name] pairs or just ids
        const ruleIds = structureData.rule_ids || [];
        const mappedRuleIds = ruleIds.map((rule: any) => 
          Array.isArray(rule) ? rule[0] : rule
        );
        

        
        setForm({
          name: structureData.name || '',
          code: structureData.code || '',
          rule_ids: mappedRuleIds
        });
        
        // Open directly to Salary Rules tab when editing
        setActiveTab('salaryRules');
      } catch (error: any) {
        console.error('Error loading structure data:', error);
        toast.error('Failed to load structure data');
      } finally {
        setLoading(false);
      }
    };

    loadExistingData();
  }, [isOpen, structureId]);

  useEffect(() => {
    const loadData = async () => {
      if (!isOpen) return;
      
      // Clear validation errors when form opens
      setValidationErrors({});
      
      try {
        setLoading(true);
        setRulesLoading(true);
        console.log('Starting to fetch salary rules and categories...');
        const [rulesData, categoriesData] = await Promise.all([
          fetchSalaryRules(),
          fetchSalaryRuleCategories()
        ]);
        
        console.log('Fetched rules data:', rulesData);
        console.log('Fetched categories data:', categoriesData);
        
        setSalaryRules(rulesData || []);
        setRuleCategories(categoriesData || []);
        
        // Reset form when opening for new structure (not editing)
        if (!structureId) {
          setForm({
            name: '',
            code: '',
            rule_ids: []
          });
          setActiveTab('basicInformation');
        }
      } catch (error: any) {
        console.error('Error loading data:', error);
        toast.error('Failed to load form data');
        // Set empty arrays to prevent rendering errors
        setSalaryRules([]);
        setRuleCategories([]);
      } finally {
        setLoading(false);
        setRulesLoading(false);
      }
    };

    loadData();
  }, [isOpen, structureId]);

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

  const validateBasicInformation = () => {
    const errors: {[key: string]: string} = {};

    // Name validation
    if (!form.name || form.name.trim() === '') {
      errors.name = 'Name is required';
    }

    // Code validation
    if (!form.code || form.code.trim() === '') {
      errors.code = 'Code is required';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRuleSelection = (ruleId: number, selected: boolean) => {
    setForm(prev => {
      const newRuleIds = selected 
        ? [...prev.rule_ids, ruleId]
        : prev.rule_ids.filter(id => id !== ruleId);
      

      
      return {
        ...prev,
        rule_ids: newRuleIds
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate Basic Information tab
    if (!validateBasicInformation()) {
      setActiveTab('basicInformation');
      toast.error('Please fix the validation errors in Basic Information tab.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        code: form.code,
        rule_ids: form.rule_ids
      };

      if (structureId) {
        await updateSalaryStructure(structureId, payload);
        toast.success('Salary Structure updated successfully!');
        onStructureUpdated();
      } else {
        await createSalaryStructure(payload);
        toast.success('Salary Structure created successfully!');
        onStructureCreated();
      }
      
      onClose();
    } catch (error: any) {
      let errorMessage = 'Failed to save salary structure';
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

  if (!isOpen) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="p-8">
          <div className="flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
            <p className="text-gray-600">Loading form data...</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'basicInformation', label: 'Basic Information' },
    { id: 'salaryRules', label: 'Salary Rules' },
  ];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId as any);
    // Clear validation errors when switching tabs
    setValidationErrors({});
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {structureId ? 'Edit Salary Structure' : 'New Salary Structure'}
            </h2>
            {saving && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Saving...</span>
              </div>
            )}
          </div>
          <button
            onClick={() => {
              setValidationErrors({});
              onClose();
            }}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-200">
          <Breadcrumb items={[
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'Salary Structures', path: '/dashboard?section=salary-structures' },
            { label: structureId ? 'Edit Structure' : 'New Structure' }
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
                  onClick={() => handleTabChange(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${
                    activeTab === tab.id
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter structure name"
                      required
                    />
                    {validationErrors.name && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
                    <input
                      type="text"
                      value={form.code}
                      onChange={(e) => handleInputChange('code', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.code ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter structure code"
                      required
                    />
                    {validationErrors.code && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.code}</p>
                    )}
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm text-blue-800">
                      Select salary rules in the "Salary Rules" tab to complete the structure configuration.
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'salaryRules' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-800">Salary Rules</h3>
                    <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 6H8v4H4v2h4v4h2v-4h4v-2h-4V6zm9-1.5v14a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 010 18.5v-14A1.5 1.5 0 011.5 3h15A1.5 1.5 0 0120 4.5z" />
                    </svg>
                  </div>
                  <span className="text-sm text-gray-600">
                    {form.rule_ids.length} rule(s) selected
                  </span>
                </div>

                {rulesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="flex flex-col items-center gap-2">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                      <p className="text-gray-600">Loading salary rules...</p>
                    </div>
                  </div>
                ) : (
                  <>
                    {salaryRules && salaryRules.length > 0 ? (
                      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <input
                                  type="checkbox"
                                  checked={form.rule_ids.length === salaryRules.length && salaryRules.length > 0}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setForm(prev => ({ ...prev, rule_ids: salaryRules.map(rule => rule.id) }));
                                    } else {
                                      setForm(prev => ({ ...prev, rule_ids: [] }));
                                    }
                                  }}
                                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Register</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {salaryRules.map((rule) => (
                              <tr key={rule.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <input
                                    type="checkbox"
                                    checked={form.rule_ids.includes(rule.id)}
                                    onChange={(e) => handleRuleSelection(rule.id, e.target.checked)}
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                  />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{rule.code}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{rule.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {rule.category_id ? rule.category_id[1] : '-'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {rule.register_id ? rule.register_id[1] : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm text-yellow-800">
                            {salaryRules === undefined ? 'Loading salary rules...' : 'No salary rules found. Please create salary rules first.'}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={() => {
                setValidationErrors({});
                onClose();
              }}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : (structureId ? 'Update Structure' : 'Create Structure')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SalaryStructureForm; 