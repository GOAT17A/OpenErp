import axiosInstance from './axiosInstance';

export interface SalaryStructure {
  id: number;
  name: string;
  code: string;
  rule_ids: number[];
}

export async function fetchSalaryStructures(): Promise<SalaryStructure[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.payroll.structure', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payroll.structure',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'code', 'rule_ids']
      }
    }
  });
  return response.data.result;
}
