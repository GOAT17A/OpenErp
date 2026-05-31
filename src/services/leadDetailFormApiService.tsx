// leadDetailFormApiService.tsx
// API service for all Lead Detail Form field data (fetch, update, create, etc.)
import axiosInstance from './axiosInstance';

// --- Types ---
export interface LeadDetail {
  id: number;
  name: string;
  expected_revenue?: number;
  probability?: number;
  tag_ids?: Array<[number, string]>;
  priority?: string | number;
  user_id?: [number, string] | null;
  stage_id?: [number, string] | null;
  partner_id?: [number, string] | null;
  email_from?: string;
  phone?: string;
  date_deadline?: string;              
  partner_name?: string;               
  contact_name?: string;
  function?: string;                   
  mobile?: string;
  street?: string;
  street2?: string;
  city?: string;
  state_id?: [number, string] | null;  
  zip?: string;
  country_id?: [number, string] | null; 
  website?: string;
  // Marketing
  campaign_id?: [number, string] | null; 
  medium_id?: [number, string] | null;   
  source_id?: [number, string] | null;   
  referred?: string;                     
  // Tracking
  company_id?: [number, string] | null;  
  team_id?: [number, string] | null;     
  day_open?: number;
  day_close?: number;
}

// --- API Service ---
const leadDetailFormApiService = {
  // Fetch a single lead by ID (with all fields)
  getLeadDetail: async (id: number): Promise<LeadDetail> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead',
        method: 'search_read',
        args: [[['id', '=', id]]],
        kwargs: {
          fields: [
            'id', 'name', 'expected_revenue', 'probability', 'tag_ids', 'priority', 'user_id', 'stage_id', 'partner_id',
            'email_from', 'phone', 'date_deadline', 'partner_name', 'contact_name', 'function', 'mobile', 'street',
            'street2', 'city', 'state_id', 'zip', 'country_id', 'website', 'campaign_id', 'medium_id', 'source_id', 'referred',
            'company_id', 'team_id', 'day_open', 'day_close'
          ]
        }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result[0];
  },

  // Update a lead (all fields)
  updateLeadDetail: async (id: number, values: Partial<LeadDetail>) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead',
        method: 'write',
        args: [[id], values],
        kwargs: {}
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch all stages
  getStages: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.stage', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.stage',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] } 
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch all contacts (partners)
  getContacts: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.partner',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'complete_name', 'email', 'phone'] } 
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch all users (salespersons)
  getSalespersons: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/res.users', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.users',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name', 'email'] } 
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch all tags
  getTags: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.tag', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.tag',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] } 
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
  // Fetch marketing utm campaigns
  getCampaigns: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/utm.campaign', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'utm.campaign',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch marketing utm mediums
  getMediums: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/utm.medium', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'utm.medium',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch marketing utm sources
  getSources: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/utm.source', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'utm.source',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
  // Fetch companies (for company_id)
  getCompanies: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/res.company', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.company',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Fetch sales teams (crm.team)
  getTeams: async () => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.team', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.team',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },

  // Mark lead as lost with reason and feedback (Odoo: action_lost_reason_apply)
  markLeadAsLostWithReason: async (lead_id: number, lost_reason_id: number, lost_feedback: string) => {
    // Build context so the wizard knows which lead(s) to apply to.
    // Include default_lead_ids as Odoo uses it to default the m2m lead_ids field in the wizard.
    const ctx = { active_id: lead_id, active_ids: [lead_id], active_model: 'crm.lead', default_lead_ids: [lead_id] } as any;
    // Step 1: Create the wizard record with the selected fields and explicitly set lead_ids
    const createRes = await axiosInstance.post('/web/dataset/call_kw/crm.lead.lost', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead.lost',
        method: 'create',
        args: [{
          lost_reason_id,
          lost_feedback,
          // Explicitly link the target lead to the wizard to avoid relying solely on context defaults
          lead_ids: [[6, 0, [lead_id]]],
        }],
        kwargs: { context: ctx }
      }
    });
    if (createRes.data.error) throw new Error(createRes.data.error.message);
    const wizardId = createRes.data.result;
    // Step 2: Call action_lost_reason_apply on the wizard record (context carries active_ids)
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead.lost', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead.lost',
        method: 'action_lost_reason_apply',
        args: [[wizardId]],
        kwargs: { context: ctx }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
};

export default leadDetailFormApiService;

// Note: country_id and state_id are [id, name] arrays and should be sent as such to Odoo backend.
