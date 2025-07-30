import axiosInstance from './axiosInstance';

export interface SalaryRuleCategory {
  id: number;
  name: string;
  code: string;
  display_name: string;
}

export async function fetchSalaryRuleCategories(): Promise<SalaryRuleCategory[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.salary.rule.category', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule.category',
      method: 'search_read',
      args: [ [] ],
      kwargs: {}
    }
  });
  return response.data.result;
}
