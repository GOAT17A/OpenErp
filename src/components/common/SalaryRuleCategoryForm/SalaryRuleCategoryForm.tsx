import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import {
  createSalaryRuleCategory,
  updateSalaryRuleCategory,
  fetchSalaryRuleCategoryById
} from '../../../services/salaryRuleCategoryApiService';
import './SalaryRuleCategoryForm.scss';

interface SalaryRuleCategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  categoryId?: number | null;
  onCategoryCreated: () => void;
  onCategoryUpdated: () => void;
}

interface SalaryRuleCategoryFormState {
  name: string;
  code: string;
  display_name: string;
  [key: string]: any;
}

const SalaryRuleCategoryForm: React.FC<SalaryRuleCategoryFormProps> = ({ 
  isOpen, 
  onClose, 
  categoryId, 
  onCategoryCreated, 
  onCategoryUpdated 
}) => {
  const [form, setForm] = useState<SalaryRuleCategoryFormState>({
    name: '',
    code: '',
    display_name: ''
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load existing category data when editing
  useEffect(() => {
    const loadExistingData = async () => {
      if (!isOpen || !categoryId) return;
      
      try {
        setLoading(true);
        console.log('Loading category data for ID:', categoryId);
        const categoryData = await fetchSalaryRuleCategoryById(categoryId);
        console.log('Loaded category data:', categoryData);
        
        setForm({
          name: categoryData.name || '',
          code: categoryData.code || '',
          display_name: categoryData.display_name || ''
        });
      } catch (error: any) {
        console.error('Error loading category data:', error);
        toast.error('Failed to load category data: ' + (error.message || 'Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    loadExistingData();
  }, [isOpen, categoryId]);

  // Reset form when opening for new category
  useEffect(() => {
    console.log('Form state - isOpen:', isOpen, 'categoryId:', categoryId);
    if (isOpen && !categoryId) {
      console.log('Resetting form for new category');
      setForm({
        name: '',
        code: '',
        display_name: ''
      });
    }
  }, [isOpen, categoryId]);

  const handleInputChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.code) {
      toast.error('Name and Code are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        code: form.code,
        display_name: form.display_name || form.name // Use name as display_name if not provided
      };

      console.log('Submitting form with payload:', payload, 'categoryId:', categoryId);

      if (categoryId) {
        console.log('Updating category with ID:', categoryId);
        await updateSalaryRuleCategory(categoryId, payload);
        toast.success('Salary Rule Category updated successfully!');
        onCategoryUpdated();
      } else {
        console.log('Creating new category');
        await createSalaryRuleCategory(payload);
        toast.success('Salary Rule Category created successfully!');
        onCategoryCreated();
      }
      
      onClose();
    } catch (error: any) {
      console.error('Error saving category:', error);
      let errorMessage = 'Failed to save salary rule category';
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

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {categoryId ? 'Edit Salary Rule Category' : 'New Salary Rule Category'}
            </h2>
            {saving && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Saving...</span>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl font-bold"
          >
            ×
          </button>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-200">
          <Breadcrumb items={[
            { label: 'Dashboard', path: '/dashboard' },
            { label: 'Salary Rule Categories', path: '/dashboard?section=salary-rule-categories' },
            { label: categoryId ? 'Edit Category' : 'New Category' }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="p-4 sm:p-6">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Category Information</h3>
                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter category name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code *</label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => handleInputChange('code', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter category code"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    value={form.display_name}
                    onChange={(e) => handleInputChange('display_name', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter display name (optional)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    If not provided, the Name will be used as the display name.
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-blue-800">
                    Salary rule categories help organize and group salary rules for better management and reporting.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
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
              {saving ? 'Saving...' : (categoryId ? 'Update Category' : 'Create Category')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SalaryRuleCategoryForm; 