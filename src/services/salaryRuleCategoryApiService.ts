import axiosInstance from './axiosInstance';

export interface SalaryRuleCategory {
  id: number;
  name: string;
  code: string;
  display_name: string;
}

export async function fetchSalaryRuleCategories(): Promise<SalaryRuleCategory[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule.category',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'code', 'display_name']
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function createSalaryRuleCategory(payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule.category',
      method: 'create',
      args: [payload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function updateSalaryRuleCategory(id: number, payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule.category',
      method: 'write',
      args: [[id], payload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchSalaryRuleCategoryById(id: number): Promise<any> {
  console.log('Fetching category by ID:', id);
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule.category',
      method: 'read',
      args: [[id], ['id', 'name', 'code', 'display_name']],
      kwargs: {}
    }
  });
  console.log('API Response:', response.data);
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}
