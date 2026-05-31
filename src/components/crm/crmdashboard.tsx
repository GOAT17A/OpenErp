// fetchUsers not required here
import React, { useState, useEffect } from 'react';
import { Plus, Minus, Clock, Star, X } from 'lucide-react';
import './crmdashboard.css';
import Table from '../common/Table/Table';
import crmApiService, { RawLead as ApiLead, customerApi, Customer, Stage as ApiStage } from '../../services/crmApiService';
import LeadDetailForm from './forms/LeadDetailForm';
import AddLeadForm from './forms/AddLeadForm';
import ScheduleActivityForm from './forms/ScheduleActivityForm';
import activityService from '../../services/activityService';
import { useToast } from '../../contexts/ToastContext';
import { authService } from '../../services/authService';
import dayjs from 'dayjs';

type Lead = {
  id: number;
  name: string;
  expected_revenue: number;
  probability?: number;
  company_name: string;
  tag: string;
  priority: number;
  salesperson: string;
  salesperson_id?: number | string;
  stage: string;
  stage_id?: number; // <-- Added for backend sync and drag-and-drop
  partner_id?: number | string;
  email_from?: string;
  phone?: string;
  expected_closing?: string;
  // Contact Information
  contact_name?: string;
  job_position?: string;
  mobile?: string;
  street?: string;
  street2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  website?: string;
  // Marketing
  campaign?: string;
  medium?: string;
  source?: string;
  referred_by?: string;
  // Tracking
  tracking_company?: string;
  sales_team?: string;
  day_open?: number;
  day_close?: number;
};

type Stage = {
  id: number;
  name: string;
  color: string;
  sequence?: number; // ordering
};

const defaultStages: Stage[] = [
  { id: 1, name: 'New', color: '#2980b9' },
  { id: 2, name: 'Qualified', color: '#27ae60' },
  { id: 3, name: 'Proposition', color: '#f39c12' },
  { id: 4, name: 'Won', color: '#16a085' },
  // 'Lost' stage removed
];
const defaultStageNames = defaultStages.map(s => s.name);

interface CrmDashboardProps {
  leadsOverride?: Lead[];
  isMyPipeline?: boolean;
  // optional: raw API leads (used when parent provides mapped leadsOverride)
  rawLeads?: ApiLead[];
  // compact styling when rendered inside a modal
  inModal?: boolean;
}


// Minimal Tag component with lighter color
const Tag = ({ color = '#eee', style = {}, children }: any) => (
  <span style={{
    background: color,
    color: '#444',
    borderRadius: 6,
    padding: '2px 8px',
    fontSize: 13,
    fontWeight: 500,
    letterSpacing: 0.2,
    opacity: 0.85,
    ...style
  }}>{children}</span>
);
// Minimal Avatar component
const Avatar = ({ size = 32, style = {}, children }: any) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: '50%', background: '#e3eaf3', color: '#2980b9', fontWeight: 700, fontSize: size / 2, ...style }}>{children}</span>
);
// Minimal Rate component (stars)
const Rate = ({ count = 3, value = 0, style = {} }: any) => (
  <span style={{ display: 'inline-flex', gap: 2, ...style }}>{Array.from({ length: count }).map((_, i) => <Star key={i} size={16} fill={i < value ? '#f39c12' : 'none'} color={i < value ? '#f39c12' : '#ccc'} />)}</span>
);
// Minimal Button component
const Button = ({ children, onClick, type = 'button', style = {}, ...props }: any) => (
  <button type={type} onClick={onClick} style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid #2980b9', background: '#fff', color: '#2980b9', cursor: 'pointer', fontWeight: 500, ...style }} {...props}>{children}</button>
);
// Minimal Tooltip (title attribute)
const Tooltip = ({ title, children }: any) => (
  <span title={title}>{children}</span>
);
// Minimal Switch
// (unused) Switch removed
// Minimal Modal (uses native dialog)
const Modal = ({ open, onCancel, onOk, title, children, footer }: any) => (
  open ? (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#0008', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 10, minWidth: 320, maxWidth: 600, padding: 24, position: 'relative' }}>
        <button onClick={onCancel} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
        {title && <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>{title}</div>}
        <div>{children}</div>
        {footer !== undefined ? footer : (
          <div style={{ marginTop: 24, textAlign: 'right' }}>
            {onOk && <Button onClick={onOk} style={{ marginRight: 8 }}>OK</Button>}
            <Button onClick={onCancel}>Cancel</Button>
          </div>
        )}
      </div>
    </div>
  ) : null
);
// Minimal Input
const Input = ({ value, onChange, placeholder, ...props }: any) => (
  <input value={value} onChange={onChange} placeholder={placeholder} style={{ padding: '6px 10px', borderRadius: 5, border: '1px solid #ccc', width: '100%' }} {...props} />
);
// Toast message helpers (uses global ToastContext)
const useMessage = () => {
  const { showError, showSuccess } = useToast();
  return {
    error: (msg: string) => showError('Error', msg),
    success: (msg: string) => showSuccess('Success', msg),
  };
};


const CrmDashboard: React.FC<CrmDashboardProps> = ({ leadsOverride, isMyPipeline, rawLeads: rawLeadsProp, inModal }) => {
  const [stages, setStages] = useState<Stage[]>([...defaultStages]);
  const message = useMessage();
  const [stageDragId, setStageDragId] = useState<number | null>(null);
  const [stageDragOverId, setStageDragOverId] = useState<number | null>(null);
  const [leads, setLeads] = useState<Lead[]>(leadsOverride || []);
  const [contacts, setContacts] = useState<Customer[]>([]);
  // raw api leads (to pass to schedule form for attaching)
  const [rawLeads, setRawLeads] = useState<ApiLead[]>([]);
  const [activityTypes, setActivityTypes] = useState<any[]>([]);
  const [activityUsers, setActivityUsers] = useState<any[]>([]);
  const [view, setView] = useState<'kanban' | 'table'>('kanban');
  // global loading flags per module
  const [loadingStages, setLoadingStages] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadingActivityMeta, setLoadingActivityMeta] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  // refresh button loading state for UX feedback
  // salespersons handled elsewhere if needed
  const [folded, setFolded] = useState<number[]>([]);
  const [addStageVisible, setAddStageVisible] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [showAddLead, setShowAddLead] = useState(false);
  const [leadDetail, setLeadDetail] = useState<Lead | null>(null);
  const [scheduleVisible, setScheduleVisible] = useState(false);
  const [scheduleLeadId, setScheduleLeadId] = useState<number | null>(null);
  // add lead modal visibility

  // Always fetch stages on mount (even when leadsOverride provided) so My Pipeline shares same ordering
  useEffect(() => {
    (async () => {
      try {
        setLoadingStages(true);
        const apiStages: ApiStage[] = await crmApiService.getStages();
        if (Array.isArray(apiStages) && apiStages.length) {
          setStages(prev => {
            const colorPalette = ['#2980b9','#27ae60','#f39c12','#16a085','#8e44ad','#c0392b','#2c3e50'];
            return apiStages
              .sort((a,b)=> (a.sequence||0)-(b.sequence||0) || a.id-b.id)
              .map((s, idx) => {
                const existing = prev.find(p=>p.id===s.id) || defaultStages.find(p=>p.id===s.id);
                return { id: s.id, name: s.name, sequence: s.sequence, color: existing?.color || colorPalette[idx % colorPalette.length] };
              });
          });
        }
      } catch (e) {
        // ignore stage fetch errors (keep defaults)
      } finally {
        setLoadingStages(false);
      }
    })();
  }, []);

  const refreshData = React.useCallback(async () => {
    try {
      setLoadingLeads(true);
      // Fetch raw leads
      const apiLeads: ApiLead[] = await crmApiService.getLeads();
      setRawLeads(apiLeads || []);

      // Collect all tag IDs that are numbers (not [id, name])
      const tagIdSet = new Set<number>();
      apiLeads.forEach((r) => {
        if (Array.isArray(r.tag_ids)) {
          r.tag_ids.forEach((t) => {
            if (typeof t === 'number') tagIdSet.add(t);
          });
        }
      });

      // Fetch tag names if needed
      let tagMap: Record<number, string> = {};
      if (tagIdSet.size > 0) {
        const tagIds = Array.from(tagIdSet);
        const tags = await crmApiService.getTagsByIds(tagIds);
        tags.forEach((t: any) => { tagMap[t.id] = t.name; });
      }

      // Map leads for UI
      const mappedLeads: Lead[] = apiLeads.map(l => {
        let starCount = 0;
        if (l.priority === '1') starCount = 1;
        else if (l.priority === '2') starCount = 2;
        else if (l.priority === '3') starCount = 3;
        // tag_ids: can be [id, name] or just id
        let tagNames: string[] = [];
        if (Array.isArray(l.tag_ids)) {
          tagNames = l.tag_ids.map(t => Array.isArray(t) ? t[1] : (tagMap[t as number] || ''));
        }
        return {
          id: l.id,
          name: l.name,
          expected_revenue: l.expected_revenue || 0,
          company_name: l.partner_name || (Array.isArray(l.partner_id) ? l.partner_id[1] : ''),
          tag: tagNames.length > 0 ? tagNames.join(', ') : '',
          priority: starCount,
          salesperson: l.user_id && Array.isArray(l.user_id) ? l.user_id[1] : '',
          stage: stages.find(s => s.id === (Array.isArray(l.stage_id) ? l.stage_id[0] : l.stage_id))?.name || defaultStages.find(s => s.id === (Array.isArray(l.stage_id) ? l.stage_id[0] : l.stage_id))?.name || '',
          contact_name: l.contact_name || '',
          email_from: l.email_from || '',
        };
      });
      setLeads(mappedLeads);
    } catch (err) {
      // ignore
    } finally {
      setLoadingLeads(false);
    }
  }, [stages]);

  // Refresh button removed; direct refresh happens on key actions (add/edit)

  // Fetch leads and contacts
  useEffect(() => {
    if (leadsOverride) {
      // Normalize stage names when provided via override so Kanban buckets populate
      const normalized = (leadsOverride || []).map(l => {
        const stageName = l.stage && l.stage.trim().length > 0
          ? l.stage
          : (l.stage_id ? (stages.find(s => s.id === l.stage_id)?.name || defaultStages.find(s => s.id === l.stage_id)?.name || '') : '');
        return { ...l, stage: stageName };
      });
      setLeads(normalized);
      // if parent passed raw leads (API shape), use them for attach-to list
      if (rawLeadsProp && Array.isArray(rawLeadsProp)) setRawLeads(rawLeadsProp);
      // still load activity metadata for the form
      (async () => {
        try {
          setLoadingActivityMeta(true);
          const [types, users] = await Promise.all([activityService.getActivityTypes(), activityService.getUsers()]);
          setActivityTypes(types || []);
          setActivityUsers(users || []);
        } catch (e) {
          // ignore
        } finally {
          setLoadingActivityMeta(false);
        }
      })();
      return;
    }

    // initial load: refresh leads and load activity metadata
    (async () => {
      await refreshData();
      try {
        setLoadingActivityMeta(true);
        const [types, users] = await Promise.all([activityService.getActivityTypes(), activityService.getUsers()]);
        setActivityTypes(types || []);
        setActivityUsers(users || []);
      } catch (e) {
        // ignore
      } finally {
        setLoadingActivityMeta(false);
      }
    })();
  }, [stages, leadsOverride, rawLeadsProp]);

  // Independent contacts fetch so AddLeadForm gets data even when leadsOverride is set (My Pipeline scenario)
  useEffect(() => {
    (async () => {
      try {
        setLoadingContacts(true);
        const data = await customerApi.getCustomers();
        setContacts(data || []);
      } catch (err) {
        // ignore
      } finally {
        setLoadingContacts(false);
      }
    })();
  }, []);

  // Add Stage (with backend call)
  const handleAddStage = async () => {
    if (newStageName.trim()) {
      try {
        const newId = await crmApiService.createStage({ name: newStageName });
        const maxSeq = stages.reduce((m,s)=> s.sequence && s.sequence>m ? s.sequence : m, 0) || stages.length;
        const newStage = { id: newId, name: newStageName, color: '#2980b9', sequence: maxSeq + 1 };
        setStages(prev => [...prev, newStage]);
        setNewStageName('');
        setAddStageVisible(false);
      } catch (err) {}
    }
  };

  // Delete Stage (only for user-added stages)
  const handleDeleteStage = async (stageId: number) => {
    try {
      await crmApiService.deleteStage(stageId);
      setStages(stages.filter(s => s.id !== stageId));
    } catch (err) {}
  };

  // Stage drag handlers
  const onStageDragStart = (e: React.DragEvent, stageId: number) => {
    setStageDragId(stageId);
    e.dataTransfer.effectAllowed = 'move';
  };
  const onStageDragOver = (e: React.DragEvent, overId: number) => {
    e.preventDefault();
    if (overId !== stageDragOverId) setStageDragOverId(overId);
  };
  const onStageDrop = async (e: React.DragEvent, overId: number) => {
    e.preventDefault();
    if (stageDragId == null) return;
    if (overId === stageDragId) { setStageDragId(null); setStageDragOverId(null); return; }
    const prevSnapshot = [...stages];
    // Build new order
    const working = [...stages];
    const fromIdx = working.findIndex(s=>s.id===stageDragId);
    const toIdx = working.findIndex(s=>s.id===overId);
    if (fromIdx === -1 || toIdx === -1) { setStageDragId(null); setStageDragOverId(null); return; }
    const [moved] = working.splice(fromIdx,1);
    working.splice(toIdx,0,moved);
    // Assign spaced sequences (increments of 10 like Odoo default) starting at 10
    const updated = working.map((s,i)=> ({...s, sequence: (i+1)*10}));
    setStages(updated);
    try {
      await crmApiService.updateStageSequences(updated);
    } catch (err) {
      // rollback
      setStages(prevSnapshot);
      message.error('Failed to reorder stages');
    }
    setStageDragId(null);
    setStageDragOverId(null);
  };

  // Add Lead handled by AddLeadForm component

  // Fold/unfold stage
  const handleFold = (id: number) => {
    setFolded(folded.includes(id) ? folded.filter(f => f !== id) : [...folded, id]);
  };

  // Kanban columns
  const getLeadsByStage = (stageName: string) => leads.filter(l => l.stage === stageName);
  const getStageRevenue = (stageName: string) => getLeadsByStage(stageName).reduce((sum, l) => sum + l.expected_revenue, 0);

  // Drag and drop handlers
  const [draggedLeadId, setDraggedLeadId] = useState<number | null>(null);
  const [dragOverStageId, setDragOverStageId] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, leadId: number) => {
    setDraggedLeadId(leadId);
    const target = e.currentTarget as HTMLElement;
    target.classList.add('dragging');
    // Improve default ghost image clarity
    try {
      const clone = target.cloneNode(true) as HTMLElement;
      clone.style.position = 'absolute';
      clone.style.top = '-9999px';
      clone.style.left = '-9999px';
      clone.style.width = target.offsetWidth + 'px';
      clone.style.pointerEvents = 'none';
      clone.classList.add('drag-image');
      document.body.appendChild(clone);
      // Center horizontally, slight vertical offset
      e.dataTransfer.setDragImage(clone, Math.min(180, target.offsetWidth / 2), 24);
      // Remove after drag image snapshot
      setTimeout(() => {
        if (clone && clone.parentNode) clone.parentNode.removeChild(clone);
      }, 0);
    } catch (err) {
      // ignore if setDragImage not supported
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const target = e.currentTarget as HTMLElement;
    target.classList.remove('dragging');
    setDraggedLeadId(null);
    setDragOverStageId(null);
  };

  const handleDragOver = (e: React.DragEvent, stageId?: number) => {
    e.preventDefault();
    if (typeof stageId === 'number' && dragOverStageId !== stageId) {
      setDragOverStageId(stageId);
    }
  };

  const handleDrop = async (stage: Stage) => {
    if (draggedLeadId == null) return;
    const lead = leads.find(l => l.id === draggedLeadId);
    if (!lead || lead.stage_id === stage.id) {
      setDragOverStageId(null);
      return;
    }
    try {
      await crmApiService.updateLead(lead.id, { stage_id: stage.id });
      setLeads(leads => leads.map(l => l.id === lead.id ? { ...l, stage_id: stage.id, stage: stage.name } : l));
    } catch (err) {}
    setDraggedLeadId(null);
    setDragOverStageId(null);
  };

  // Table columns
  const columns = [
    { key: 'name', title: 'Opportunity' },
    { key: 'contact_name', title: 'Contact Name' },
    { key: 'email_from', title: 'Email', render: (row: Lead) => row.email_from || '' },
    { key: 'priority', title: 'Priority', render: (row: Lead) => <Rate count={3} value={row.priority} disabled allowClear={false} /> },
    { key: 'salesperson', title: 'Salesperson', render: (row: Lead) => (
        <span style={{ display:'flex', alignItems:'center', gap:8 }}>
          <Avatar>{row.salesperson ? row.salesperson[0] : '?'}</Avatar>
          <span style={{ fontWeight:500 }}>{row.salesperson || ''}</span>
        </span>
      ) },
    { key: 'expected_revenue', title: 'Expected Revenue', render: (row: Lead) => `S$ ${row.expected_revenue.toLocaleString()}` },
    { key: 'stage', title: 'Stage' },
    { key: 'activity', title: 'Activity', render: (row: Lead) => (
      <Tooltip title="Schedule Activity">
        <Clock size={18} style={{ cursor:'pointer' }} onClick={(e: React.MouseEvent) => { e.stopPropagation(); setScheduleLeadId(row.id); setScheduleVisible(true); }} />
      </Tooltip>
    ) }
  ];

  // dynamic viewport height css variable for mobile & responsive stage body height
  useEffect(() => {
    const setVh = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    setVh();
    window.addEventListener('resize', setVh);
    return () => window.removeEventListener('resize', setVh);
  }, []);

  const isLoadingAny = loadingStages || loadingLeads || loadingActivityMeta || loadingContacts;

  return (
    <div className={`crm-pipeline-root ${inModal ? 'in-modal' : ''}`}>
      <div className={`crm-pipeline-surface ${inModal ? 'in-modal' : ''}`} style={{ position: 'relative' }}>
  {isLoadingAny && <div className="dashboard__loading">Loading...</div>}
        <div className={`crm-pipeline-header ${inModal ? 'in-modal' : ''}`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{
              fontSize: inModal ? 28 : 38,
              fontWeight: 800,
              color: '#222',
              letterSpacing: 1,
              lineHeight: 1.1,
              fontFamily: 'Segoe UI',
              textShadow: '0 2px 12px #e6e6e6',
              background: 'linear-gradient(90deg, #2980b9 0%, #27ae60 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block',
            }}>
              {isMyPipeline ? 'My Pipeline' : 'Pipeline'}
            </span>
            <span style={{
              fontSize: inModal ? 14 : 16,
              color: '#888',
              fontWeight: 400,
              marginLeft: inModal ? 4 : 8,
              marginTop: inModal ? 4 : 8,
              letterSpacing: 0.5,
            }}>
              {isMyPipeline ? 'Your Opportunities' : 'CRM Dashboard'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="view-switch" role="group" aria-label="Toggle view mode">
              <button
                type="button"
                className={view === 'kanban' ? 'vs-btn active' : 'vs-btn'}
                onClick={() => setView('kanban')}
                aria-pressed={view === 'kanban'}
                title="Kanban view"
              >▦</button>
              <button
                type="button"
                className={view === 'table' ? 'vs-btn active' : 'vs-btn'}
                onClick={() => setView('table')}
                aria-pressed={view === 'table'}
                title="Table view"
              >☰</button>
            </div>
            {/* Refresh button removed as requested */}
            <Button
              onClick={() => setAddStageVisible(true)}
              style={{
                background: '#f4f8fb',
                color: '#2980b9',
                border: '1.5px solid #2980b9',
                fontWeight: 600,
                marginRight: 10,
                fontSize: 15,
                boxShadow: '0 2px 8px #e6e6e6',
                transition: 'background 0.2s, color 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
              onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => (e.currentTarget.style.background = '#eaf3fa')}
              onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => (e.currentTarget.style.background = '#f4f8fb')}
            >
              <Plus size={18} style={{ marginRight: 4 }} /> Add Stage
            </Button>
            <Button
              onClick={() => setShowAddLead(true)}
              style={{
                background: '#2980b9',
                color: '#fff',
                border: '1.5px solid #2980b9',
                fontWeight: 600,
                fontSize: 15,
                boxShadow: '0 2px 8px #e6e6e6',
                transition: 'background 0.2s, color 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
              onMouseOver={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.currentTarget.style.background = '#2266a5';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseOut={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.currentTarget.style.background = '#2980b9';
                e.currentTarget.style.color = '#fff';
              }}
            >
              <Plus size={18} style={{ marginRight: 4 }} /> Add Lead
            </Button>
          </div>
        </div>
        {view === 'kanban' ? (
          <div className={`crm-stages-scroll ${inModal ? 'in-modal' : ''}`}>
            {stages.sort((a,b)=> (a.sequence||0)-(b.sequence||0) || a.id-b.id).map(stage => {
              const leadsInStage = getLeadsByStage(stage.name);
              const totalRevenue = getStageRevenue(stage.name);
              const isFolded = folded.includes(stage.id);
              const isUserStage = !defaultStageNames.includes(stage.name);
              const stageExtraClass = leadsInStage.length === 0 ? ' empty' : '';
              return (
                <div
                  key={stage.id}
                  className={`crm-stage${stageExtraClass} ${isFolded ? 'folded' : ''} ${dragOverStageId === stage.id ? 'drag-target' : ''}`}
                  style={{
                    minWidth: isFolded ? 110 : undefined,
                    border: dragOverStageId === stage.id ? `2px solid ${stage.color}AA` : undefined,
                    boxShadow: dragOverStageId === stage.id ? '0 0 0 2px #2980b9 inset, 0 6px 18px rgba(41,128,185,0.18)' : undefined,
                    opacity: stageDragId === stage.id ? 0.4 : undefined,
                  }}
                  // Lead drop region
                  onDragOver={(e) => handleDragOver(e, stage.id)}
                  onDragEnter={(e) => handleDragOver(e, stage.id)}
                  onDragLeave={() => setDragOverStageId(prev => (prev === stage.id ? null : prev))}
                  onDrop={() => handleDrop(stage)}
                  // Stage drag for reordering (draggable on header area only to avoid conflict with lead drag)
                  draggable
                  onDragStart={(e)=> onStageDragStart(e, stage.id)}
                  onDragOverCapture={(e)=> onStageDragOver(e, stage.id)}
                  onDropCapture={(e)=> onStageDrop(e, stage.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isFolded ? 0 : 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ background: stage.color, color: '#fff', padding: '8px 14px', borderRadius: 8, fontWeight: 600, fontSize: 15, boxShadow: '0 2px 8px #e6e6e6' }}>{stage.name}</div>
                      {!isFolded && <div style={{ color: '#222', fontSize: 15, fontWeight: 700 }}>S$ {totalRevenue.toLocaleString()}</div>}
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span onClick={() => handleFold(stage.id)} style={{ cursor: 'pointer', fontSize: 18 }}>
                        {isFolded ? <Plus size={16} /> : <Minus size={16} />}
                      </span>
                      {isUserStage && (
                        <Button
                          type="text"
                          danger
                          size="small"
                          style={{ marginLeft: 4 }}
                          onClick={() => handleDeleteStage(stage.id)}
                        >
                          Delete
                        </Button>
                      )}
                    </div>
                  </div>
                  {!isFolded && (
                    <div
                      className={`kanban-stage-leads ${inModal ? 'in-modal' : ''}`}
                      style={{
                        marginTop: 8,
                        height: inModal ? 'calc(78vh - 160px)' : undefined,
                      }}
                    >
                      {leadsInStage.map(lead => (
                        <div
                          key={lead.id}
                          style={{
                            background: '#fff',
                            border: '1.5px solid #e3eaf3',
                            marginBottom: 16,
                            padding: 16,
                            borderRadius: 11,
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px #e6e6e6',
                            transition: 'box-shadow 0.2s',
                          }}
                          className={draggedLeadId === lead.id ? 'kanban-lead-card dragging-source' : 'kanban-lead-card'}
                          onClick={() => setLeadDetail(lead)}
                          draggable
                          onDragStart={(e) => handleDragStart(e, lead.id)}
                          onDragEnd={handleDragEnd}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontWeight: 700, fontSize: 17 }}>{lead.name}</div>
                            <Tooltip title="Schedule Activity">
                              <Clock size={18} style={{ cursor: 'pointer' }} onClick={(e: React.MouseEvent) => { e.stopPropagation(); setScheduleLeadId(lead.id); setScheduleVisible(true); }} />
                            </Tooltip>
                          </div>
                          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ color: '#333', fontWeight: 700, fontSize: 15 }}>S$ {lead.expected_revenue.toLocaleString()}</div>
                              <div style={{ marginTop: 6, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                                {lead.tag && lead.tag.split(',').map((t: string, idx: number) => (
                                  <Tag key={idx}>{t.trim()}</Tag>
                                ))}
                                <span style={{ color: '#888', fontSize: 13 }}>{lead.company_name}</span>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                              <Avatar size={32} style={{ fontSize: 15 }}>{lead.salesperson[0]}</Avatar>
                              <Rate count={3} value={lead.priority} disabled style={{ fontSize: 18 }} allowClear={false} />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <Table
            data={leads}
            columns={columns}
            rowKey={(row: Lead) => row.id}
            onRowClick={(row: Lead) => setLeadDetail(row)}
          />
        )}
      </div>
      {/* Add Stage Modal */}
      <Modal
        title="Add New Stage"
        open={addStageVisible}
        onCancel={() => setAddStageVisible(false)}
        onOk={handleAddStage}
      >
        <Input
          placeholder="Stage Name"
          value={newStageName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewStageName(e.target.value)}
        />
      </Modal>
      {/* Add Lead Modal (extracted) */}
      <AddLeadForm
        visible={showAddLead}
        onCancel={() => setShowAddLead(false)}
        onSaved={() => {
          setShowAddLead(false);
          refreshData();
        }}
        stages={stages}
        contacts={contacts}
        lockedSalespersonId={isMyPipeline ? (authService.getCurrentUser()?.id ? Number(authService.getCurrentUser()!.id) : undefined) : undefined}
      />
      {/* Lead Detail Modal (Popup) */}
      {!!leadDetail && (
        <div className="app-modal-overlay" role="dialog" aria-modal="true">
          <div className="app-modal app-form-panel large">
            <LeadDetailForm
              leadId={leadDetail.id}
              onSave={() => {
                setLeadDetail(null);
                refreshData();
              }}
              onCancel={() => setLeadDetail(null)}
              lockedSalespersonId={isMyPipeline ? (authService.getCurrentUser()?.id ? Number(authService.getCurrentUser()!.id) : undefined) : undefined}
            />
          </div>
        </div>
      )}
      {/* Schedule Activity Modal - uses shared ScheduleActivityForm */}
      <ScheduleActivityForm
        visible={scheduleVisible}
        onCancel={() => { setScheduleVisible(false); setScheduleLeadId(null); }}
        types={activityTypes}
        users={activityUsers}
        leads={rawLeads}
        initialLeadId={scheduleLeadId}
  onSchedule={async (values: any) => {
          const attachedLeadId = values.attach_to_lead || scheduleLeadId;
          if (!attachedLeadId) { message.error('Select a lead to attach'); return; }
          if (!values.activity_type_id) { message.error('Activity Type required'); return; }
          const deadline = dayjs(values.date_deadline).format('YYYY-MM-DD');
          // Build wizard values similar to Odoo form
          const userIdNum = Number(values.activity_user_id ? Number(values.activity_user_id) : (authService.getCurrentUser()?.id || 0));
          try {
            // Build wizard values and context like Odoo
            const wizardVals = {
              plan_id: false,
              plan_date: false,
              plan_on_demand_user_id: userIdNum,
              activity_type_id: Number(values.activity_type_id),
              summary: values.summary || '',
              date_deadline: deadline,
              activity_user_id: userIdNum,
              note: values.note || false,
            };
            const context = {
              lang: 'en_US',
              tz: 'Asia/Singapore',
              uid: (authService.getCurrentUser()?.id ? Number(authService.getCurrentUser()!.id) : userIdNum),
              allowed_company_ids: [1],
              active_model: 'crm.lead',
              active_ids: [Number(attachedLeadId)],
              active_id: Number(attachedLeadId),
            };
            const specification = {
              activity_category: {}, chaining_type: {}, company_id: { fields: {} }, has_error: {}, plan_has_user_on_demand: {},
              res_ids: {}, plan_available_ids: {}, department_id: { fields: {} }, plan_id: { fields: { display_name: {} } }, plan_date: {},
              plan_on_demand_user_id: { fields: { display_name: {} } }, plan_summary: {}, res_model: {}, activity_type_id: { fields: { display_name: {} } },
              summary: {}, date_deadline: {}, activity_user_id: { fields: { display_name: {} } }, note: {}, error: {},
            } as Record<string, any>;
            const webSaveResult = await activityService.wizardWebSave(wizardVals, context, specification);
            let wizardId: number | null = null;
            if (Array.isArray(webSaveResult)) wizardId = webSaveResult[0]?.id ?? null;
            else if (webSaveResult && typeof webSaveResult === 'object') wizardId = webSaveResult.id ?? null;
            else if (typeof webSaveResult === 'number') wizardId = webSaveResult;
            if (!wizardId) throw new Error('Failed to create schedule wizard');
            await activityService.wizardActionSchedule(wizardId, context);
            // create mirror calendar event so it appears in Odoo calendar
            try {
              const startISO = dayjs(deadline).hour(9).minute(0).second(0).format('YYYY-MM-DD HH:mm:ss');
              const calUserId = Number(values.activity_user_id ? Number(values.activity_user_id) : (authService.getCurrentUser()?.id || 0));
              await activityService.createCalendarEvent({
                name: values.summary || 'Scheduled Activity',
                start: startISO,
                stop: dayjs(startISO).add(30, 'minute').format('YYYY-MM-DD HH:mm:ss'),
                user_id: calUserId,
                res_model: 'crm.lead',
                res_id: Number(attachedLeadId)
              });
            } catch (calErr) {
              console.warn('Calendar event creation failed (non-blocking):', calErr);
            }
            await refreshData();
            message.success('Activity scheduled');
            // Additional done / schedule next flows could reuse wizard variant methods if needed
            setScheduleVisible(false);
            setScheduleLeadId(null);
          } catch (err: any) {
            console.error('[Pipeline scheduleActivityWeb] error', err);
            const wizardMsg = (err?.wizardError?.message) ? ` Wizard: ${err.wizardError.message}` : '';
            const fallbackMsg = (err?.fallbackError?.message) ? ` Fallback: ${err.fallbackError.message}` : '';
            message.error((err?.message || 'Failed to schedule activity') + wizardMsg + fallbackMsg);
          }
        }}
      />
    </div>
  );
};

export default CrmDashboard;
