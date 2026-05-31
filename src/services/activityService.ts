import axiosInstance from './axiosInstance';
// Note: authService is intentionally not used here to keep this layer pure.

// Interfaces for clarity and type safety
export interface ActivityType {
  id: number;
  name: string;
}

export interface ActivityUser {
  id: number;
  name: string;
}

export interface ActivityRecord {
  id: number;
  summary: string;
  date_deadline: string;
  activity_type_id: number | [number, string];
  user_id: number | [number, string];
  res_model: string;
  res_id: number;
}

export interface CreateActivityPayload {
  res_model: string;
  res_model_id: number;
  res_id: number;
  activity_type_id: number;
  date_deadline: string;
  summary?: string;
  user_id?: number;
  note?: string;
}

// Input for the web_save based scheduling flow
export interface ScheduleActivityInput {
  res_model: string;
  res_id: number;
  activity_type_id: number;
  date_deadline: string;
  summary?: string;
  note?: string;
  user_id?: number;
  plan_id?: number | false;
  plan_date?: string | false;
}

const activityService = {
  // Resolve ir.model id for a model technical name
  getModelId: async (model: string): Promise<number> => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/ir.model', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'ir.model',
        method: 'search_read',
        args: [[['model', '=', model]]],
        kwargs: { fields: ['id'], limit: 1 },
      },
    });
    if (resp.data?.error) throw new Error(resp.data.error.message);
    const rows = resp.data.result || [];
    if (!rows.length) throw new Error(`Model not found: ${model}`);
    return rows[0].id;
  },

  // Resolve res.users -> partner_id
  getUserPartnerId: async (userId: number): Promise<number | undefined> => {
    if (!userId) return undefined;
    const resp = await axiosInstance.post('/web/dataset/call_kw/res.users', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.users',
        method: 'read',
        args: [[userId], ['partner_id']],
        kwargs: {},
      },
    });
    if (resp.data?.error) throw new Error(resp.data.error.message);
    const rec = Array.isArray(resp.data.result) ? resp.data.result[0] : undefined;
    const partner = rec?.partner_id;
    return Array.isArray(partner) ? partner[0] : undefined;
  },

  getActivityTypes: async (): Promise<ActivityType[]> => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity.type', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'mail.activity.type',
        method: 'search_read',
        args: [],
        kwargs: { fields: ['id', 'name'] },
      },
    });
    if (resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result || [];
  },

  getUsers: async (): Promise<ActivityUser[]> => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/res.users', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.users',
        method: 'search_read',
        args: [],
        kwargs: { fields: ['id', 'name'] },
      },
    });
    if (resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result || [];
  },

  getActivities: async (userId?: number): Promise<ActivityRecord[]> => {
    const domain = userId ? [['user_id', '=', userId]] : [];
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'mail.activity',
        method: 'search_read',
        args: [domain],
        kwargs: {
          fields: ['id', 'summary', 'date_deadline', 'activity_type_id', 'user_id', 'res_model', 'res_id'],
        },
      },
    });
    if (resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result || [];
  },

  getLeadPlannedActivities: async (leadId: number): Promise<ActivityRecord[]> => {
    if (!leadId) return [];
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'mail.activity',
        method: 'search_read',
        args: [[['res_model', '=', 'crm.lead'], ['res_id', '=', leadId]]],
        kwargs: {
          fields: ['id', 'summary', 'date_deadline', 'activity_type_id', 'user_id', 'res_model', 'res_id'],
        },
      },
    });
    if (resp.data?.error) throw new Error(resp.data.error.message);
    return resp.data.result || [];
  },

  getLeadDoneActivities: async (leadId: number): Promise<any[]> => {
    if (!leadId) return [];
    try {
      const resp = await axiosInstance.post('/web/dataset/call_kw/mail.message', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'mail.message',
          method: 'search_read',
          args: [[['model', '=', 'crm.lead'], ['res_id', '=', leadId]]],
          kwargs: { fields: ['id', 'date', 'body', 'author_id', 'message_type', 'subtype_id'] },
        },
      });
      if (resp.data?.error) throw new Error(resp.data.error.message);
      return (resp.data.result || []).filter((m: any) => m.message_type === 'comment');
    } catch {
      return [];
    }
  },

  createActivity: async (vals: CreateActivityPayload): Promise<number> => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity', {
      jsonrpc: '2.0',
      method: 'call',
      params: { model: 'mail.activity', method: 'create', args: [vals], kwargs: {} },
    });
    if (resp.data && resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result;
  },

  // Thin write: callers must sanitize/format values.
  updateActivity: async (id: number, vals: Partial<CreateActivityPayload & { note?: string }>) => {
    if (!id) throw new Error('Missing activity id');
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity', {
      jsonrpc: '2.0',
      method: 'call',
      params: { model: 'mail.activity', method: 'write', args: [[id], vals], kwargs: {} },
    });
    if (resp.data?.error) {
      const e = resp.data.error;
      throw new Error(e.message || e.data?.message || 'Failed to update activity');
    }
    return resp.data.result;
  },

  markActivityDone: async (id: number, feedback: string = '') => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity', {
      jsonrpc: '2.0',
      method: 'call',
      params: { model: 'mail.activity', method: 'action_feedback', args: [[id], feedback], kwargs: {} },
    });
    if (resp.data && resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result;
  },

  // Thin create for calendar.event: pass exact payload from component.
  createCalendarEvent: async (payload: Record<string, any>) => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/calendar.event', {
      jsonrpc: '2.0',
      method: 'call',
      params: { model: 'calendar.event', method: 'create', args: [payload], kwargs: {} },
    });
    if (resp.data && resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result;
  },

  callLeadAction: async (methodName: string, leadIds: number[] = [], vals: Record<string, any> = {}) => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/crm.lead', {
      jsonrpc: '2.0',
      method: 'call',
      params: { model: 'crm.lead', method: methodName, args: [leadIds, vals], kwargs: {} },
    });
    if (resp.data && resp.data.error) throw new Error(resp.data.error.message);
    return resp.data.result;
  },

  // Thin wizard helpers: components build vals/context and call these.
  wizardWebSave: async (wizardVals: Record<string, any>, context: Record<string, any>, specification?: Record<string, any>) => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity.schedule', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'mail.activity.schedule',
        method: 'web_save',
        args: [[], wizardVals],
        kwargs: { context, ...(specification ? { specification } : {}) },
      },
    });
    if (resp.data?.error) throw new Error(resp.data.error.message);
    return resp.data.result;
  },

  wizardActionSchedule: async (wizardId: number, context: Record<string, any>) => {
    const resp = await axiosInstance.post('/web/dataset/call_kw/mail.activity.schedule', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'mail.activity.schedule',
        method: 'action_schedule_activities',
        args: [[wizardId]],
        kwargs: { context },
      },
    });
    if (resp.data?.error) throw new Error(resp.data.error.message);
    return resp.data.result;
  },
};

export default activityService;
