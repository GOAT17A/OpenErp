import React from 'react';
import MultiSelect from '../../common/MultiSelect/MultiSelect';
import MarkLostModal from './MarkLostModal';
import lostReasonService, { LostReason } from '../../../services/lostReasonService';
import leadDetailFormApiService, { LeadDetail } from '../../../services/leadDetailFormApiService';
import { fetchCountries, fetchStates } from '../../../services/employeeApiService';
import '../crmForms.css';
import StageStepper from './StageStepper';

const TITLE_OPTIONS = [
  { label: 'Mr', value: 'Mr' },
  { label: 'Mrs', value: 'Mrs' },
  { label: 'Ms', value: 'Ms' },
  { label: 'Dr', value: 'Dr' },
  { label: 'Prof', value: 'Prof' },
];

interface LeadDetailFormProps {
  leadId: number;
  onSave: () => void;
  onCancel: () => void;
  lockedSalespersonId?: number; // if set, salesperson cannot be changed
}
const LeadDetailForm: React.FC<LeadDetailFormProps> = ({ leadId, onSave, onCancel, lockedSalespersonId }) => {
  const [form, setForm] = React.useState<LeadDetail | null>(null);
  const [stages, setStages] = React.useState<any[]>([]);
  const [contacts, setContacts] = React.useState<any[]>([]);
  const [salespersons, setSalespersons] = React.useState<any[]>([]);
  const [tags, setTags] = React.useState<any[]>([]);
  const [countries, setCountries] = React.useState<any[]>([]);
  const [states, setStates] = React.useState<any[]>([]);
  const [campaigns, setCampaigns] = React.useState<any[]>([]);
  const [mediums, setMediums] = React.useState<any[]>([]);
  const [sources, setSources] = React.useState<any[]>([]);
  const [companies, setCompanies] = React.useState<any[]>([]);
  const [teams, setTeams] = React.useState<any[]>([]);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [lostModalOpen, setLostModalOpen] = React.useState(false);
  const [lostReasons, setLostReasons] = React.useState<LostReason[]>([]);
  const [lostLoading, setLostLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<'contact' | 'marketing' | 'tracking'>('contact');
  const [showToast, setShowToast] = React.useState<{msg:string,type?:string}|null>(null);
  const [attempted, setAttempted] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      let lead, stages, contacts, salespersons, tags;
      try {
        [lead, stages, contacts, salespersons, tags] = await Promise.all([
          leadDetailFormApiService.getLeadDetail(leadId),
          leadDetailFormApiService.getStages(),
          leadDetailFormApiService.getContacts(),
          leadDetailFormApiService.getSalespersons(),
          leadDetailFormApiService.getTags(),
        ]);
        // fetch marketing lists in parallel (non-blocking for lead load)
        try {
          const [camps, meds, srcs] = await Promise.all([
            leadDetailFormApiService.getCampaigns(),
            leadDetailFormApiService.getMediums(),
            leadDetailFormApiService.getSources(),
          ]);
          setCampaigns(camps);
          setMediums(meds);
          setSources(srcs);
          // also fetch companies and teams for Tracking
          try {
            const [comps, tms] = await Promise.all([
              leadDetailFormApiService.getCompanies(),
              leadDetailFormApiService.getTeams(),
            ]);
            setCompanies(comps);
            setTeams(tms);
          } catch (err) {
            // non-fatal
            // eslint-disable-next-line no-console
            console.warn('Failed to fetch companies/teams', err);
          }
        } catch (err) {
          // swallow marketing list errors but log
          // eslint-disable-next-line no-console
          console.warn('Failed to fetch marketing lists', err);
        }
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error('LeadDetailForm error:', err);
        setError('Failed to load lead details: ' + (err?.message || err));
        return;
      }
      if (!lead) {
        setError('No lead found for this ID.');
        return;
      }
      if (!Array.isArray(stages) || !Array.isArray(contacts) || !Array.isArray(salespersons) || !Array.isArray(tags)) {
        setError('Failed to load supporting data for the form.');
        return;
      }
      setForm(lead);
      setStages(stages);
      setContacts(contacts);
      setSalespersons(salespersons);
      setTags(tags);
    })();
  }, [leadId]);

  React.useEffect(() => {
    (async () => {
      const [countriesData, statesData] = await Promise.all([
        fetchCountries(),
        fetchStates(),
      ]);
      setCountries(countriesData);
      setStates(statesData);
    })();
  }, [leadId]);

  const handleChange = (field: string, value: any) => {
    setForm(f => f ? { ...f, [field]: value } : f);
  };

  const handleSave = async () => {
    if (!form) return;
    setAttempted(true);
    const stageId = Array.isArray(form.stage_id) ? form.stage_id[0] : form.stage_id;
    const salespersonId = lockedSalespersonId || (Array.isArray(form.user_id) ? form.user_id[0] : form.user_id);
    if (!form.name || !stageId || !salespersonId) {
      // Keep form visible: do not setError (which would replace form UI with error box)
      setShowToast({msg:'Missing required fields', type:'err'});
      return;
    }
    setSaving(true);
    try {
      // build a payload adapted for Odoo write API
      const getId = (v: any) => {
        if (v === null || v === undefined) return false;
        if (Array.isArray(v)) return v[0];
        if (typeof v === 'object' && v.id) return v.id;
        return v;
      };

      const many2oneFields = ['partner_id','country_id','state_id','stage_id','user_id','campaign_id','medium_id','source_id','company_id','team_id'];
      const payload: any = {};
      // copy simple fields, ensure priority is a string
      const simpleFields = ['name','expected_revenue','probability','priority','email_from','phone','date_deadline','partner_name','contact_name','function','mobile','street','street2','city','zip','website','referred','day_open','day_close'];
      simpleFields.forEach(f => {
        if ((form as any)[f] !== undefined) {
          if (f === 'priority' && (form as any)[f] !== null && (form as any)[f] !== undefined) {
            payload[f] = String((form as any)[f]);
          } else {
            payload[f] = (form as any)[f];
          }
        }
      });
      // handle many2one fields
      many2oneFields.forEach(f => {
        if ((form as any)[f] !== undefined) {
          const id = getId((form as any)[f]);
          payload[f] = id === false ? null : id;
        }
      });
      // handle tags (many2many) - send as command [6,0,[ids]] if we have an array
      if (Array.isArray(form.tag_ids)) {
        const tagIds = (form.tag_ids as any[]).map(t => Array.isArray(t) ? t[0] : (typeof t === 'object' ? t.id : t));
        payload.tag_ids = tagIds.length ? [[6, 0, tagIds]] : [[6,0,[]]];
      }

  console.log('Lead save payload:', payload);
  await leadDetailFormApiService.updateLeadDetail(leadId, payload);
      setShowToast({msg:'Lead saved'});
      onSave();
    } catch (err: any) {
      // eslint-disable-next-line no-console
      console.error('Failed to save lead:', err);
      setError('Failed to save lead: ' + (err?.message || err));
      setShowToast({msg:'Failed to save',type:'err'});
    } finally {
      setSaving(false);
    }
  };

  // Filter states by selected country
  const filteredStates = React.useMemo(() => {
    if (!form?.country_id) return states;
    return states.filter((s: any) => s.country_id && form?.country_id && s.country_id[0] === form.country_id[0]);
  }, [states, form?.country_id]);

  if (error) return <div className="error-box" style={{padding:16,color:'var(--danger)'}}>{error}</div>;
  if (!form) return <div>Loading...</div>;

  // Accessible, editable 0-3 star rating (0 = no priority)
  const renderStars = () => {
    const pr = typeof form.priority === 'number' ? form.priority : Number(form.priority || 0);
    return (
      <div className="rating-stars" data-count={3} role="radiogroup" aria-label="Priority">
        <button
          type="button"
          className={"star" + (pr === 0 ? ' none selected' : ' none')}
          aria-checked={pr === 0}
          role="radio"
          tabIndex={0}
          onClick={() => handleChange('priority', 0)}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleChange('priority', 0); } }}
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
            onClick={() => handleChange('priority', i)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleChange('priority', i); } }}
            aria-label={`${i} star${i > 1 ? 's' : ''}`}
            style={{color: pr >= i ? '#f7b500' : '#bbb', fontSize: 18, cursor: 'pointer', background: 'none', border: 0, padding: 0, marginRight: 4}}
          >★</button>
        ))}
      </div>
    );
  };

  const basicField = (label: string, node: React.ReactNode, required?: boolean, invalid?: boolean) => (
    <div className="form-field">
      <label className={invalid ? 'error' : undefined}>{label}{required && <span className="req">*</span>}{invalid && <span style={{marginLeft:6, fontWeight:500}}>Required</span>}</label>
      {node}
    </div>
  );

  const contactTab = (
    <div className="form-grid">
      {basicField('Company Name', <input value={form.partner_name || ''} onChange={e=>handleChange('partner_name', e.target.value)} />)}
      {basicField('Title',
        <select value={form.function || ''} onChange={e=>handleChange('function', e.target.value || null)}>
          <option value="">--</option>
          {TITLE_OPTIONS.map(o=> <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      {basicField('Contact Name', <input value={form.contact_name || ''} onChange={e=>handleChange('contact_name', e.target.value)} />)}
      {basicField('Mobile', <input value={form.mobile || ''} onChange={e=>handleChange('mobile', e.target.value)} />)}
      {basicField('Street', <input value={form.street || ''} onChange={e=>handleChange('street', e.target.value)} />)}
      {basicField('Street 2', <input value={form.street2 || ''} onChange={e=>handleChange('street2', e.target.value)} />)}
      {basicField('City', <input value={form.city || ''} onChange={e=>handleChange('city', e.target.value)} />)}
      {basicField('State',
        <select
          value={form.state_id ? form.state_id[0] : ''}
          onChange={e=>{
            const val = e.target.value; if(!val){ handleChange('state_id', null); return; }
            const st = filteredStates.find((s:any)=> s.id === Number(val));
            handleChange('state_id', st ? [st.id, st.name]: null);
          }} disabled={!form.country_id}
        >
          <option value="">--</option>
          {filteredStates.map((s:any)=> <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      )}
      {basicField('Zip', <input value={form.zip || ''} onChange={e=>handleChange('zip', e.target.value)} />)}
      {basicField('Country',
        <select
          value={form.country_id ? form.country_id[0] : ''}
          onChange={e=>{ const val = e.target.value; if(!val){ handleChange('country_id', null); handleChange('state_id', null); return; } const c = countries.find((x:any)=> x.id === Number(val)); handleChange('country_id', c ? [c.id,c.name]: null); handleChange('state_id', null); }}
        >
          <option value="">--</option>
          {countries.map((c:any)=> <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}
      {basicField('Website', <input value={form.website || ''} onChange={e=>handleChange('website', e.target.value)} />)}
    </div>
  );

  const marketingTab = (
    <div className="form-grid">
      {basicField('Campaign',
        <select value={form.campaign_id ? form.campaign_id[0] : ''} onChange={e=>{ const v=e.target.value; if(!v){ handleChange('campaign_id', null); return;} const c=campaigns.find((x:any)=> x.id===Number(v)); handleChange('campaign_id', c?[c.id,c.name]:null); }}>
          <option value="">--</option>
          {campaigns.map((c:any)=> <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}
      {basicField('Medium',
        <select value={form.medium_id ? form.medium_id[0] : ''} onChange={e=>{ const v=e.target.value; if(!v){ handleChange('medium_id', null); return;} const m=mediums.find((x:any)=> x.id===Number(v)); handleChange('medium_id', m?[m.id,m.name]:null); }}>
          <option value="">--</option>
          {mediums.map((m:any)=> <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      )}
      {basicField('Source',
        <select value={form.source_id ? form.source_id[0] : ''} onChange={e=>{ const v=e.target.value; if(!v){ handleChange('source_id', null); return;} const s=sources.find((x:any)=> x.id===Number(v)); handleChange('source_id', s?[s.id,s.name]:null); }}>
          <option value="">--</option>
          {sources.map((s:any)=> <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      )}
      {basicField('Referred By', <input value={form.referred || ''} onChange={e=>handleChange('referred', e.target.value)} />)}
    </div>
  );

  const trackingTab = (
    <div className="form-grid">
      {basicField('Company',
        <select value={form.company_id ? form.company_id[0]: ''} onChange={e=>{ const v=e.target.value; if(!v){ handleChange('company_id', null); return;} const c=companies.find((x:any)=> x.id===Number(v)); handleChange('company_id', c?[c.id,c.name]:null); }}>
          <option value="">--</option>
          {companies.map((c:any)=> <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      )}
      {basicField('Sales Team',
        <select value={form.team_id ? form.team_id[0]: ''} onChange={e=>{ const v=e.target.value; if(!v){ handleChange('team_id', null); return;} const t=teams.find((x:any)=> x.id===Number(v)); handleChange('team_id', t?[t.id,t.name]:null); }}>
          <option value="">--</option>
          {teams.map((t:any)=> <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      )}
      {basicField('Days to Assign', <input type="number" value={form.day_open ?? ''} onChange={e=>handleChange('day_open', e.target.value? Number(e.target.value): null)} />)}
      {basicField('Days to Close', <input type="number" value={form.day_close ?? ''} onChange={e=>handleChange('day_close', e.target.value? Number(e.target.value): null)} />)}
    </div>
  );

  const tabContent = activeTab === 'contact' ? contactTab : activeTab === 'marketing' ? marketingTab : trackingTab;

  const tabKeys: ('contact'|'marketing'|'tracking')[] = ['contact','marketing','tracking'];
  const onKeyNav = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
    e.preventDefault();
    const idx = tabKeys.indexOf(activeTab);
    let nextIdx = idx;
    if(e.key==='ArrowRight') nextIdx = (idx+1)%tabKeys.length; else if(e.key==='ArrowLeft') nextIdx = (idx-1+tabKeys.length)%tabKeys.length; else if(e.key==='Home') nextIdx = 0; else if(e.key==='End') nextIdx = tabKeys.length-1;
    setActiveTab(tabKeys[nextIdx]);
    // focus will naturally stay; could move programmatically if needed
  };

  return (
    <div className="panel lead-detail-panel" style={{padding:0}}>
      <div className="lead-detail-scroll">
      <div className="panel__section lead-detail-header">
        <div className="lead-header-breadcrumb" style={{fontSize:14, color:'var(--c-sub)', marginBottom:8}}>
          <span className="lead-header-breadcrumb-link" style={{color:'var(--c-accent)', cursor:'pointer'}}>Leads</span>
          <span style={{margin:'0 8px'}}>&gt;</span>
          <span>{form.name}</span>
        </div>
        <div className="lead-header-title-row" style={{display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:24}}>
          <div style={{display:'flex', flexDirection:'column', gap:4}}>
            <h2 className="panel__title lead-header-title" style={{margin:0, fontSize:24, fontWeight:600, color:'var(--c-text)'}}>{form.name}</h2>
            <span className="lead-header-id" style={{fontSize:12, color:'var(--c-sub)', fontWeight:500}}>Lead ID: {form.id}</span>
          </div>
          <div style={{display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6}}>
            <StageStepper
              stages={stages.map((s:any)=> ({ id:s.id, name:s.name, color:s.color }))}
              value={Array.isArray(form.stage_id)? form.stage_id[0]: form.stage_id}
              onChange={(id)=> handleChange('stage_id', id)}
              compact
              error={attempted && !(Array.isArray(form.stage_id)? form.stage_id[0]: form.stage_id)}
            />
            <span style={{fontSize:11, fontWeight:500, color: (attempted && !(Array.isArray(form.stage_id)? form.stage_id[0]: form.stage_id)) ? 'var(--c-danger,#d93025)':'var(--c-sub)'}}>Stage<span className="req">*</span>{attempted && !(Array.isArray(form.stage_id)? form.stage_id[0]: form.stage_id) && <span style={{marginLeft:6}}>Required</span>}</span>
          </div>
        </div>
      </div>
      <div className="panel__section" style={{padding:'0 24px 0'}}>
        <div className="form-grid">
          {basicField('Lead Name', <input className={attempted && !form.name ? 'error': undefined} value={form.name} onChange={e=>handleChange('name', e.target.value)} aria-invalid={attempted && !form.name} />, true, attempted && !form.name)}
          {basicField('Expected Revenue', <input type="number" value={form.expected_revenue || ''} onChange={e=>handleChange('expected_revenue', e.target.value? Number(e.target.value): null)} />)}
          {basicField('Probability (%)', 
            <input
              type="number"
              min={0}
              max={100}
              value={form.probability ?? ''}
              onChange={e=>{
                const v = e.target.value;
                if (v === '') { handleChange('probability', null); return; }
                let num = Number(v); if (isNaN(num)) num = 0; if (num > 100) num = 100; else if (num < 0) num = 0; handleChange('probability', num);
              }}
              placeholder="0-100"
            />
          )}
          {basicField('Partner',
            <select value={form.partner_id ? form.partner_id[0]: ''} onChange={e=>{ const v=e.target.value; if(!v){ handleChange('partner_id', null); return;} const p=contacts.find((c:any)=> c.id===Number(v)); handleChange('partner_id', p?[p.id, p.complete_name || p.name]: null); handleChange('partner_name', p ? (p.complete_name || p.name): ''); handleChange('phone', p?.phone || form.phone || ''); }}>
              <option value="">--</option>
              {contacts.map((c:any)=> <option key={c.id} value={c.id}>{c.complete_name || c.email || ('#'+c.id)}</option>)}
            </select>
          )}
          {basicField('Phone', <input value={form.phone || ''} onChange={e=>handleChange('phone', e.target.value)} />)}
          {basicField('Tags',
            <MultiSelect
              options={tags.map((t: any) => ({ value: t.id, label: t.name }))}
              value={(form.tag_ids || []).map((t: any) => typeof t === 'object' ? t.id : t)}
              onChange={(selected) => handleChange('tag_ids', selected)}
              placeholder="Select tags"
            />
          )}
          {basicField('Priority', renderStars())}
          {/* Stage stepper moved to header */}
          {basicField('Salesperson', lockedSalespersonId ? (
            <input value={salespersons.find((s:any)=> s.id === lockedSalespersonId)?.name || ''} readOnly />
          ) : (
            <select
              className={attempted && !(Array.isArray(form.user_id)? form.user_id[0]: form.user_id) ? 'error': undefined}
              value={(Array.isArray(form.user_id)? form.user_id[0]: form.user_id) || ''}
              onChange={e=>handleChange('user_id', e.target.value? Number(e.target.value): null)}
              aria-invalid={attempted && !(Array.isArray(form.user_id)? form.user_id[0]: form.user_id)}
            >
              <option value="">--</option>
              {salespersons.map((s:any)=> <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ), true, attempted && !(Array.isArray(form.user_id)? form.user_id[0]: form.user_id))}
          {basicField('Expected Closing', <input type="date" value={form.date_deadline || ''} onChange={e=>handleChange('date_deadline', e.target.value || null)} />)}
        </div>
      </div>
      <div className="panel__section" style={{padding:0}}>
        <div className="crm-tabs-wrapper">
          <nav className="crm-tabs" role="tablist" aria-label="Lead detail tabs">
            {tabKeys.map(key => (
              <button
                key={key}
                role="tab"
                aria-selected={activeTab===key}
                aria-controls={`ld-tab-panel-${key}`}
                id={`ld-tab-${key}`}
                type="button"
                onClick={()=>setActiveTab(key)}
                onKeyDown={onKeyNav}
                className={"crm-tab" + (activeTab===key?' active':'')}
              >{key==='contact' ? 'Contact Information' : key==='marketing' ? 'Marketing' : 'Tracking'}</button>
            ))}
          </nav>
        </div>
        <div className="panel__section" style={{padding:'16px 24px 4px'}} id={`ld-tab-panel-${activeTab}`} role="tabpanel" aria-labelledby={`ld-tab-${activeTab}`}>
          {tabContent}
        </div>
      </div>
      </div>{/* scroll end */}
      <div className="panel-footer" style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:8}}>
        <button className="btn ghost" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
        <button className="btn danger" type="button" disabled={saving || lostLoading} onClick={async ()=>{
          setLostLoading(true); try { const reasons = await lostReasonService.getLostReasons(); setLostReasons(reasons); setLostModalOpen(true);} catch(err:any){ setError('Failed to load lost reasons: '+ (err?.message||err)); } finally { setLostLoading(false);} }}>Mark as Lost</button>
        <button className="btn primary" type="button" disabled={saving} onClick={handleSave}>{saving? 'Saving...':'Save'}</button>
      </div>
      {showToast && (
        <div className={"app-toast" + (showToast.type==='err'? ' error':'')} role="status">{showToast.msg}</div>
      )}
      {lostModalOpen && (
        <MarkLostModal
          visible={lostModalOpen}
          onCancel={()=> setLostModalOpen(false)}
          reasons={lostReasons}
          loading={lostLoading}
          onSubmit={async (lostReasonId, lostFeedback) => {
            if (!form) return;
            setLostLoading(true);
            try {
              await leadDetailFormApiService.markLeadAsLostWithReason(form.id, lostReasonId, lostFeedback);
              setLostModalOpen(false);
              onSave();
            } catch (err: any) {
              if (err && err.response && err.response.data && err.response.data.error && err.response.data.error.data && err.response.data.error.data.message) {
                setError('Failed to mark as lost: ' + err.response.data.error.data.message);
              } else {
                setError('Failed to mark as lost: ' + (err?.message || err));
              }
            } finally { setLostLoading(false);} 
          }}
        />
      )}
    </div>
  );
};

export default LeadDetailForm;
