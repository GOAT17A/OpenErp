import React, { useEffect, useMemo, useState } from 'react';
import ScheduleActivityForm from './forms/ScheduleActivityForm';
import EditActivityModal from './forms/EditActivityModal';
import dayjs from 'dayjs';
import activityService from '../../services/activityService';
import { authService } from '../../services/authService';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import crmApiService from '../../services/crmApiService';
import './MyActivities.scss';
import { useToast } from '../../contexts/ToastContext';

// Minimal Button (copied from crmdashboard)
const Button = ({ children, onClick, type = 'button', style = {}, ...props }: any) => (
  <button type={type} onClick={onClick} style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid #2980b9', background: '#fff', color: '#2980b9', cursor: 'pointer', fontWeight: 500, ...style }} {...props}>{children}</button>
);

// FullCalendar is imported via ES modules above; ensure packages are installed to render the calendar.
const MyActivities: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedActivity, setSelectedActivity] = useState<any | null>(null);
  const [types, setTypes] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  // legacy legends (kept empty – replaced by dynamic maps)
  const [hoverInfo, setHoverInfo] = useState<{
    x: number; y: number;
    summary: string;
    typeName?: string;
    leadName?: string;
    salesperson?: string;
    dueDate?: string;
    state?: string;
  } | null>(null);
  const [groupMode, setGroupMode] = useState<'customer' | 'salesperson' | 'none'>('customer');
  const [hiddenFilter, setHiddenFilter] = useState<Set<string>>(new Set());
  const [legendOpen] = useState(false); // mobile toggle (future use for mobile toggle)
  const [loading, setLoading] = useState(false);

  // follow cursor while tooltip is active
  useEffect(() => {
    if (!hoverInfo) return;
    const handler = (e: MouseEvent) => {
      setHoverInfo((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : prev));
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, [hoverInfo]);
  // form is handled inside ScheduleActivityForm

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const user = authService.getCurrentUser();
        const userId = user ? Number(user.id) : undefined;
        if (!userId) {
          // no logged-in user, nothing to show
          setTypes([]);
          setUsers([]);
          setActivities([]);
          setLeads([]);
          return;
        }
        const [t, u, a, leadsResp] = await Promise.all([
          activityService.getActivityTypes(),
          activityService.getUsers(),
          activityService.getActivities(userId), // pass userId to scope activities
          crmApiService.getLeadsByUser(userId),
        ]);
        setTypes(t);
        setUsers(u);
        // Only show activities for the user that are related to leads
        const leadActivities = (a || []).filter((act: any) => act.res_model === 'crm.lead');
        setActivities(leadActivities);
        setLeads(leadsResp || []);

  // legacy legend arrays removed; dynamic maps compute counts
      } catch (err: any) {
        // eslint-disable-next-line no-console
        console.error('Failed loading activities data', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  // schedule handled by ScheduleActivityForm

  // Palette for category coloring
  const palette = ['#1e88e5', '#8e24aa', '#fb8c00', '#43a047', '#e53935', '#3949ab', '#00acc1', '#6d4c41', '#f4511e', '#7cb342'];

  // Build maps for customers & salespersons with counts
  const customerMap = useMemo(() => {
    const map: Record<string, { id: string; name: string; count: number } > = {};
    leads.forEach((l: any) => {
      const id = l.partner_name || `lead-${l.id}`;
      const name = l.partner_name || `Customer ${l.id}`;
      if (!map[id]) map[id] = { id, name, count: 0 };
    });
    activities.forEach((a: any) => {
      const lead = leads.find((l: any) => Number(l.id) === Number(a.res_id));
      if (!lead) return;
      const key = lead.partner_name || `lead-${lead.id}`;
      if (map[key]) map[key].count += 1;
    });
    return map;
  }, [leads, activities]);

  const salespersonMap = useMemo(() => {
    const map: Record<string, { id: string; name: string; count: number }> = {};
    leads.forEach((l: any) => {
      const id = l.user_id ? (Array.isArray(l.user_id) ? l.user_id[0] : l.user_id) : null;
      const name = l.user_id && Array.isArray(l.user_id) ? l.user_id[1] : (l.user_id || '');
      if (!id) return;
      if (!map[id]) map[id] = { id: String(id), name: name || `User ${id}`, count: 0 };
    });
    activities.forEach((a: any) => {
      const lead = leads.find((l: any) => Number(l.id) === Number(a.res_id));
      if (!lead) return;
      const id = lead.user_id ? (Array.isArray(lead.user_id) ? lead.user_id[0] : lead.user_id) : null;
      if (!id) return;
      if (map[id]) map[id].count += 1;
    });
    return map;
  }, [leads, activities]);

  // Sorted array of active legend items for current grouping
  const legendItems = useMemo(() => {
    if (groupMode === 'customer') return Object.values(customerMap).sort((a,b) => b.count - a.count);
    if (groupMode === 'salesperson') return Object.values(salespersonMap).sort((a,b) => b.count - a.count);
    return [];
  }, [groupMode, customerMap, salespersonMap]);

  // Color assignment stable by index
  const colorForKey = (key: string) => {
    const keys = legendItems.map(i => i.id);
    const idx = keys.indexOf(key);
    return palette[idx % palette.length];
  };

  const toggleFilter = (id: string) => {
    setHiddenFilter(prev => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };


  const events = useMemo(() => {
    const mapped = activities.map((it) => {
      const lead = leads.find((l: any) => Number(l.id) === Number(it.res_id));
      const customerKey = lead ? (lead.partner_name || `lead-${lead.id}`) : undefined;
      const salespersonId = lead ? (lead.user_id ? (Array.isArray(lead.user_id) ? lead.user_id[0] : lead.user_id) : undefined) : undefined;
      const salespersonName = lead && lead.user_id && Array.isArray(lead.user_id) ? lead.user_id[1] : undefined;
      const groupingKey = groupMode === 'customer' ? customerKey : groupMode === 'salesperson' ? String(salespersonId) : undefined;
      if (groupingKey && hiddenFilter.has(String(groupingKey))) return null; // filtered out
      const eventColor = groupingKey ? colorForKey(String(groupingKey)) : '#1e88e5';
      const typeName = it.activity_type_id ? (Array.isArray(it.activity_type_id) ? it.activity_type_id[1] : it.activity_type_id) : 'Activity';
      const title = it.summary || typeName;
      return {
        title,
        start: it.date_deadline,
        id: it.id,
        backgroundColor: eventColor,
        borderColor: eventColor,
        extendedProps: {
          summary: title,
          typeName,
          leadName: lead ? lead.name : undefined,
            salesperson: salespersonName,
          dueDate: it.date_deadline,
          state: it.state || (it.done ? 'done' : undefined),
          groupingKey,
          groupMode,
        },
      };
    });
    return mapped.filter((e): e is any => Boolean(e));
  }, [activities, leads, groupMode, hiddenFilter, legendItems]);

  const toast = useToast();
  return (
    <div className="my-activities">
      <div className="my-activities__header">
        <h2 className="my-activities__title">My Activities</h2>
        <div className="my-activities__actions">
          <div className="my-activities__group-switch" role="tablist" aria-label="Group events by">
            <button type="button" role="tab" aria-selected={groupMode==='customer'} className={groupMode === 'customer' ? 'active' : ''} onClick={() => setGroupMode('customer')}>Customers</button>
            <button type="button" role="tab" aria-selected={groupMode==='salesperson'} className={groupMode === 'salesperson' ? 'active' : ''} onClick={() => setGroupMode('salesperson')}>Salespersons</button>
            <button type="button" role="tab" aria-selected={groupMode==='none'} className={groupMode === 'none' ? 'active' : ''} onClick={() => setGroupMode('none')}>None</button>
          </div>
          <Button type="button" onClick={openModal}>Schedule Activity</Button>
        </div>
      </div>

      <div className={`my-activities__body ${legendOpen ? 'legend-open' : ''}`}>
        {loading && <div className="dashboard__loading">Loading...</div>}
        <div className="my-activities__calendar">
          <FullCalendar
            plugins={[dayGridPlugin]}
            initialView="dayGridMonth"
            events={events}
            eventClick={(info: any) => {
              const actId = info.event.id;
              const act = activities.find(a => String(a.id) === String(actId));
              if (act) {
                setSelectedActivity(act);
                setEditModalOpen(true);
              }
            }}
            eventMouseEnter={(info: any) => {
              try {
                const props = info.event.extendedProps || {};
                const summary = props.summary || info.event.title;
                (info.el as HTMLElement).setAttribute('title', summary);
                const evt = info.jsEvent as MouseEvent;
                setHoverInfo({
                  x: evt.clientX,
                  y: evt.clientY,
                  summary: summary,
                  typeName: props.typeName,
                  leadName: props.leadName,
                  salesperson: props.salesperson,
                  dueDate: props.dueDate,
                  state: props.state,
                });
              } catch (_) {/* ignore */}
            }}
            eventMouseLeave={() => setHoverInfo(null)}
          />
        </div>
        <aside className="my-activities__legend" aria-label="Activity filters">
          {groupMode !== 'none' && (
            <>
              <div className="legend__header">
                <span>{groupMode === 'customer' ? 'Customers' : 'Salespersons'} ({legendItems.length})</span>
              </div>
              <div className="legend__items">
                {legendItems.map((item) => {
                  const color = colorForKey(item.id);
                  const hidden = hiddenFilter.has(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`legend-item ${hidden ? 'legend-item--hidden' : ''}`}
                      onClick={() => toggleFilter(item.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') toggleFilter(item.id); }}
                    >
                      <span className="legend-item__dot" style={{ background: color }} />
                      <span className="legend-item__label" title={item.name}>{item.name}</span>
                      <span className="legend-item__count">{item.count}</span>
                    </div>
                  );
                })}
                {!legendItems.length && <div className="legend__empty">No grouping selected</div>}
              </div>
            </>
          )}
          {groupMode === 'none' && (
            <div className="legend__empty">Grouping disabled – switch above to filter.</div>
          )}
        </aside>
      </div>

      <ScheduleActivityForm
        visible={modalOpen}
        onCancel={closeModal}
        types={types}
        users={users}
        leads={leads}
        defaultActivityUserId={(() => { const u = authService.getCurrentUser(); return u ? Number(u.id) : undefined; })()}
        onSchedule={async (values: any) => {
          try {
            const attachedLeadId = values.attach_to_lead;
            if (!attachedLeadId) { toast.showError('Error', 'Please select a lead'); return; }
            const userId = values.activity_user_id
              ? Number(values.activity_user_id)
              : (authService.getCurrentUser()?.id ? Number(authService.getCurrentUser()!.id) : undefined);
            if (!userId) { toast.showError('Error', 'Missing activity user'); return; }

            const deadline = dayjs(values.date_deadline).format('YYYY-MM-DD');
            const wizardVals = {
              plan_id: false,
              plan_date: false,
              plan_on_demand_user_id: userId,
              activity_type_id: Number(values.activity_type_id),
              summary: values.summary || '',
              date_deadline: deadline,
              activity_user_id: userId,
              note: values.note || false,
            };
            const context = {
              lang: 'en_US',
              tz: 'Asia/Singapore',
              uid: (authService.getCurrentUser()?.id ? Number(authService.getCurrentUser()!.id) : userId),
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

            // Optional: mirror event in calendar
            try {
              const startISO = dayjs(deadline).hour(9).minute(0).second(0).format('YYYY-MM-DD HH:mm:ss');
              await activityService.createCalendarEvent({
                name: values.summary || 'Scheduled Activity',
                start: startISO,
                stop: dayjs(startISO).add(30, 'minute').format('YYYY-MM-DD HH:mm:ss'),
                user_id: userId,
                res_model: 'crm.lead',
                res_id: Number(attachedLeadId)
              });
            } catch (calErr) {
              console.warn('Calendar event creation failed (non-blocking):', calErr);
            }

            const currentUser = authService.getCurrentUser();
            const refreshed = await activityService.getActivities(currentUser ? Number(currentUser.id) : undefined);
            const leadIds = (leads || []).map((l: any) => l.id);
            const pipelineActivities = (refreshed || []).filter((act: any) => act.res_model === 'crm.lead' && leadIds.includes(Number(act.res_id)));
            setActivities(pipelineActivities);
            toast.showSuccess('Success', 'Activity scheduled');
            closeModal();
          } catch (err: any) {
            console.error('Schedule failed', err);
            const serverMsg = err?.response?.data?.error?.data?.message || err?.response?.data?.error?.message;
            toast.showError('Error', serverMsg || err?.message || 'Failed to schedule activity');
          }
        }}
      />
      <EditActivityModal
        visible={editModalOpen}
        onClose={() => { setEditModalOpen(false); setSelectedActivity(null); }}
        activity={selectedActivity}
        types={types}
        users={users}
        leads={leads}
        onSave={async (id, values) => {
          try {
            await activityService.updateActivity(id, {
              activity_type_id: values.activity_type_id,
              date_deadline: dayjs(values.date_deadline).format('YYYY-MM-DD'),
              summary: values.summary,
              user_id: values.activity_user_id || undefined,
            });
            const currentUser = authService.getCurrentUser();
            const refreshed = await activityService.getActivities(currentUser ? Number(currentUser.id) : undefined);
            const leadIds = (leads || []).map((l: any) => l.id);
            const pipelineActivities = (refreshed || []).filter((act: any) => act.res_model === 'crm.lead' && leadIds.includes(Number(act.res_id)));
            setActivities(pipelineActivities);
            toast.showSuccess('Updated', 'Activity updated');
          } catch (err: any) {
            console.error('Update activity failed', err);
            const serverMsg = err?.response?.data?.error?.data?.message || err?.response?.data?.error?.message;
            toast.showError('Error', serverMsg || err?.message || 'Failed to update activity');
          }
        }}
        onMarkDone={async (id, feedback) => {
          try {
            await activityService.markActivityDone(id, feedback || '');
            const currentUser = authService.getCurrentUser();
            const refreshed = await activityService.getActivities(currentUser ? Number(currentUser.id) : undefined);
            const leadIds = (leads || []).map((l: any) => l.id);
            const pipelineActivities = (refreshed || []).filter((act: any) => act.res_model === 'crm.lead' && leadIds.includes(Number(act.res_id)));
            setActivities(pipelineActivities);
            toast.showSuccess('Done', 'Activity marked as done');
          } catch (err: any) {
            console.error('Mark activity done failed', err);
            const serverMsg = err?.response?.data?.error?.data?.message || err?.response?.data?.error?.message;
            toast.showError('Error', serverMsg || err?.message || 'Failed to mark activity done');
          }
        }}
      />
      {hoverInfo && (
        <div
          className="my-activities__tooltip"
          style={{ left: hoverInfo.x + 14, top: hoverInfo.y + 18, maxWidth: 260, pointerEvents:'none' }}
          aria-live="polite"
        >
          <div style={{fontWeight:600, marginBottom:4, fontSize:13}}>{hoverInfo.summary}</div>
          <div style={{fontSize:11, lineHeight:1.4}}>
            {hoverInfo.typeName && <div><strong style={{color:'#555'}}>Type:</strong> {hoverInfo.typeName}</div>}
            {hoverInfo.leadName && <div><strong style={{color:'#555'}}>Lead:</strong> {hoverInfo.leadName}</div>}
            {hoverInfo.salesperson && <div><strong style={{color:'#555'}}>Salesperson:</strong> {hoverInfo.salesperson}</div>}
            {hoverInfo.dueDate && <div><strong style={{color:'#555'}}>Due:</strong> {hoverInfo.dueDate}</div>}
            {hoverInfo.state && <div><strong style={{color:'#555'}}>State:</strong> {hoverInfo.state}</div>}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyActivities;
