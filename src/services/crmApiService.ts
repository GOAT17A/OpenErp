

import axiosInstance from './axiosInstance';


export interface Customer {
  id: number;
  complete_name: string;
  phone?: string;
  email?: string;
  user_id?: [number, string] | null;
  activity_ids?: number[];
  city?: string;
  country_id?: [number, string] | null;
  company_id?: [number, string] | null;
}

export interface Stage {
  id: number;
  name: string;
  // Optional sequence (ordering) field from Odoo; lower means earlier/left.
  sequence?: number;
}


// Raw lead as returned by Odoo API
export interface RawLead {
  id: number;
  name: string;
  stage_id: number | [number, string];
  team_id?: number | [number, string] | null;
  user_id?: [number, string] | null;
  email_from?: string;
  phone?: string;
  expected_revenue?: number;
  priority?: any;
  tag_ids?: Array<number | [number, string]>;
  partner_id?: [number, string];
  partner_name?: string;
  date_deadline?: string;
  probability?: number;
  type?: string;
  contact_name?: string;
  prorated_revenue?: number;
}

const customerApi = {
  getCustomers: async (): Promise<Customer[]> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.partner',
        method: 'search_read',
        args: [[], [
          'complete_name', 'phone', 'email', 'user_id', 'activity_ids', 'city', 'country_id', 'company_id'
        ]],
        kwargs: {}
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result || [];
  },
  createCustomer: async (customer: Record<string, any>) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.partner',
        method: 'create',
        args: [customer],
        kwargs: {}
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
};

const crmApiService = {
  // Resolve ir.model id by technical model name
  getModelIdByName: async (model: string): Promise<number> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/ir.model', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'ir.model',
        method: 'search_read',
        args: [[['model', '=', model]]],
        kwargs: { fields: ['id'], limit: 1 },
      },
    });
    if (response.data?.error) throw new Error(response.data.error.message);
    const rec = (response.data?.result || [])[0];
    if (!rec?.id) throw new Error(`Model not found: ${model}`);
    return rec.id;
  },
  // Fetch CRM tags by a list of IDs
  getTagsByIds: async (ids: number[]): Promise<Array<{ id: number; name: string }>> => {
    if (!ids || ids.length === 0) return [];
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.tag', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.tag',
        method: 'search_read',
        args: [[['id', 'in', ids]]],
        kwargs: { fields: ['id', 'name'] },
      },
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result || [];
  },
  // Fetch leads assigned to a specific user (salesperson)
  getLeadsByUser: async (userId: number): Promise<RawLead[]> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead',
        method: 'search_read',
        args: [
          [['user_id', '=', userId], ['type', '=', 'opportunity']],
        ],
        kwargs: {
          fields: ['id', 'name', 'stage_id', 'team_id', 'user_id', 'email_from', 'phone', 'expected_revenue', 'priority', 'tag_ids', 'partner_id', 'partner_name', 'date_deadline', 'probability', 'type', 'contact_name', 'prorated_revenue']
        }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result || [];
  },
  deleteStage: async (stageId: number) => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/crm.stage', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'crm.stage',
          method: 'unlink',
          args: [[stageId]],
          kwargs: {}
        }
      });
      if (response.data.error) throw new Error(response.data.error.message);
      return response.data.result;
    } catch (err: any) {
      throw new Error('Failed to delete stage: ' + (err?.message || err));
    }
  },
  getLeads: async (): Promise<RawLead[]> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead',
        method: 'search_read',
        args: [[['type', '=', 'opportunity'], ['active', '=', true]]],
        kwargs: {
          fields: ['id', 'name', 'stage_id', 'team_id', 'user_id', 'email_from', 'phone', 'expected_revenue', 'priority', 'tag_ids', 'partner_id', 'partner_name', 'date_deadline', 'probability', 'type', 'contact_name', 'prorated_revenue']
        }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result || [];
  },
  createStage: async (stage: { name: string }) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.stage', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.stage',
        method: 'create',
        args: [stage],
        kwargs: {}
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
  // Fetch stages including their sequence for ordering
  getStages: async (): Promise<Stage[]> => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.stage', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.stage',
        method: 'search_read',
        args: [[]],
        kwargs: { fields: ['id', 'name', 'sequence'] }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result || [];
  },
  // Batch update stage sequences (writes one by one; Odoo write doesn't support multi payload map)
  updateStageSequences: async (stages: Stage[]) => {
    for (const s of stages) {
      await axiosInstance.post('/web/dataset/call_kw/crm.stage', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'crm.stage',
          method: 'write',
          args: [[s.id], { sequence: s.sequence }],
          kwargs: {}
        }
      });
    }
    return true;
  },
  // Update a single stage (e.g. sequence change)
  updateStage: async (id: number, payload: Record<string, any>) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.stage', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.stage',
        method: 'write',
        args: [[id], payload],
        kwargs: {}
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
  // Only send the payload as provided by the component, no mapping/normalization here
  createLead: async (payload: any) => {
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'crm.lead',
          method: 'create',
          args: [payload],
          kwargs: {}
        }
      });
      if (response.data && response.data.error) {
        // include error details
        const errMsg = response.data.error.message || 'Odoo Server Error';
        const details = response.data.error.data ? JSON.stringify(response.data.error.data) : JSON.stringify(response.data.error);
        throw new Error(errMsg + ' | ' + details);
      }
      return response.data.result;
    } catch (err: any) {
      if (err?.response?.data) {
        const d = err.response.data;
        // eslint-disable-next-line no-console
        console.error('crmApiService.createLead axios error response:', d);
        throw new Error('Odoo error: ' + (d.error?.message || JSON.stringify(d)));
      }
      // eslint-disable-next-line no-console
      console.error('crmApiService.createLead error:', err);
      throw err;
    }
  },
  // Only send the payload as provided by the component, no mapping/normalization here
  updateLead: async (id: number, payload: Record<string, any>) => {
    const response = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'crm.lead',
        method: 'write',
        args: [[id], payload],
        kwargs: {}
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    return response.data.result;
  },
};

export default crmApiService;
export { customerApi };
