import axiosInstance from './axiosInstance';

export interface SalaryStructure {
  id: number;
  name: string;
  code: string;
  rule_ids: number[];
}

export async function fetchSalaryStructures(): Promise<SalaryStructure[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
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
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function createSalaryStructure(payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payroll.structure',
      method: 'create',
      args: [payload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function updateSalaryStructure(id: number, payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payroll.structure',
      method: 'write',
      args: [[id], payload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchSalaryRuleCategories(): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.salary.rule.category',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'code']
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchSalaryStructureById(id: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payroll.structure',
      method: 'read',
      args: [[id], ['id', 'name', 'code', 'rule_ids']],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}
