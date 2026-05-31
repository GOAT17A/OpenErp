import React, { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import '../crmForms.css';

interface EditActivityModalProps {
  visible: boolean;
  onClose: () => void;
  activity: any | null; // existing activity record
  types: any[];
  users: any[];
  leads: any[];
  onSave: (id: number, values: any) => Promise<void>;
  onMarkDone: (id: number, feedback?: string) => Promise<void>;
}

const EditActivityModal: React.FC<EditActivityModalProps> = ({ visible, onClose, activity, types, users, leads, onSave, onMarkDone }) => {
  const [formValues, setFormValues] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string,string>>({});
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (visible && activity) {
      setFormValues({
        activity_type_id: activity.activity_type_id ? (Array.isArray(activity.activity_type_id) ? activity.activity_type_id[0] : activity.activity_type_id) : '',
        date_deadline: activity.date_deadline || dayjs().format('YYYY-MM-DD'),
        summary: activity.summary || '',
        activity_user_id: activity.user_id ? (Array.isArray(activity.user_id) ? activity.user_id[0] : activity.user_id) : '',
        attach_to_lead: activity.res_id || '',
      });
      setErrors({});
      setFeedback('');
    } else if (!visible) {
      setFormValues({});
      setErrors({});
      setFeedback('');
    }
  }, [visible, activity]);

  if (!visible || !activity) return null;

  const updateField = (field: string, value: any) => {
    setFormValues((v: any) => ({ ...v, [field]: value }));
    setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const e: Record<string,string> = {};
    if (!formValues.activity_type_id) e.activity_type_id = 'Required';
    if (!formValues.date_deadline) e.date_deadline = 'Required';
    if (!formValues.attach_to_lead) e.attach_to_lead = 'Lead required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const values: any = {
        activity_type_id: formValues.activity_type_id,
        date_deadline: formValues.date_deadline,
        summary: formValues.summary,
        user_id: formValues.activity_user_id || null,
        // res_model/res_id are not writable fields for update; kept for context only
      };
      await onSave(activity.id, values);
      onClose();
    } catch (err) {
      console.error('EditActivityModal save error', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkDone = async () => {
    setSubmitting(true);
    try {
      await onMarkDone(activity.id, feedback);
      onClose();
    } catch (err) {
      console.error('EditActivityModal mark done error', err);
    } finally {
      setSubmitting(false);
    }
  };

  const previewLead = leads.find((l: any) => Number(l.id) === Number(formValues.attach_to_lead));

  return (
    <div className="app-modal-overlay" role="dialog" aria-modal="true">
      <div className="app-modal app-form-panel medium">
        <div className="panel__section lead-detail-header" style={{ paddingBottom: 8 }}>
          <div className="lead-header-breadcrumb" style={{fontSize:14, color:'var(--c-sub)', marginBottom:6}}>
            <span className="lead-header-breadcrumb-link" style={{color:'var(--c-accent)'}}>Activities</span>
            <span style={{margin:'0 8px'}}>&gt;</span>
            <span>Edit Activity</span>
          </div>
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <h2 className="panel__title" style={{margin:0, fontSize:22, fontWeight:600}}>Edit Activity</h2>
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
              <label>Lead<span className="req">*</span></label>
              <select
                value={formValues.attach_to_lead || ''}
                onChange={e => updateField('attach_to_lead', e.target.value ? Number(e.target.value) : '')}
                disabled
              >
                <option value="">-- Select lead --</option>
                {leads.map((l:any) => (
                  <option key={l.id} value={l.id}>{l.name || l.partner_name || `Lead ${l.id}`}</option>
                ))}
              </select>
              {errors.attach_to_lead && <div className="field-error">{errors.attach_to_lead}</div>}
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
                placeholder="Short description or notes"
                style={{resize:'vertical'}}
              />
            </div>
            <div className="form-field span-2">
              <label>Feedback / Done Notes</label>
              <textarea
                rows={3}
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                placeholder="Optional feedback when marking done"
                style={{resize:'vertical'}}
              />
            </div>
          </div>
        </div>
        <div className="panel-footer" style={{display:'flex', justifyContent:'flex-end', gap:8}}>
          <button className="btn ghost" type="button" onClick={onClose} disabled={submitting}>Close</button>
          <button className="btn" type="button" onClick={handleMarkDone} disabled={submitting}>Mark Done</button>
          <button className="btn primary" type="button" onClick={handleSave} disabled={submitting}>{submitting ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  );
};

export default EditActivityModal;
