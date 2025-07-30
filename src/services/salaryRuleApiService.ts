import axiosInstance from './axiosInstance';

export interface SalaryRule {
  id: number;
  name: string;
  code: string;
  category_id: [number, string];
  register_id: [number, string] | false;
}

export async function fetchSalaryRules(): Promise<SalaryRule[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.salary.rule', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule',
      method: 'search_read',
      args: [ [] ],
      kwargs: { order: 'sequence asc' }
    }
  });
  return response.data.result;
}
