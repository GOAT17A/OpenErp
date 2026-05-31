import React, { useEffect, useMemo, useState } from 'react';
import partnerService, { Partner } from '../../services/partnerService';
import { sanitizePartnerRow, normalizeOutgoing } from './partnerLogic';
import { fetchCountries, fetchStates } from '../../services/employeeApiService';
import AddContactModal from './AddContactModal';
import CommonSelect from '../common/CommnSelect/CommonSelect';
import MultiSelect from '../common/MultiSelect/MultiSelect';
import './PartnerForm.scss';

type DraftChild = {
  name: string;
  type?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  function?: string;
  title?: number;
};

const PartnerForm: React.FC<{
  partner?: Partner | null;
  onSave: (vals: any, childrenDrafts?: DraftChild[]) => Promise<void> | void;
  onCancel?: () => void;
}> = ({ partner, onSave, onCancel }) => {
  const [form, setForm] = useState<any>({});
  const [titles, setTitles] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [children, setChildren] = useState<Partner[]>([]);
  const [drafts, setDrafts] = useState<DraftChild[]>([]);
  const [addChildVisible, setAddChildVisible] = useState(false);
  const [editChild, setEditChild] = useState<Partner | null>(null);
  const [editChildVisible, setEditChildVisible] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageB64, setImageB64] = useState<string | null>(null);
  const [imageRemoved, setImageRemoved] = useState<boolean>(false);
  const [initialIsCompany, setInitialIsCompany] = useState<boolean>(true);
  const [attemptedName, setAttemptedName] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [t, g, c, s] = await Promise.all([
          partnerService.getTitles(),
          partnerService.getTags(),
          fetchCountries(),
          fetchStates(),
        ]);
        setTitles(t || []);
        setTags(g || []);
        setCountries(c || []);
        setStates(s || []);
      } catch {}
    })();
  }, []);

  useEffect(() => {
    if (partner) {
      const s = (v: any) => (v === false || v === null ? undefined : v);
      const isCo = !!(partner.is_company || partner.company_type === 'company');
      setInitialIsCompany(isCo);
      setForm({
        name: s(partner.name) || '',
        phone: s(partner.phone) || '',
        mobile: s(partner.mobile) || '',
        email: s(partner.email) || '',
        website: s(partner.website) || '',
        title: partner.title ? partner.title[0] : '',
        function: s(partner.function) || '',
  vat: s((partner as any).vat) || '',
  l10n_sg_unique_entity_number: s((partner as any).l10n_sg_unique_entity_number) || '',
        street: s(partner.street) || '',
        street2: s(partner.street2) || '',
        city: s(partner.city) || '',
        zip: s(partner.zip) || '',
        state_id: partner.state_id ? partner.state_id[0] : '',
        country_id: partner.country_id ? partner.country_id[0] : '',
        category_id: Array.isArray(partner.category_id) ? partner.category_id.map((t) => Array.isArray(t) ? t[0] : t) : [],
      });
      if (partner.image_128) {
        setImagePreview(`data:image/png;base64,${partner.image_128}`);
        setImageRemoved(false);
        setImageB64(null);
      } else {
        setImagePreview(null);
      }
    } else {
      setInitialIsCompany(true);
      setImagePreview(null);
      setImageB64(null);
      setImageRemoved(false);
      setForm({});
    }
  }, [partner]);

  useEffect(() => {
    (async () => {
      if (partner && partner.id) {
        try {
          const ch = await partnerService.getChildren(partner.id);
          setChildren((ch || []).map(sanitizePartnerRow));
        } catch {}
      } else {
        setChildren([]);
      }
    })();
  }, [partner?.id]);

  const filteredStates = () => {
    const countryId = form.country_id;
    if (!countryId) return states;
    return states.filter((s: any) => Array.isArray(s.country_id) ? s.country_id[0] === countryId : s.country_id === countryId);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((f: any) => ({ ...f, [name]: value }));
  };

  const handleSelectChange = (field: string, value: any) => {
    setForm((f: any) => ({ ...f, [field]: value }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAttemptedName(true);
    const currentName = form.name;
    if (!currentName || !currentName.toString().trim()) return;
    const s = (val: any) => (val === false || val === null || val === '' ? undefined : val);
    const vals: any = {
      name: s(form.name),
      is_company: initialIsCompany,
      company_type: initialIsCompany ? 'company' : 'person',
      title: form.title ? [form.title, ''] : undefined,
      function: s(form.function),
      phone: s(form.phone),
      mobile: s(form.mobile),
      email: s(form.email),
      website: s(form.website),
  vat: s(form.vat),
  l10n_sg_unique_entity_number: s(form.l10n_sg_unique_entity_number),
      street: s(form.street),
      street2: s(form.street2),
      city: s(form.city),
      zip: s(form.zip),
      state_id: form.state_id ? [form.state_id, ''] : undefined,
      country_id: form.country_id ? [form.country_id, ''] : undefined,
      category_id: Array.isArray(form.category_id) ? form.category_id.map((id: number) => [id, '']) : undefined,
    };
    // Provide id for handlers to decide create vs update and help detect accidental duplicate creation.
    if (partner?.id) {
      (vals as any).id = partner.id;
    }
    if (imageRemoved && !imageB64) {
      vals.image_1920 = false;
    }
    if (initialIsCompany) {
      vals.title = false;
      vals.function = false;
    }
    if (imageB64) {
      const pure = imageB64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
      vals.image_1920 = pure;
    }
  await onSave(normalizeOutgoing(vals), drafts);
  };

  const isCompany = useMemo(() => initialIsCompany, [initialIsCompany]);
  const [activeTab, setActiveTab] = useState<'main' | 'addresses'>('main');

  return (
    <div className="partner-form bg-white rounded-lg shadow border border-gray-200 flex flex-col max-w-full" style={{ minWidth: '100%' }}>
      {/* Header */}
      <div className="px-6 pt-5 pb-4 border-b border-gray-200 bg-gray-50 rounded-t-lg sticky top-0 z-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">Contacts / {partner?.id ? 'Edit Contact' : 'New Contact'}</div>
            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-3">
              {partner?.name || 'New Contact'}
              <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${isCompany ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-700'}`}>{isCompany ? 'Company' : 'Individual'}</span>
            </h2>
          </div>
          {/* Logo preview and upload */}
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-md border border-gray-300 bg-white overflow-hidden flex items-center justify-center shadow-sm">
              {imagePreview ? (
                <img src={imagePreview} alt="logo" className="object-cover w-full h-full" />
              ) : (
                <span className="text-xs text-gray-400">Logo</span>
              )}
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={e => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      const base64 = reader.result as string;
                      setImagePreview(base64);
                      setImageB64(base64);
                      setImageRemoved(false);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </div>
            {imagePreview && (
              <button type="button" className="contacts-btn" style={{ background: '#f5f5f5', color: '#222', border: '1px solid #d0d7de', borderRadius: 6, padding: '7px 12px', fontWeight: 500, fontSize: 14, cursor: 'pointer' }} onClick={() => { setImagePreview(null); setImageB64(null); setImageRemoved(true); }}>Remove</button>
            )}
          </div>
        </div>
        {/* Tabs navigation */}
        <div className="mt-4 flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('main')}
            className={`pb-2 -mb-px border-b-2 transition-colors focus:outline-none ${activeTab === 'main' ? 'border-blue-800 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('addresses')}
            className={`pb-2 -mb-px border-b-2 transition-colors focus:outline-none ${activeTab === 'addresses' ? 'border-blue-800 text-blue-800' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          >
            Contacts & Addresses
          </button>
        </div>
      </div>

      <form className="p-6 flex-1 flex flex-col" onSubmit={handleSubmit}>
        {activeTab === 'main' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Name<span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    name="name"
                    value={form.name || ''}
                    onChange={handleChange}
                    placeholder="e.g. Lumber Inc"
                    required
                    className={`w-full border border-gray-300 rounded px-3 py-2 text-base ${attemptedName && !form.name ? 'border-red-400' : ''}`}
                  />
                </div>
                <div className="bg-gray-50 rounded-md p-4 border border-gray-200 space-y-4">
                  <h3 className="text-sm font-semibold text-gray-700">Address</h3>
                  <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Street</label>
                    <input type="text" name="street" value={form.street || ''} onChange={handleChange} placeholder="Street..." className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Street 2</label>
                    <input type="text" name="street2" value={form.street2 || ''} onChange={handleChange} placeholder="Street 2..." className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                  </div>
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-12 sm:col-span-4">
                      <label className="block text-sm font-medium mb-1">City</label>
                      <input type="text" name="city" value={form.city || ''} onChange={handleChange} placeholder="City" className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                    </div>
                    <div className="col-span-12 sm:col-span-4">
                      <label className="block text-sm font-medium mb-1">State</label>
                      <CommonSelect
                        fieldKey="state_id"
                        value={form.state_id}
                        options={filteredStates().map((s: any) => ({ id: s.id, name: s.name }))}
                        onChange={(_, v) => handleSelectChange('state_id', v)}
                        className="w-full"
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-4">
                      <label className="block text-sm font-medium mb-1">ZIP</label>
                      <input type="text" name="zip" value={form.zip || ''} onChange={handleChange} placeholder="ZIP" className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="block text-sm font-medium mb-1">Country</label>
                    <CommonSelect
                      fieldKey="country_id"
                      value={form.country_id}
                      options={countries.map((c: any) => ({ id: c.id, name: c.name }))}
                      onChange={(_, v) => handleSelectChange('country_id', v)}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-md p-4 border border-gray-200 space-y-4">
                  <h3 className="text-sm font-semibold text-gray-700">Contact Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Phone</label>
                      <input type="text" name="phone" value={form.phone || ''} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Mobile</label>
                      <input type="text" name="mobile" value={form.mobile || ''} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input type="email" name="email" value={form.email || ''} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Website</label>
                    <input type="text" name="website" value={form.website || ''} onChange={handleChange} placeholder="e.g. https://www.odoo.com" className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">GST/VAT</label>
                      <input type="text" name="vat" value={form.vat || ''} onChange={handleChange} placeholder="e.g. SG12345678A" className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">UEN</label>
                      <input type="text" name="l10n_sg_unique_entity_number" value={form.l10n_sg_unique_entity_number || ''} onChange={handleChange} placeholder="Singapore UEN" className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                    </div>
                  </div>
                  {!isCompany && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Title</label>
                        <CommonSelect
                          fieldKey="title"
                          value={form.title}
                          options={titles.map((t: any) => ({ id: t.id, name: t.name }))}
                          onChange={(_, v) => handleSelectChange('title', v)}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">Job Position</label>
                        <input type="text" name="function" value={form.function || ''} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-medium mb-1">Tags</label>
                    <MultiSelect
                      value={form.category_id}
                      options={tags.map((t: any) => ({ value: t.id, label: t.name }))}
                      onChange={v => handleSelectChange('category_id', v)}
                      className="w-full"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'addresses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-semibold text-gray-800">Contacts & Addresses</h3>
              {partner?.id ? (
                <button type="button" className="contacts-btn contacts-btn-primary" style={{ background: '#1677ff', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 18px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }} onClick={() => setAddChildVisible(true)}>Add</button>
              ) : null}
            </div>
            <p className="text-sm text-gray-500">Manage contacts and addresses for this {isCompany ? 'company' : 'contact'}.</p>
            {partner?.id ? (
              <>
                {children.length === 0 ? (
                  <div className="text-sm text-gray-500 border rounded-md p-6 text-center bg-gray-50">No contacts yet.</div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {children.map((ch) => (
                      <div
                        key={ch.id}
                        className="border rounded-md p-4 bg-white shadow-sm hover:shadow transition cursor-pointer group relative"
                        aria-label={`Child contact ${ch.name}`}
                        onClick={() => { setEditChild(ch); setEditChildVisible(true); }}
                      >
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-medium text-gray-800">{ch.name}</span>
                          {ch.function && <span className="text-gray-500">— {ch.function}</span>}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 capitalize">{(ch.type || 'contact').toString()}</span>
                          {ch.email && <span>{ch.email}</span>}
                          {ch.phone && <span>{ch.phone}</span>}
                          {ch.mobile && <span>{ch.mobile}</span>}
                        </div>
                        {Array.isArray(ch.title) && ch.title[1] && <div className="mt-2"><span className="inline-block bg-gray-200 text-gray-700 rounded px-2 py-1 text-xs">{ch.title[1]}</span></div>}
                      </div>
                    ))}
      {/* Edit child contact modal (uses AddContactModal for consistency) */}
      {editChildVisible && editChild && (
        <AddContactModal
          visible={editChildVisible}
          parentId={partner?.id}
          contact={editChild}
          onCancel={() => { setEditChildVisible(false); setEditChild(null); }}
          onCreated={() => {}}
          onUpdated={async () => {
            setEditChildVisible(false);
            setEditChild(null);
            if (partner?.id) {
              try {
                const ch = await partnerService.getChildren(partner.id);
                setChildren((ch || []).map(sanitizePartnerRow));
              } catch {}
            }
          }}
        />
      )}
                  </div>
                )}
              </>
            ) : (
              <>
                {drafts.length === 0 ? (
                  <div className="text-sm text-gray-500 border rounded-md p-6 text-center bg-gray-50">No pending contacts yet. Click Add to queue child contacts that will be created along with the parent.</div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {drafts.map((d, idx) => (
                      <div key={idx} className="border rounded-md p-4 bg-white shadow-sm hover:shadow transition relative">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="font-medium text-gray-800">{d.name}</span>
                          {d.function && <span className="text-gray-500">— {d.function}</span>}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                          <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 border border-purple-100 capitalize">{d.type || 'contact'}</span>
                          {d.email && <span>{d.email}</span>}
                          {d.phone && <span>{d.phone}</span>}
                          {d.mobile && <span>{d.mobile}</span>}
                        </div>
                        <div className="mt-3 flex justify-end">
                          <button type="button" className="contacts-btn" style={{ background: '#f5f5f5', color: '#222', border: '1px solid #d0d7de', borderRadius: 6, padding: '5px 12px', fontWeight: 500, fontSize: 13, cursor: 'pointer' }} onClick={() => setDrafts(drafts.filter((_, i) => i !== idx))}>Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-3 pt-2 mt-8">
          {onCancel && <button type="button" className="contacts-btn" style={{ background: '#f5f5f5', color: '#222', border: '1px solid #d0d7de', borderRadius: 6, padding: '7px 18px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }} onClick={onCancel}>Cancel</button>}
          <button type="submit" className="contacts-btn contacts-btn-primary" style={{ background: '#1677ff', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 18px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Save</button>
        </div>
      </form>

      {/* Add child for existing partner */}
      {partner?.id && (
        <AddContactModal
          visible={addChildVisible}
          parentId={partner.id}
          onCancel={() => setAddChildVisible(false)}
          onCreated={async () => {
            setAddChildVisible(false);
            if (partner?.id) {
              try { const ch = await partnerService.getChildren(partner.id); setChildren((ch || []).map(sanitizePartnerRow)); } catch {}
            }
          }}
        />
      )}
    </div>
  );
};

export default PartnerForm;
