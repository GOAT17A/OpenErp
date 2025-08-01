import axiosInstance from './axiosInstance';

export interface SalaryRule {
  id: number;
  name: string;
  code: string;
  category_id: [number, string];
  register_id: [number, string] | false;
  sequence: number;
  condition_select: string;
  condition_python: string;
  condition_range: string;
  amount_select: string;
  amount_fix: number;
  amount_percentage: number;
  amount_python_compute: string;
  quantity: number;
  rate: number;
  salary_head: boolean;
  appears_on_payslip: boolean;
  active: boolean;
  note: string;
  // Additional fields that exist in your Odoo instance
  parent_rule_id: [number, string] | false;
  company_id: [number, string];
  create_uid: [number, string];
  write_uid: [number, string];
  create_date: string;
  write_date: string;
  condition_range_min: number;
  condition_range_max: number;
  amount_percentage_base: string;
}

export async function fetchSalaryRules(): Promise<SalaryRule[]> {
  try {
    console.log('Fetching salary rules from Odoo...');
    console.log('Base URL:', axiosInstance.defaults.baseURL);

    // First, let's test if the Odoo server is accessible
    try {
      const testResponse = await axiosInstance.get('/web/session/authenticate');
      console.log('Odoo server is accessible');
    } catch (testError) {
      console.error('Odoo server test failed:', testError);
    }

    const response = await axiosInstance.post('/web/dataset/call_kw', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'hr.salary.rule',
        method: 'search_read',
        args: [[]],
        kwargs: {
          fields: [
            'id', 'name', 'code', 'category_id', 'register_id', 'sequence',
            'condition_select', 'condition_python', 'condition_range',
            'amount_select', 'amount_fix', 'amount_percentage', 'amount_python_compute',
            'quantity', 'appears_on_payslip', 'active', 'note',
            'parent_rule_id', 'company_id', 'create_uid', 'write_uid', 'create_date', 'write_date',
            'condition_range_min', 'condition_range_max', 'amount_percentage_base'
          ],
          order: 'sequence asc'
        }
      }
    });

    console.log('Salary rules response:', response.data);

    if (response.data.error) {
      console.error('Odoo API error:', response.data.error);
      throw new Error(response.data.error.data?.message || response.data.error.message || 'Unknown Odoo error');
    }

    return response.data.result || [];
  } catch (error) {
    console.error('Error fetching salary rules:', error);
    console.error('Error details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      url: error.config?.url
    });
    throw error;
  }
}

export async function createSalaryRule(data: Partial<SalaryRule>): Promise<number> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule',
      method: 'create',
      args: [data],
      kwargs: {}
    }
  });
  return response.data.result;
}

export async function updateSalaryRule(id: number, data: Partial<SalaryRule>): Promise<boolean> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule',
      method: 'write',
      args: [[id], data],
      kwargs: {}
    }
  });
  return response.data.result;
}

export async function deleteSalaryRule(id: number): Promise<boolean> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule',
      method: 'unlink',
      args: [[id]],
      kwargs: {}
    }
  });
  return response.data.result;
}

// Test function to check Odoo connection
export async function testOdooConnection(): Promise<boolean> {
  try {
    console.log('Testing Odoo connection...');
    const response = await axiosInstance.get('/web/session/authenticate');
    console.log('Odoo connection successful:', response.data);
    return true;
  } catch (error) {
    console.error('Odoo connection failed:', error);
    return false;
  }
}

export async function fetchSalaryRule(id: number): Promise<SalaryRule> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule',
      method: 'read',
      args: [[id]],
      kwargs: {
        fields: [
          'id', 'name', 'code', 'category_id', 'register_id', 'sequence',
          'condition_select', 'condition_python', 'condition_range',
          'amount_select', 'amount_fix', 'amount_percentage', 'amount_python_compute',
          'quantity', 'rate', 'salary_head', 'appears_on_payslip', 'active', 'note',
          'parent_rule_id', 'company_id', 'create_uid', 'write_uid', 'create_date', 'write_date',
          'condition_range_min', 'condition_range_max', 'amount_percentage_base'
        ]
      }
    }
  });
  return response.data.result[0];
}
