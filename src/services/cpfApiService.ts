import axiosInstance from './axiosInstance';

export interface CPFContributionRate {
  age_min: number;
  age_max: number;
  wage_min: number;
  wage_max: number;
  percentage: number;
  residency_status: string;
  contribution_type: string;
  python_code?: string;
  python_expression?: string;
}

export interface CPFReportSummary {
  id: number;
  payslip_id: [number, string];
  employee_id: [number, string];
  date_from: string;
  date_to: string;
  cpf_employee: number;
  cpf_employer: number;
  cpf_total: number;
}

export async function fetchCPFReportSummary(): Promise<CPFReportSummary[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/cpf.report.summary', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'cpf.report.summary',
      method: 'search_read',
      args: [
        [],
        [
          'payslip_id',
          'employee_id',
          'date_from',
          'date_to',
          'cpf_employee',
          'cpf_employer',
          'cpf_total'
        ]
      ],
      kwargs: {}
    }
  });
  return response.data.result;
}


export async function fetchCPFContributionRates(): Promise<CPFContributionRate[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/cpf.contribution.rate', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'cpf.contribution.rate',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: [
          'age_min',
          'age_max',
          'wage_min',
          'wage_max',
          'percentage',
          'residency_status',
          'contribution_type',
          'python_code',
          'python_expression'
        ]
      }
    }
  });
  return response.data.result;
}
