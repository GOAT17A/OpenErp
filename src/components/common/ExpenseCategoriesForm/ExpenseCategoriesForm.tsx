import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import Breadcrumb from '../Breadcrumb/Breadcrumb';
import {
  createexpenseCategory,
  fetchCategory,
  
  updateExpenseCategory,
  fetchCompanies,
  fetchTax
} from '../../../services/expenseCategoriesApiService';
import CommonSelect from '../../common/CommnSelect/CommonSelect';
import CommonSelectTax from '../CommnSelect/CommonSelectTax';
//import { data } from 'react-router-dom';


interface ExpenseCategoryProps {
  isOpen: boolean;
  onClose: () => void;
  expenseId?: number | null;
  onExpenseCreated: () => void;
  onExpenseUpdated: () => void;
}

interface ExpenseCategoryState {
  id : number | string ;
  name: string;
  standard_price:number | string;
  default_code:string;
  categ_id:string;
  company_id:string;
  description: string;
  supplier_taxes_id:number [];
  [key: string]: any;
  can_be_expensed: boolean;
}

const ExpenseCategoriesForm: React.FC<ExpenseCategoryProps> = ({ 
  isOpen, 
  onClose, 
  expenseId, 
  onExpenseCreated, 
  onExpenseUpdated 
}) => {
  const [form, setForm] = useState<ExpenseCategoryState>({
    id:'',
    name: '',
    standard_price: '',
    default_code: '',
    categ_id: '',
    company_id: '',
    description: '',
    supplier_taxes_id: [],
    can_be_expensed : true
  });

  const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [dropdownOptions, setDropdownOptions] = useState<any>({
      companies: [],supplier_taxes_id:[],categ_id:[],
    });
    const [categories, setCategories] = useState<ExpenseCategory[]>([]);

const loadCategories = async () => {
  const data = await fetchCategory();
  setCategories(data);
};

useEffect(() => {
  loadCategories();
}, []);


    const taxRef = useRef<HTMLDivElement>(null);
    const categRef = useRef<HTMLDivElement>(null);

    // Load existing expense data when editing
useEffect(() => {
  console.log("useEffect from ExpenseForm")
  const loadExistingData = async () => {
    if (!isOpen) return;

    try {
      setLoading(true);
      // const expenseData = await fetchExpenseFormId(expenseId);
      const [companies, supplier_taxes_id, rawCategories] = await Promise.all([
  fetchCompanies(),
  fetchTax(),
  fetchCategory(),
]);
console.log("this is expense cateogires form  --->>> ",rawCategories)

// normalize to { value, label }
// const categories = rawCategories.map((c: any) => ({
//   value: c.id,
//   label: c.complete_name,

// }));

// const categories = rawCategories.map((c: any) => ({
//   value: c.id,
//   label: c.name,

// }));

console.log("thi is the categories from rawCategories --->>> ",rawCategories)


    setDropdownOptions({  companies ,supplier_taxes_id,categ_id: rawCategories,});

      

      // find company name
      {/*let companyValue: number | '' = '';
      if (expenseData.company_id) {
        const found = companies.find((c: any) => c.id === expenseData.company_id);
        companyValue = found ? found.id : expenseData.company_id;
      }*/}

      setForm({
        id: expenseData.id || '',
        name: expenseData.name || '',
        standard_price: expenseData.standard_price || '',
        default_code: expenseData.default_code || '',
        categ_id: expenseData.categ_id
          ? expenseData.categ_id[0] // Odoo usually gives [id, "name"]
          : null,
        company_id: expenseData.company_id || null,
        description: expenseData.description || '',
        supplier_taxes_id: expenseData?.supplier_taxes_id || null,
        can_be_expensed : true
      });
    } catch (error: any) {
      console.error('Error loading expense data:', error);
      toast.error(
        'Failed to load expense data: ' + (error.message || 'Unknown error')
      );
    } finally {
      setLoading(false);
    }
  };

  loadExistingData();
}, [isOpen, expenseId]);

  
 

  // Reset form when opening for new category
  useEffect(() => {
    console.log('Form state - isOpen:', isOpen, 'categoryId:', expenseId);
    if (isOpen && !expenseId) {
      console.log('Resetting form for new category');
      setForm({
        id: '',
    name: '',
    standard_price: '',
    default_code: '',
    categ_id: '',
    company_id: '',
    description:'',
    supplier_taxes_id:[],
    can_be_expensed : true
      });
    }
  }, [isOpen, expenseId]);

  const handleInputChange = (key: string, value: any) => {
    console.log("hey into the category dropdown option selection --- >>> ",value)
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.categ_id) {
      toast.error('Name and Category are required.');
      return;
    }
    

    setSaving(true);
    try {
      const data = {
        name: form.name,
        standard_price: form.standard_price,
        default_code: form.default_code,
        categ_id: form.categ_id,
        company_id: form.company_id,
        description: form.description,
        can_be_expensed: true,
        supplier_taxes_id:
        
    form.supplier_taxes_id && Array.isArray(form.supplier_taxes_id) && form.supplier_taxes_id.length > 0
      ? [[6, 0, form.supplier_taxes_id]] // ✅ correct many2many format
      : [],

       
      };

      console.log('Submitting form with data:', data, 'expenseId:', expenseId);

      if (expenseId) {
        console.log('Updating expense with ID:', expenseId);
        await updateExpenseCategory(expenseId, data);
        toast.success('Expense Category Form updated successfully!');
         onExpenseUpdated(); 
      } else {
        console.log('Creating new expense');
        await createexpenseCategory(data);
        toast.success('New Expense Category has been added successfully!');
        onExpenseCreated();
      }
      
      onClose();
    } catch (error: any) {
      console.error('Error saving category:', error);
      let errorMessage = 'Failed to save Expense Category';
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
              {expenseId ? 'Edit category' : 'New Product Category'}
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
            { label: 'Product Categories', path: '/dashboard?section=product-categories' },
            { label: expenseId ? 'Edit category' : 'New category' }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="p-4 sm:p-6">
            <div className="space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Add New Product Category</h3>
                <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Add new Product Category"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cost *</label>
                  <input
                    type="number"
                    value={form.standard_price}
                    onChange={(e) => handleInputChange('standard_price', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter total cost"
                    required
                  />
                </div>
                 <div className="col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
               Purchase Tax *
              </label>
              <div ref={taxRef}>
                <CommonSelectTax
                  fieldKey="supplier_taxes_id"
                  label="Purchase Tax"
                  value={form.supplier_taxes_id}
                  options={dropdownOptions.supplier_taxes_id}
                  onChange={handleInputChange}
                />
              </div>
            </div>
                </div>

                <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <div ref={categRef}>
                <CommonSelect
                  fieldKey="categ_id"
                  label="Category"
                  value={form.categ_id}
                  options={dropdownOptions.categ_id}
                  onChange={handleInputChange}
                />
                </div>
              </div>

                <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
               <CommonSelect
                fieldKey="company_id"
                label="Company"
                value={form.company_id}               
                options={dropdownOptions.companies}    
                onChange={handleInputChange}
              />
              </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Guideline</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="eg: lunch only week days"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1"> Reference</label>
                  <input
                    type="text"
                    value={form.default_code}
                    onChange={(e) => handleInputChange('default_code', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    
                  />
                </div>

                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-blue-800">
                    This will add the new product in the product category list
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
              onClick={handleSubmit}
              className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {
              saving ? 'Saving...' : (expenseId ? 'Update Category' : ' + Add Category')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseCategoriesForm; 