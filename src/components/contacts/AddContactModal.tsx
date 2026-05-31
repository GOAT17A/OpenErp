import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import partnerService from '../../services/partnerService';
import { normalizeOutgoing } from './partnerLogic';
import CommonSelect from '../common/CommnSelect/CommonSelect';
import { fetchCountries, fetchStates } from '../../services/employeeApiService';

const initialForm = {
  type: 'contact',
  name: '',
  email: '',
  phone: '',
  mobile: '',
  function: '',
  title: '',
  street: '',
  street2: '',
  city: '',
  zip: '',
  state_id: '',
  country_id: '',
};


interface AddContactModalProps {
  visible: boolean;
  parentId: number;
  onCancel: () => void;
  onCreated: () => void;
  contact?: any; // for edit mode
  onUpdated?: () => void;
}

const AddContactModal: React.FC<AddContactModalProps> = ({ visible, parentId, onCancel, onCreated, contact, onUpdated }) => {
  const [form, setForm] = useState(initialForm);
  const [titleOptions, setTitleOptions] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      if (contact) {
        setForm({
          type: contact.type || 'contact',
          name: contact.name || '',
          email: contact.email || '',
          phone: contact.phone || '',
          mobile: contact.mobile || '',
          function: contact.function || '',
          title: Array.isArray(contact.title) ? contact.title[0] : contact.title || '',
          street: contact.street || '',
          street2: contact.street2 || '',
          city: contact.city || '',
          zip: contact.zip || '',
          state_id: contact.state_id ? (Array.isArray(contact.state_id) ? contact.state_id[0] : contact.state_id) : '',
          country_id: contact.country_id ? (Array.isArray(contact.country_id) ? contact.country_id[0] : contact.country_id) : '',
        });
      } else {
        setForm(initialForm);
      }
      (async () => {
        try {
          const [titles, countries, states] = await Promise.all([
            partnerService.getTitles(),
            fetchCountries(),
            fetchStates(),
          ]);
          setTitleOptions(titles || []);
          setCountries(countries || []);
          setStates(states || []);
        } catch {}
      })();
    }
  }, [visible, contact]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSelectChange = (field: string, value: any) => {
    setForm(f => ({ ...f, [field]: value }));
  };

  const handleRadioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newType = e.target.value;
    setForm(f => {
      if (newType !== 'contact') {
        return { ...f, type: newType };
      } else {
        // Clear address fields if contact
        return {
          ...f,
          type: newType,
          street: '',
          street2: '',
          city: '',
          zip: '',
          state_id: '',
          country_id: '',
        };
      }
    });
  };


  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.name.trim()) return;
    if (!parentId) return; // guard
    setSubmitting(true);
    setError(null);
    try {
      const norm = (x: any) => (x === false || x === null || x === '' ? undefined : x);
      const vals: any = {
        name: form.name,
        parent_id: [parentId, ''],
        type: form.type || 'contact',
        email: norm(form.email),
        phone: norm(form.phone),
        mobile: norm(form.mobile),
        company_type: 'person',
        is_company: false,
      };
      // Only include Title/Job Position for type 'contact'
      if (form.type === 'contact') {
        vals.function = norm(form.function);
        vals.title = form.title ? [form.title, ''] : undefined;
      }
      if (form.type !== 'contact') {
        vals.street = norm(form.street);
        vals.street2 = norm(form.street2);
        vals.city = norm(form.city);
        vals.zip = norm(form.zip);
        vals.state_id = form.state_id ? [form.state_id, ''] : undefined;
        vals.country_id = form.country_id ? [form.country_id, ''] : undefined;
      }
      if (contact && contact.id) {
        await partnerService.updatePartner(contact.id, normalizeOutgoing(vals));
        if (onUpdated) onUpdated();
      } else {
        await partnerService.createPartner(normalizeOutgoing(vals));
        onCreated();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to save');
    } finally {
      setSubmitting(false);
    }
  };

  if (!visible) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto mx-4 my-4 flex flex-col" style={{ minWidth: 320 }}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800">{contact ? 'Edit Contact' : 'Add Contact'}</h2>
          <button onClick={onCancel} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>&times;</button>
        </div>
        <form className="p-4 flex flex-col gap-3" onSubmit={handleSubmit}>
          {error && <div className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded">{error}</div>}
          <div>
            <label className="block text-sm font-medium mb-1">Type</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-1">
                <input type="radio" name="type" value="contact" checked={form.type === 'contact'} onChange={handleRadioChange} /> Contact
              </label>
              <label className="flex items-center gap-1">
                <input type="radio" name="type" value="invoice" checked={form.type === 'invoice'} onChange={handleRadioChange} /> Invoice Address
              </label>
              <label className="flex items-center gap-1">
                <input type="radio" name="type" value="delivery" checked={form.type === 'delivery'} onChange={handleRadioChange} /> Delivery Address
              </label>
              <label className="flex items-center gap-1">
                <input type="radio" name="type" value="other" checked={form.type === 'other'} onChange={handleRadioChange} /> Other Address
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Name<span className="text-red-500">*</span></label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Contact name"
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-base"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input type="text" name="phone" value={form.phone} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Mobile</label>
              <input type="text" name="mobile" value={form.mobile} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
            </div>
            {form.type === 'contact' && (
              <div className="flex-1">
                <label className="block text-sm font-medium mb-1">Job Position</label>
                <input type="text" name="function" value={form.function} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
              </div>
            )}
          </div>
          {form.type === 'contact' && (
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
                <CommonSelect
                  fieldKey="title"
                  value={form.title}
                  options={titleOptions.map((t: any) => ({ id: t.id, name: t.name }))}
                  onChange={(_, v) => handleSelectChange('title', v)}
                  className="w-full"
                />
            </div>
          )}
          {form.type !== 'contact' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input type="text" name="street" value={form.street} onChange={handleChange} placeholder="Street..." className="w-full border border-gray-300 rounded px-3 py-2 text-base mb-2" />
                <input type="text" name="street2" value={form.street2} onChange={handleChange} placeholder="Street 2..." className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">City</label>
                  <input type="text" name="city" value={form.city} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">State</label>
                  <CommonSelect
                    fieldKey="state_id"
                    value={form.state_id}
                    options={states.filter((s: any) => !form.country_id || (Array.isArray(s.country_id) ? s.country_id[0] === form.country_id : s.country_id === form.country_id)).map((s: any) => ({ id: s.id, name: s.name }))}
                    onChange={(_, v) => handleSelectChange('state_id', v)}
                    className="w-full"
                  />
                </div>
                <div className="w-28">
                  <label className="block text-sm font-medium mb-1">ZIP</label>
                  <input type="text" name="zip" value={form.zip} onChange={handleChange} className="w-full border border-gray-300 rounded px-3 py-2 text-base" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Country</label>
                <CommonSelect
                  fieldKey="country_id"
                  value={form.country_id}
                  options={countries.map((c: any) => ({ id: c.id, name: c.name }))}
                  onChange={(_, v) => handleSelectChange('country_id', v)}
                  className="w-full"
                />
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" onClick={onCancel} className="contacts-btn" style={{ background: '#f5f5f5', color: '#222', border: '1px solid #d0d7de', borderRadius: 6, padding: '7px 18px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>Cancel</button>
            <button type="submit" disabled={submitting} className="contacts-btn contacts-btn-primary" style={{ background: '#1677ff', color: '#fff', border: 'none', borderRadius: 6, padding: '7px 18px', fontWeight: 500, fontSize: 15, cursor: 'pointer' }}>{submitting ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default AddContactModal;
