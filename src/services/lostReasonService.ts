// lostReasonService.ts
// Service to fetch lost reasons for marking a lead as lost
import axiosInstance from './axiosInstance';

export interface LostReason {
  id: number;
  name: string;
}

const lostReasonService = {
  getLostReasons: async (): Promise<LostReason[]> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lost.reason', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lost.reason',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
};

export default lostReasonService;
