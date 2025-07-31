import axiosInstance from './axiosInstance';

// Update this URL to your Odoo backend endpoint
// const ODOO_BASE_URL = '/odoo-api';

export interface Payslip {
  id: number;
  name: string;
  employee_id: [number, string];
  date_from: string;
  date_to: string;
  state: string;
}

export async function fetchPayslips(): Promise<Payslip[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.payslip', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'search_read',
      args: [
        [],
        ['id', 'name', 'employee_id', 'date_from', 'date_to', 'state']
      ],
      kwargs: {
        order: 'create_date desc'
      }
    }
  });
  return response.data.result;
}
