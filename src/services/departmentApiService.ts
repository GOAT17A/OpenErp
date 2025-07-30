import axiosInstance from './axiosInstance';

export interface Department {
  id: number;
  name: string;
  total_employee?: number;
  color?: number;
}

export async function fetchDepartments(): Promise<Department[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.department', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.department',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'total_employee', 'color'],
      },
    },
  });
  if (response.data.error) {
    throw new Error(response.data.error.message);
  }
  return response.data.result;
}
