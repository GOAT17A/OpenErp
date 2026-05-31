import axiosInstance from './axiosInstance';

// Pure API layer: expose minimal raw calls. Any transformation/parsing belongs in components.

// Fetch available field names for crm.team (fields_get)
export async function fetchCrmTeamFields(): Promise<string[]> {
  const resp = await axiosInstance.post('/web/dataset/call_kw/crm.team', {
    jsonrpc: '2.0',
    method: 'call',
    params: { model: 'crm.team', method: 'fields_get', args: [], kwargs: {} },
  });
  if (resp.data?.error) throw new Error(resp.data.error.message);
  return Object.keys(resp.data?.result || {});
}

// Fetch raw team dashboard rows (returns server raw objects without mapping)
export async function fetchCrmTeams(fields?: string[]): Promise<any[]> {
  const kwargs: any = {};
  if (fields && fields.length) kwargs.fields = fields;
  const resp = await axiosInstance.post('/web/dataset/call_kw/crm.team', {
    jsonrpc: '2.0',
    method: 'call',
    params: { model: 'crm.team', method: 'search_read', args: [[]], kwargs },
  });
  if (resp.data?.error) throw new Error(resp.data.error.message);
  return resp.data?.result || [];
}

// Convenience: desired default fields list (no logic here besides constant)
export const DEFAULT_CRM_TEAM_FIELDS = [
  'name',
  'lead_unassigned_count',
  'opportunities_count',
  'opportunities_amount',
  'opportunities_overdue_count',
  'opportunities_overdue_amount',
  'quotations_count',
  'quotations_amount',
  'sales_to_invoice_count',
  'abandoned_carts_count',
  'abandoned_carts_amount',
  'invoiced',
  'invoiced_target',
  'currency_id',
  'dashboard_button_name',
  'dashboard_graph_data',
  'use_opportunities',
  'use_leads',
];

const teamService = { fetchCrmTeamFields, fetchCrmTeams };
export default teamService;
