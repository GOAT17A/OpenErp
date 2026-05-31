import axiosInstance from './axiosInstance';

export type Partner = {
  id?: number;
  name: string;
  company_type?: 'company' | 'person';
  is_company?: boolean;
  parent_id?: [number, string] | null;
  type?: 'contact' | 'invoice' | 'delivery' | 'other' | 'private';
  title?: [number, string] | null;
  function?: string; // job position
  phone?: string;
  mobile?: string;
  email?: string;
  website?: string;
  street?: string;
  street2?: string;
  city?: string;
  zip?: string;
  state_id?: [number, string] | null;
  country_id?: [number, string] | null;
  category_id?: Array<[number, string]>; // tags
  vat?: string | null; // GST/VAT number
  l10n_sg_unique_entity_number?: string | null; // UEN for Singapore localization
  image_128?: string | null; // avatar/logo
};

export type AddressType = 'contact' | 'invoice' | 'delivery' | 'other' | 'private';

const partnerService = {
  async getPartners(limit = 80, offset = 0) {
    // Single page fetch (kept for potential pagination UI)
    const fields = [
  'id','name','company_type','is_company','parent_id','type','title','function','phone','mobile','email','website',
  'street','street2','city','zip','state_id','country_id','category_id','child_ids','image_128','vat','l10n_sg_unique_entity_number'
    ];
    const res = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'res.partner',
        method: 'search_read',
        args: [[], fields],
        kwargs: { limit, offset, order: 'id' }
      }
    });
  if (res.data.error) throw new Error(res.data.error.message);
  return res.data.result || [];
  },

  async getAllPartners(batchSize = 200) {
    // Fetch all partners in batches to bypass Odoo's default search_read limit (80)
    let offset = 0;
    let all: Partner[] = [];
    // Safety cap to prevent runaway loop (e.g., 50k records max in this naive approach)
    const hardCap = 50000;
    while (offset < hardCap) {
      const page = await partnerService.getPartners(batchSize, offset);
      all = all.concat(page);
      if (page.length < batchSize) break; // last page
      offset += batchSize;
    }
    return all;
  },

  async getTitles() {
    const res = await axiosInstance.post('/web/dataset/call_kw/res.partner.title', {
      jsonrpc: '2.0', method: 'call', params: {
        model: 'res.partner.title', method: 'search_read', args: [[], ['id','name']], kwargs: {}
      }
    });
    if (res.data.error) throw new Error(res.data.error.message);
    return res.data.result || [];
  },

  async getTags() {
    const res = await axiosInstance.post('/web/dataset/call_kw/res.partner.category', {
      jsonrpc: '2.0', method: 'call', params: {
        model: 'res.partner.category', method: 'search_read', args: [[], ['id','name']], kwargs: {}
      }
    });
    if (res.data.error) throw new Error(res.data.error.message);
    return res.data.result || [];
  },

  async createPartner(values: Record<string, any>) {
  // Assume values are already normalized at UI layer
  const payload: Record<string, any> = { ...values };
    const res = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0', method: 'call', params: {
        model: 'res.partner', method: 'create', args: [payload], kwargs: {}
      }
    });
    if (res.data.error) throw new Error(res.data.error.message);
    return res.data.result;
  },

  async updatePartner(id: number, values: Record<string, any>) {
  // Assume values are already normalized at UI layer
  const payload: Record<string, any> = { ...values };
    const res = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0', method: 'call', params: {
        model: 'res.partner', method: 'write', args: [[id], payload], kwargs: {}
      }
    });
    if (res.data.error) throw new Error(res.data.error.message);
    return res.data.result;
  },

  async getChildren(parentId: number) {
    const res = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
      jsonrpc: '2.0', method: 'call', params: {
        model: 'res.partner',
        method: 'search_read',
        args: [[['parent_id', '=', parentId]], [
          'id','name','type','function','email','phone','mobile','title','image_128','parent_id','company_type','is_company',
          'street','street2','city','zip','state_id','country_id','vat','l10n_sg_unique_entity_number'
        ]],
        kwargs: {}
      }
    });
    if (res.data.error) throw new Error(res.data.error.message);
  return (res.data.result || []) as Partner[];
  }
};

export default partnerService;
