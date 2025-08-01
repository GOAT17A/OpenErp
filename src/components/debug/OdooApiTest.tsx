import React, { useState } from 'react';
import { testOdooConnection, fetchSalaryRules } from '../../services/salaryRuleApiService';

const OdooApiTest: React.FC = () => {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testConnection = async () => {
    setLoading(true);
    setTestResults([]);
    
    try {
      addResult('Testing Odoo connection...');
      const isConnected = await testOdooConnection();
      
      if (isConnected) {
        addResult('✅ Odoo connection successful');
      } else {
        addResult('❌ Odoo connection failed');
        return;
      }

      addResult('Testing salary rules fetch...');
      const rules = await fetchSalaryRules();
      addResult(`✅ Fetched ${rules.length} salary rules`);
      
      if (rules.length > 0) {
        addResult(`First rule: ${rules[0].name} (${rules[0].code})`);
      }
      
    } catch (error: any) {
      addResult(`❌ Error: ${error.message}`);
      console.error('Test error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-4">Odoo API Test</h3>
      
      <button
        onClick={testConnection}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Odoo API'}
      </button>
      
      <div className="mt-4">
        <h4 className="font-medium mb-2">Test Results:</h4>
        <div className="bg-gray-100 p-3 rounded max-h-60 overflow-y-auto">
          {testResults.length === 0 ? (
            <p className="text-gray-500">No tests run yet</p>
          ) : (
            testResults.map((result, index) => (
              <div key={index} className="text-sm font-mono">
                {result}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default OdooApiTest; 