import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import Breadcrumb from "../Breadcrumb/Breadcrumb";
import {
  createexpenseForm,
  fetchExpenseFormId,
  updateExpenseForm,
  fetchCompanies,
  fetchEmployee,
  fetchCateg,
  fetchTax,
  submitExpenseToReport,
} from "../../../services/expenseApiService";
import CommonSelect from "../CommnSelect/CommonSelect";
import CommonSelectTax from "../CommnSelect/CommonSelectTax";

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  expenseId?: number | null;
  status?: string;

  onExpenseCreated: () => void;
  onExpenseUpdated: () => void;
}

interface ExpenseFormState {
  id: number | string;
  name: string;
  product_id: string;
  total_amount_currency: number | string;
  tax_ids: number[];
  employee_id: string;
  date: string;
  company_id: number | string | "";
  [key: string]: any;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  isOpen,
  onClose,
  expenseId,
  onExpenseCreated,
  onExpenseUpdated,
  status,
}) => {
  const [form, setForm] = useState<ExpenseFormState>({
    id: "",
    name: "",
    product_id: "",
    total_amount_currency: "",
    tax_ids: [],
    employee_id: "",
    date: "",
    company_id: "",
  });

  // Add state to track expense status
  const [expenseState, setExpenseState] = useState<string>(status || "");


  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dropdownOptions, setDropdownOptions] = useState<any>({
    companies: [],
    employees: [],
    categories: [],
    tax: [],
  });

  const employeeRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const taxRef = useRef<HTMLDivElement>(null);

  // Load existing expense data when editing
  useEffect(() => {
    const loadExistingData = async () => {
      if (!isOpen) return;

      setLoading(true);
      try {
        // Fetch dropdowns first
        const [companies, employees, categories, tax] = await Promise.all([
          fetchCompanies(),
          fetchEmployee(),
          fetchCateg(),
          fetchTax(),
        ]);
        setDropdownOptions({ companies, employees, categories, tax });

        if (expenseId) {
          const expenseData = await fetchExpenseFormId(expenseId);
          if (expenseData) {
            setForm({
              id: expenseData.id || "",
              name: expenseData.name || "",
              product_id: expenseData.product_id?.[0] ?? "", // many2one id
              total_amount_currency: expenseData.total_amount_currency ?? "",
              tax_ids: expenseData.tax_ids ?? [], // many2many
              employee_id: expenseData.employee_id?.[0] ?? "",
              date: expenseData.date ?? "",
              company_id: expenseData.company_id?.[0] ?? "",
            });
            // console.log("this is the response from expenseData -->>> ",expenseData)
            // console.log("this is the status --->>> ", expenseData.state)
            setExpenseState(status);
          }
        } else {
          // Reset form for new expense
          setForm({
            id: "",
            name: "",
            product_id: "",
            total_amount_currency: "",
            tax_ids: [],
            employee_id: "",
            date: "",
            company_id: "",
          });
        }
      } catch (err) {
        console.error("Error loading expense data:", err);
        toast.error("Failed to load expense data");
      } finally {
        setLoading(false);
      }
    };

    loadExistingData();
    console.log("this is the status of status --->>> ", expenseState)
  }, [isOpen, expenseId]);

  const handleInputChange = (key: string, value: any) => {
    console.log("this is key", key);
    console.log("this is value", value);

    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCreateReport = async () => {
    if (!expenseId) {
      toast.error("Cannot submit: Expense ID missing.");
      return;
    }

    try {
      setSaving(true);
      console.log("Submitting expense to report:", expenseId);

      const result = await submitExpenseToReport(expenseId);
      console.log("API Response:", result);

      toast.success("Expense submitted to manager successfully!");

      // Notify parent table to reload this expense
      onExpenseUpdated();

      // Close form
      onClose();
    } catch (error: any) {
      console.error("Failed to submit expense:", error);
      const msg =
        error.response?.data?.error?.message ||
        error.message ||
        "Failed to submit expense";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitReport = async (expenseId: number) => {
    try {
      console.log("Submitting expense to report:", expenseId);
      await submitExpenseToReport(expenseId);
      toast.success("Expense submitted to manager successfully!");
      loadExpenses(); // reload table so state updates to 'reported'
    } catch (error: any) {
      console.error("Failed to submit expense:", error);
      toast.error("Failed to submit expense");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("this is form ", form);

    if (!form.name || !form.product_id) {
      toast.error("Name and Category are required.");
      return;
    }

    setSaving(true);
    try {
      // const payload = {
      //       name: form.name,
      //       product_id: form.product_id,
      //       total_amount_currency: form.total_amount_currency,
      //       tax_ids:
      //         form.tax_ids && Array.isArray(form.tax_ids) && form.tax_ids.length > 0
      //           ? [[6, 0, form.tax_ids]] // ✅ correct many2many format
      //           : [],
      //       employee_id: form.employee_id,
      //       date: form.date,
      //       company_id: form.company_id || false,
      //     };

      const payload = {
        name: form.name,
        product_id: form.product_id,
        total_amount_currency: form.total_amount_currency,
        tax_ids: form.tax_ids
          ? [
            [
              6,
              0,
              Array.isArray(form.tax_ids)
                ? form.tax_ids.map((t: any) => (Array.isArray(t) ? t[0] : t))
                : [form.tax_ids],
            ],
          ]
          : [],
        employee_id: form.employee_id,
        date: form.date,
        company_id: form.company_id || false,
      };

      console.log("Payload to submit:", payload);

      if (expenseId) {
        await updateExpenseForm(expenseId, payload);
        toast.success("Expense Form updated successfully!");
        onExpenseUpdated();
      } else {
        await createexpenseForm(payload);
        toast.success("New Expense has been created successfully!");
        onExpenseCreated();
      }

      onClose();
    } catch (error: any) {
      console.error("Error saving expense:", error);
      const errorMessage =
        error.response?.payload?.error?.payload?.message ||
        error.message ||
        "Failed to save Expense Form";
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

  // Disable all inputs if not draft
  // const isReadOnly = !["draft"].includes(String(expenseState).toLowerCase());

  return (
    <div className="fixed inset-0 z-[40] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {expenseId ? "Edit Expense" : "New Expense"}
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
          <Breadcrumb
            items={[
              { label: "Dashboard", path: "/dashboard" },
              { label: "New Expense", path: "/dashboard?section=new-expense" },
              { label: expenseId ? "Edit Expense" : "Expense Form" },
            ]}
          />
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto max-h-[calc(90vh-200px)]"
        >
          <div className="p-4 sm:p-6 space-y-6">
            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="E.g lunch with customer"
                required
                // disabled={isReadOnly}
              />
            </div>

            {/* Total */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total
              </label>
              <input
                type="number"
                value={form.total_amount_currency}
                onChange={(e) =>
                  handleInputChange("total_amount_currency", e.target.value)
                }
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter total expense"
                // disabled={isReadOnly}
              />
            </div>

            {/* Category */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category *
                </label>
                <div ref={categoryRef}>
                  <CommonSelect
                    fieldKey="product_id"
                    label="Category"
                    value={form.product_id}
                    options={dropdownOptions.categories}
                    onChange={handleInputChange}
                    // isDisabled={isReadOnly}
                  />
                </div>
              </div>

              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Included Tax *
                </label>
                <div ref={taxRef}>
                  <CommonSelectTax
                    fieldKey="tax_ids"
                    label="Included Tax"
                    value={form.tax_ids}
                    options={dropdownOptions.tax}
                    onChange={handleInputChange}
                    // isDisabled={isReadOnly}
                  />
                </div>
              </div>
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expense Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => handleInputChange("date", e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                // disabled={isReadOnly}
              />
            </div>

            {/* Employee Dropdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee *
                </label>
                <div ref={employeeRef}>
                  <CommonSelect
                    fieldKey="employee_id"
                    label="Employee"
                    value={form.employee_id}
                    options={dropdownOptions.employees}
                    onChange={handleInputChange}
                    // isDisabled={isReadOnly}
                  />
                </div>
              </div>
              {/* Company Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company
                </label>
                <CommonSelect
                  fieldKey="company_id"
                  label="Company"
                  value={form.company_id}
                  options={dropdownOptions.companies}
                  onChange={handleInputChange}
                  // isDisabled={isReadOnly}
                />
              </div>
            </div>
            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-sm text-blue-800">
                  {expenseId
                    ? "Editing existing expense form"
                    : "Creating a new expense form"}
                </span>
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

            {/* Only show Create Report if editing AND not in reported/submitted/posted/done */}
            {expenseId &&
              ["", "draft"].includes(String(expenseState).toLowerCase()) && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCreateReport}
                  className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2"
                >
                  Create Report
                </button>
              )}



            {/* Only show Update/Create button if not in reported/submitted/posted/done */}
            {["", "draft"].includes(String(expenseState).toLowerCase()) && (
              <button
                type="submit"
                disabled={saving}
                onClick={handleSubmit}   
                className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving
                  ? "Saving..."
                  : expenseId
                    ? "Update Expense"
                    : "Create Expense"}
              </button>
            )}


          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;
