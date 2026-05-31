import React, { useEffect, useState } from 'react';
import MultiSelect from '../../common/MultiSelect/MultiSelect';
import '../crmForms.css';
import crmApiService, { customerApi } from '../../../services/crmApiService';
import leadDetailFormApiService from '../../../services/leadDetailFormApiService';
import StageStepper from './StageStepper';

type Stage = { id: number; name: string };
type Customer = { id: number; complete_name?: string; email?: string };

interface Props {
  visible: boolean;
  onCancel: () => void;
  onSaved?: () => void;
  stages: Stage[];
  contacts: Customer[];
  lockedSalespersonId?: number;
}

const AddLeadForm: React.FC<Props> = ({ visible, onCancel, onSaved, stages, contacts, lockedSalespersonId }) => {
    const [newLead, setNewLead] = useState<any>({});
    const [addContactModal, setAddContactModal] = useState(false);
    const [newContact, setNewContact] = useState<any>({});
    const [creatingContact, setCreatingContact] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [attempted, setAttempted] = useState(false);
    const [tags, setTags] = useState<any[]>([]);
    const [salespersons, setSalespersons] = useState<any[]>([]);

    useEffect(() => {
      (async () => {
        try {
          const [tagList, users] = await Promise.all([
            leadDetailFormApiService.getTags(),
            leadDetailFormApiService.getSalespersons()
          ]);
          setTags(tagList || []);
          setSalespersons(users || []);
        } catch (err) {
          // ignore
        }
      })();
    }, []);

    useEffect(() => {
      if (visible && lockedSalespersonId) {
        setNewLead((prev: any) => ({ ...prev, user_id: lockedSalespersonId }));
      }
    }, [visible, lockedSalespersonId]);

    const renderStars = () => {
      const pr = typeof newLead.priority === 'number' ? newLead.priority : Number(newLead.priority || 0);
      return (
        <div className="rating-stars" data-count={3} role="radiogroup" aria-label="Priority">
          <button
            type="button"
            className={"star" + (pr === 0 ? ' none selected' : ' none')}
            aria-checked={pr === 0}
            role="radio"
            tabIndex={0}
            onClick={() => setNewLead({ ...newLead, priority: 0 })}
            aria-label="No priority"
            style={{marginRight: 8, color: pr === 0 ? '#1976d2' : '#bbb', fontSize: 18, cursor: 'pointer', background: 'none', border: 0, padding: 0}}
          >⨯</button>
          {[1, 2, 3].map(i => (
            <button
              type="button"
              key={i}
              className={"star" + (pr >= i ? ' filled' : '') + (pr === i ? ' selected' : '')}
              aria-checked={pr === i}
              role="radio"
              tabIndex={0}
              onClick={() => setNewLead({ ...newLead, priority: i })}
              aria-label={`${i} star${i > 1 ? 's' : ''}`}
              style={{color: pr >= i ? '#f7b500' : '#bbb', fontSize: 18, cursor: 'pointer', background: 'none', border: 0, padding: 0, marginRight: 4}}
            >★</button>
          ))}
        </div>
      );
    };

    const renderTags = () => (
      <MultiSelect
        options={tags.map((t: any) => ({ value: t.id, label: t.name }))}
        value={(newLead.tag_ids || []).map((v:any) => (typeof v === 'object' ? (v.id || v.value) : v))}
        onChange={(vals: any[]) => {
          const ids = vals.map(v => (typeof v === 'object' ? (v.id || v.value) : v)).filter(v => v !== undefined && v !== null);
          setNewLead({ ...newLead, tag_ids: ids });
        }}
        placeholder="Select tags"
      />
    );

    if (!visible) return null;

    return (
      <div className="app-modal-overlay" role="dialog" aria-modal="true">
        <div className="app-modal app-form-panel large">
          <div className="panel__section lead-detail-header">
            <div className="lead-header-breadcrumb" style={{fontSize:14, color:'var(--c-sub)', marginBottom:8}}>
              <span className="lead-header-breadcrumb-link" style={{color:'var(--c-accent)', cursor:'pointer'}}>Leads</span>
              <span style={{margin:'0 8px'}}>&gt;</span>
              <span>Add New Lead</span>
            </div>
            <div className="lead-header-title-row" style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:24}}>
              <h2 className="panel__title lead-header-title" style={{margin:0, fontSize:24, fontWeight:600, color:'var(--c-text)'}}>Add New Lead</h2>
              <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6}}>
                <StageStepper
                  stages={stages}
                  value={newLead.stage_id || null}
                  onChange={(id)=> setNewLead({...newLead, stage_id: id})}
                  compact
                />
                <span style={{fontSize:11, color: (attempted && !newLead.stage_id)? 'var(--danger,#dc2626)':'var(--c-sub)'}}>Stage<span className="req">*</span>{attempted && !newLead.stage_id && <span style={{marginLeft:6}}>Required</span>}</span>
              </div>
            </div>
          </div>
          {/* Scrollable fields area */}
          <div className="form-scroll-area">
            <div className="panel__section" style={{padding:'0 24px 0'}}>
              <div className="form-grid">
                <div className="form-field span-2">
                  <label>Contact<span className="req">*</span></label>
                  <div className="field-row">
                    <select
                      value={newLead.partner_id || ''}
                      onChange={e => setNewLead({ ...newLead, partner_id: e.target.value ? Number(e.target.value) : '' })}
                      aria-invalid={attempted && !newLead.partner_id}
                      style={attempted && !newLead.partner_id ? {borderColor:'var(--danger,#dc2626)', outline:'none'}: undefined}
                    >
                      <option value="">-- Select contact --</option>
                      {contacts.map(c => (
                        <option key={c.id} value={c.id}>{c.complete_name || c.email || c.id}</option>
                      ))}
                    </select>
                  </div>
                  {attempted && !newLead.partner_id && <div className="field-hint" style={{color:'var(--danger,#dc2626)', fontSize:11, marginTop:4}}>Contact is required</div>}
                </div>
                <div className="form-field"><label>Lead Name<span className="req">*</span></label><input value={newLead.name || ''} onChange={e => setNewLead({ ...newLead, name: e.target.value })} placeholder="e.g. Product Pricing" 
                  aria-invalid={attempted && !newLead.name}
                  style={attempted && !newLead.name ? {borderColor:'var(--danger,#dc2626)'}: undefined}
                /></div>
                <div className="form-field"><label>Expected Revenue</label><input type="number" value={newLead.expected_revenue || ''} onChange={e => setNewLead({ ...newLead, expected_revenue: e.target.value ? Number(e.target.value) : '' })} placeholder="0" /></div>
                <div className="form-field"><label>Probability (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newLead.probability ?? ''}
                    onChange={e => {
                      const v = e.target.value;
                      if (v === '') { setNewLead({ ...newLead, probability: '' }); return; }
                      let num = Number(v);
                      if (isNaN(num)) num = 0;
                      if (num > 100) num = 100; else if (num < 0) num = 0;
                      setNewLead({ ...newLead, probability: num });
                    }}
                    placeholder="0-100"
                  />
                </div>
                <div className="form-field"><label>Phone</label><input value={newLead.phone || ''} onChange={e => setNewLead({ ...newLead, phone: e.target.value })} placeholder="e.g. 0123456789" /></div>
                <div className="form-field"><label>Email</label>
                  <input
                    type="email"
                    value={newLead.email_from || ''}
                    onChange={e => setNewLead({ ...newLead, email_from: e.target.value.trim() })}
                    placeholder="name@example.com"
                    autoComplete="email"
                  />
                </div>
                <div className="form-field"><label>Tags</label>{renderTags()}</div>
                <div className="form-field"><label>Priority</label>{renderStars()}</div>
                <div className="form-field"><label>Salesperson<span className="req">*</span></label>
                  {lockedSalespersonId ? (
                    <input value={salespersons.find((s:any)=> s.id === lockedSalespersonId)?.name || ''} readOnly />
                  ) : (
                    <select
                      value={newLead.user_id || ''}
                      onChange={e => setNewLead({ ...newLead, user_id: e.target.value ? Number(e.target.value) : '' })}
                      aria-invalid={attempted && !newLead.user_id}
                      style={attempted && !newLead.user_id ? {borderColor:'var(--danger,#dc2626)'}: undefined}
                    >
                      <option value="">-- Select --</option>
                      {salespersons.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  )}
                  {attempted && !(newLead.user_id || lockedSalespersonId) && <div className="field-hint" style={{color:'var(--danger,#dc2626)', fontSize:11, marginTop:4}}>Salesperson is required</div>}
                </div>
                <div className="form-field"><label>Expected Closing</label><input type="date" value={newLead.date_deadline || ''} onChange={e => setNewLead({ ...newLead, date_deadline: e.target.value || null })} /></div>
              </div>
            </div>
          </div>{/* end scroll area */}
          <div className="panel-footer">
            <button className="btn ghost" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
            <button className="btn primary" type="button" onClick={async () => {
              setAttempted(true);
              if (!newLead.partner_id || !newLead.name || !newLead.stage_id || !(newLead.user_id || lockedSalespersonId)) {
                setError('Please fill all required fields (Contact, Lead Name, Stage, Salesperson).');
                return;
              }
              setSaving(true);
              setError(null);
              try {
                const payload: any = {
                  name: newLead.name,
                  expected_revenue: newLead.expected_revenue ? Number(newLead.expected_revenue) : undefined,
                  phone: newLead.phone,
                  email_from: newLead.email_from || undefined,
                  stage_id: newLead.stage_id ? Number(newLead.stage_id) : undefined,
                  user_id: newLead.user_id ? Number(newLead.user_id) : undefined,
                  date_deadline: newLead.date_deadline || undefined,
                  partner_id: newLead.partner_id ? Number(newLead.partner_id) : undefined,
                  priority: newLead.priority !== undefined && newLead.priority !== null ? String(newLead.priority) : undefined,
                  probability: (newLead.probability !== '' && newLead.probability !== undefined) ? Math.min(100, Math.max(0, Number(newLead.probability))) : undefined,
                };
                if (Array.isArray(newLead.tag_ids)) {
                  payload.tag_ids = newLead.tag_ids.map((t: any) => (typeof t === 'object' ? (t.id || t.value) : t));
                }
                Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
                await crmApiService.createLead(payload);
                setNewLead({});
                if (onSaved) onSaved();
              } catch (err: any) {
                // eslint-disable-next-line no-console
                console.error('Failed to create lead:', err);
                setError(err?.message || 'Failed to create lead');
              } finally {
                setSaving(false);
              }
            }} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
          </div>
          {error && <div className="app-toast error" role="status">{error}</div>}
          {addContactModal && (
            <div className="app-modal-overlay nested" role="dialog" aria-modal="true">
              <div className="app-modal small">
                <header className="app-modal__header">
                  <h3 className="panel__title" style={{fontSize:18}}>Create Contact</h3>
                  <button className="icon-btn" onClick={() => setAddContactModal(false)}>✕</button>
                </header>
                <div className="form-scroll-area">
                  <div className="form-field">
                    <label>Name</label>
                    <input value={newContact.name || ''} onChange={e => setNewContact({ ...newContact, name: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Email</label>
                    <input value={newContact.email || ''} onChange={e => setNewContact({ ...newContact, email: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Phone</label>
                    <input value={newContact.phone || ''} onChange={e => setNewContact({ ...newContact, phone: e.target.value })} />
                  </div>
                  <div className="panel-footer">
                    <button className="btn ghost" type="button" onClick={() => setAddContactModal(false)} disabled={creatingContact}>Cancel</button>
                    <button className="btn primary" type="button" onClick={async () => {
                      setCreatingContact(true);
                      try {
                        await customerApi.createCustomer(newContact);
                        setAddContactModal(false);
                        setNewContact({});
                      } catch {
                        // ignore
                      } finally {
                        setCreatingContact(false);
                      }
                    }} disabled={creatingContact}>Create</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
};

export default AddLeadForm;
