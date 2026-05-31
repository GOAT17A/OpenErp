import crmApiService from './crmApiService';

// Fetch leads assigned to the current user (salesperson)
const myPipelineApiService = {
  getMyLeads: async (userId: number) => {
    // Debug: log userId
    // eslint-disable-next-line no-console
    console.log('[MyPipeline] Fetching leads for userId:', userId);
    const response = await crmApiService.getLeadsByUser(userId);
    // Debug: log API response
    // eslint-disable-next-line no-console
    console.log('[MyPipeline] API response:', response);
    return response;
  },
};

export default myPipelineApiService;
