import React, { useState, useEffect } from 'react';
import SalaryRuleTable from '../common/SalaryRuleTable/SalaryRuleTable';
import { fetchSalaryRules, SalaryRule } from '../../services/salaryRuleApiService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const SalaryRulesDemo: React.FC = () => {
  const [salaryRules, setSalaryRules] = useState<SalaryRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSalaryRules();
  }, []);

  const loadSalaryRules = async () => {
    try {
      setLoading(true);
      const data = await fetchSalaryRules();
      setSalaryRules(data);
    } catch (error) {
      console.error('Error loading salary rules:', error);
      toast.error('Failed to load salary rules');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadSalaryRules();
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Salary Rules Management</h1>
        <p className="text-gray-600">
          This demo showcases the complete salary rules management functionality including:
        </p>
        <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
          <li>View all salary rules in a table format</li>
          <li>Add new salary rules with comprehensive form</li>
          <li>Edit existing salary rules</li>
          <li>Delete salary rules</li>
          <li>Configure conditions, computation, and payslip settings</li>
          <li>Advanced settings for complex salary rule configurations</li>
        </ul>
      </div>

      <SalaryRuleTable
        data={salaryRules}
        loading={loading}
        onSalaryRuleCreated={handleRefresh}
        onSalaryRuleUpdated={handleRefresh}
      />

      <ToastContainer position="top-right" />
    </div>
  );
};

export default SalaryRulesDemo; 