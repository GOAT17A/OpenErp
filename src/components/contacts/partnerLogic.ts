import { Partner } from '../../services/partnerService';
import axiosInstance from '../../services/axiosInstance';

// Convert Odoo's false to null for easier UI handling
const clean = (v: any) => (v === false ? null : v);

// Ensure partner row is UI-friendly
export function sanitizePartnerRow(r: any): Partner {
  const p: any = { ...r };
  p.is_company = r.is_company || r.company_type === 'company';
  p.phone = clean(r.phone);
  p.mobile = clean(r.mobile);
  p.email = clean(r.email);
  p.website = clean(r.website);
  p.street = clean(r.street);
  p.street2 = clean(r.street2);
  p.city = clean(r.city);
  p.zip = clean(r.zip);
  p.function = clean(r.function);
  p.vat = clean(r.vat);
  p.l10n_sg_unique_entity_number = clean(r.l10n_sg_unique_entity_number);
  return p as Partner;
}

// Normalize outgoing values to Odoo payload format (ids for m2o, command for m2m)
export function normalizeOutgoing(values: Record<string, any>): Record<string, any> {
  const payload: Record<string, any> = { ...values };

  // many2one fields: convert [id, name] -> id
  const m2o = ['parent_id', 'title', 'state_id', 'country_id'];
  for (const f of m2o) {
    if (payload[f] !== undefined && payload[f] !== null) {
      if (Array.isArray(payload[f])) payload[f] = payload[f][0];
    }
  }

  // many2many tags: array -> command
  if (Array.isArray(payload.category_id)) {
    const ids = payload.category_id.map((t: any) =>
      Array.isArray(t) ? t[0] : typeof t === 'object' ? t.id : t
    );
    payload.category_id = [[6, 0, ids]];
  }

  // Derive company_type from is_company if missing
  if (!payload.company_type && payload.is_company !== undefined) {
    payload.company_type = payload.is_company ? 'company' : 'person';
  }

  return payload;
}

let partnerFieldsCache: Set<string> | null = null;

async function ensurePartnerFields(): Promise<Set<string>> {
  if (partnerFieldsCache) return partnerFieldsCache;
  const res = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
    jsonrpc: '2.0', method: 'call', params: {
      model: 'res.partner', method: 'fields_get', args: [[], []], kwargs: {}
    }
  });
  if (res.data?.error) throw new Error(res.data.error.message);
  const fieldsObj = res.data?.result || {};
  partnerFieldsCache = new Set(Object.keys(fieldsObj));
  return partnerFieldsCache;
}

export async function filterSupportedFields(payload: Record<string, any>): Promise<Record<string, any>> {
  try {
    const available = await ensurePartnerFields();
    const filtered: Record<string, any> = {};
    for (const [k, v] of Object.entries(payload)) {
      if (available.has(k)) filtered[k] = v;
    }
    return filtered;
  } catch {
    // If capability check fails, fall back to original payload
    return payload;
  }
}
