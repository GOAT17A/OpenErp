import React, { useEffect, useState } from 'react';
import axiosInstance from '../../../services/axiosInstance';
import dayjs from 'dayjs';
import '../crmForms.css';
import activityService from '../../../services/activityService';

interface ScheduleActivityFormProps {
  visible: boolean;
  onCancel: () => void;
  types: any[];
  users: any[];
  leads: any[];
  // optional: preselect a lead when opening the form (used when opening from a card)
  initialLeadId?: number | null;
  // optional: default assigned user id (e.g., current logged-in user)
  defaultActivityUserId?: number;
  // opts:
  //   mode: 'schedule' | 'schedule_done' | 'done_and_schedule'
  onSchedule: (values: any, mode: 'schedule' | 'schedule_done' | 'done_and_schedule') => Promise<void>;
}
const ScheduleActivityForm: React.FC<ScheduleActivityFormProps> = ({ visible, onCancel, types, users, leads, initialLeadId = null, defaultActivityUserId, onSchedule }) => {
  const [formValues, setFormValues] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [planned, setPlanned] = useState<any[]>([]);
  const [loadingActs, setLoadingActs] = useState(false);

  // initialize defaults when opened
  useEffect(() => {
    if (visible) {
  setFormValues((prev: any) => ({
        ...prev,
        activity_type_id: prev.activity_type_id || '',
        date_deadline: prev.date_deadline || dayjs().format('YYYY-MM-DD'),
        attach_to_lead: initialLeadId || prev.attach_to_lead || '',
        activity_user_id: prev.activity_user_id || defaultActivityUserId || '',
        summary: prev.summary || ''
      }));
      setErrors({});
      // initial fetch for activities
      const lid = initialLeadId || formValues.attach_to_lead;
      if (lid) fetchActivitiesForLead(Number(lid));
    } else {
      // reset when hidden
      setFormValues({});
      setErrors({});
  setPlanned([]);
    }
  }, [visible, initialLeadId]);

  // helper to fetch activities for a lead
  const fetchActivitiesForLead = async (leadId: number) => {
    if (!leadId) return;
    setLoadingActs(true);
    try {
      const p = await activityService.getLeadPlannedActivities(Number(leadId));
      setPlanned(p);
    } catch (e) {
      setPlanned([]);
    } finally { setLoadingActs(false); }
  };

  // refetch when lead selection changes while form open
  useEffect(() => {
    if (!visible) return;
    const lid = initialLeadId || formValues.attach_to_lead;
    if (lid) fetchActivitiesForLead(Number(lid));
  }, [formValues.attach_to_lead]);

  if (!visible) return null;

  const previewLead = (formValues.attach_to_lead || initialLeadId)
    ? leads.find((l: any) => Number(l.id) === Number(formValues.attach_to_lead || initialLeadId))
    : null;

  const updateField = (field: string, value: any) => {
    setFormValues((v: any) => ({ ...v, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string,string> = {};
    if (!formValues.activity_type_id) e.activity_type_id = 'Required';
    if (!formValues.date_deadline) e.date_deadline = 'Required';
    if (!initialLeadId && !formValues.attach_to_lead) e.attach_to_lead = 'Please select a lead';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAction = async (mode: 'schedule' | 'schedule_done' | 'done_and_schedule') => {
    console.log('ScheduleActivityForm: handleAction called', { mode, formValues });
    // Debug: log res_model_id before calling onSchedule
    setTimeout(() => {
      // Use setTimeout to ensure latest values
      console.log('ScheduleActivityForm: about to call onSchedule, res_model_id:', formValues.res_model_id);
    }, 0);
    if (!validate()) return;
    setSubmitting(true);
    try {
      let values = { ...formValues };
      // Always set res_model and res_id for Odoo wizard
      values.res_model = 'crm.lead';
      values.res_id = values.attach_to_lead || initialLeadId;
      // Always resolve res_model_id if not present
      if (!values.res_model_id) {
        try {
          const modelResp = await axiosInstance.post('/web/dataset/call_kw/ir.model', {
            jsonrpc: '2.0',
            method: 'call',
            params: {
              model: 'ir.model',
              method: 'search_read',
              args: [[['model', '=', values.res_model]]],
              kwargs: { fields: ['id'] },
            },
          });
          const rec = (modelResp.data?.result || [])[0];
          if (!rec?.id) throw new Error(`Model not found for ${values.res_model}`);
          values.res_model_id = rec.id;
        } catch (e) {
          setSubmitting(false);
          setErrors({ ...errors, res_model_id: 'Cannot resolve document model for activity' });
          return;
        }
      }
      // Preflight validation for required fields
      const required: string[] = ['activity_type_id', 'date_deadline', 'res_model_id', 'res_id'];
      const missing = required.filter((k) => values[k] === undefined || values[k] === null || values[k] === '');
      if (missing.length) {
        setSubmitting(false);
        setErrors({ ...errors, form: 'Missing required fields: ' + missing.join(', ') });
        return;
      }
      console.log('ScheduleActivityForm: calling onSchedule', { values, mode });
      await onSchedule(values, mode);
      if (mode === 'done_and_schedule') {
        // mimic wizard: keep previous type & compute new default deadline (today again)
        setFormValues((v: any) => ({
          ...v,
          summary: '',
          date_deadline: dayjs().format('YYYY-MM-DD')
        }));
      } else {
        setFormValues({});
        onCancel();
      }
    } catch (err) {
      // upstream handles toast; keep form open
      console.error('ScheduleActivityForm: error in handleAction', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-modal-overlay" role="dialog" aria-modal="true">
      <div className="app-modal app-form-panel medium">
        <div className="panel__section lead-detail-header" style={{ paddingBottom: 8 }}>
          <div className="lead-header-breadcrumb" style={{fontSize:14, color:'var(--c-sub)', marginBottom:6}}>
            <span className="lead-header-breadcrumb-link" style={{color:'var(--c-accent)'}}>Activities</span>
            <span style={{margin:'0 8px'}}>&gt;</span>
            <span>Schedule Activity</span>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <h2 className="panel__title" style={{margin:0, fontSize:22, fontWeight:600}}>Schedule Activity</h2>
            {previewLead && (
              <div style={{display:'flex', alignItems:'center', gap:12}}>
                <div style={{width:46, height:46, borderRadius:'50%', background:'#2980b9', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:600, fontSize:18}}>
                  {(previewLead.name || '').charAt(0).toUpperCase()}
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontWeight:600, fontSize:15}}>{previewLead.name}</div>
                  <div style={{fontSize:12, color:'var(--c-sub)'}}>{previewLead.partner_name || '—'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="panel__section" style={{ padding:'0 24px 8px', maxHeight:'58vh', overflow:'auto' }}>
          <div className="form-grid" style={{ rowGap:16 }}>
            <div className="form-field span-2">
              <label>Activity Type<span className="req">*</span></label>
              <select
                value={formValues.activity_type_id || ''}
                onChange={e => updateField('activity_type_id', e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">-- Select type --</option>
                {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              {errors.activity_type_id && <div className="field-error">{errors.activity_type_id}</div>}
              {errors.form && <div className="field-error">{errors.form}</div>}
            </div>
            <div className="form-field">
              <label>Due Date<span className="req">*</span></label>
              <input
                type="date"
                value={formValues.date_deadline || ''}
                onChange={e => updateField('date_deadline', e.target.value)}
              />
              {errors.date_deadline && <div className="field-error">{errors.date_deadline}</div>}
            </div>
            <div className="form-field span-2">
              <label>Attach to Lead{!initialLeadId && <span className="req">*</span>}</label>
              <select
                value={formValues.attach_to_lead || initialLeadId || ''}
                onChange={e => updateField('attach_to_lead', e.target.value ? Number(e.target.value) : '')}
                disabled={!!initialLeadId}
              >
                <option value="">-- Select lead --</option>
                {leads.map((l:any) => (
                  <option key={l.id} value={l.id}>{l.name || l.partner_name || `Lead ${l.id}`}</option>
                ))}
              </select>
              {errors.attach_to_lead && <div className="field-error">{errors.attach_to_lead}</div>}
              {errors.res_model_id && <div className="field-error">{errors.res_model_id}</div>}
            </div>
            <div className="form-field">
              <label>Assign To</label>
              <select
                value={formValues.activity_user_id || ''}
                onChange={e => updateField('activity_user_id', e.target.value ? Number(e.target.value) : '')}
              >
                <option value="">-- Unassigned --</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div className="form-field span-2">
              <label>Summary</label>
              <textarea
                rows={4}
                value={formValues.summary || ''}
                onChange={e => updateField('summary', e.target.value)}
                placeholder="Short description or notes for this activity"
                style={{resize:'vertical'}}
              />
            </div>
          </div>
          {/* Planned activities list */}
          <div style={{marginTop:24}}>
            <div style={{fontWeight:600, fontSize:14, marginBottom:8}}>Planned Activities ({planned.length})</div>
            <div style={{maxHeight:'22vh', overflow:'auto', paddingRight:4}}>
              {loadingActs && <div style={{fontSize:13, color:'var(--c-sub)'}}>Loading...</div>}
              {!loadingActs && (
                planned.length ? (
                  <ul style={{listStyle:'none', margin:0, padding:0, display:'flex', flexDirection:'column', gap:10}}>
                    {planned.map(a => (
                      <li key={a.id} style={{background:'#fff', border:'1px solid #eee', borderRadius:8, padding:10, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div>
                          <div style={{fontSize:14, fontWeight:600}}>{Array.isArray(a.activity_type_id) ? a.activity_type_id[1] : 'Activity'} · {dayjs(a.date_deadline).format('YYYY-MM-DD')}</div>
                          <div style={{fontSize:13, color:'var(--c-sub)'}}>{a.summary || '—'}</div>
                        </div>
                        <div style={{fontSize:12, color:'var(--c-sub)'}}>{Array.isArray(a.user_id) ? a.user_id[1] : ''}</div>
                      </li>
                    ))}
                  </ul>
                ) : <div style={{fontSize:13, color:'var(--c-sub)'}}>No planned activities.</div>
              )}
            </div>
          </div>
        </div>
        <div className="panel-footer" style={{display:'flex', justifyContent:'flex-end', gap:8}}>
          <button className="btn ghost" type="button" onClick={() => { setFormValues({}); onCancel(); }} disabled={submitting}>Cancel</button>
          {/* <button className="btn" type="button" onClick={() => handleAction('schedule_done')} disabled={submitting}>Schedule & Mark as Done</button> */}
          <button className="btn primary" type="button" onClick={() => handleAction('schedule')} disabled={submitting}>{submitting ? 'Scheduling...' : 'Schedule'}</button>
        </div>
      </div>
    </div>
  );
};

export default ScheduleActivityForm;
