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
