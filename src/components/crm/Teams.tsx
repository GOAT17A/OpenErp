import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import styles from './Teams.module.css';
// --- CLEAN RECONSTRUCTION OF TEAMS COMPONENT ---
import crmApiService, { RawLead } from '../../services/crmApiService';
import { fetchCrmTeamFields, fetchCrmTeams, DEFAULT_CRM_TEAM_FIELDS } from '../../services/teamService';
import CrmDashboard from './crmdashboard';
// Minimal Modal (copied from crmdashboard)

// Local domain interfaces (moved from service to keep service pure)
interface DashboardGraphPoint { label: string; value: number; type?: string }
interface CrmTeamDashboardMapped {
  id: number;
  name: string;
  lead_unassigned_count?: number; 
  opportunities_count?: number; 
  opportunities_amount?: number;
  opportunities_overdue_count?: number; 
  opportunities_overdue_amount?: number;
  quotations_count?: number; 
  quotations_amount?: number; 
  sales_to_invoice_count?: number;
  abandoned_carts_count?: number; 
  abandoned_carts_amount?: number;
  invoiced?: number; 
  invoiced_target?: number; 
  currency?: string | null; 
  currency_id?: number | null;
  dashboard_button_name?: string; 
  dashboard_graph_data?: string | null; 
  graph?: DashboardGraphPoint[];
  use_opportunities?: boolean; use_leads?: boolean;
}
interface TeamCard extends CrmTeamDashboardMapped { weeklyBuckets?: number[] }


const Modal = ({ open, onCancel, onOk, title, children, footer, ...props }: any) => (
  open ? (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#0008', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'auto' }}>
      <div
        style={{
          background: '#fff',
          borderRadius: 10,
          minWidth: 320,
          maxWidth: '98vw',
          width: '100%',
          maxHeight: '96vh',
          padding: 0,
          position: 'relative',
          boxSizing: 'border-box',
          ...props.style
        }}
      >
        <button onClick={onCancel} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', zIndex: 2 }}><X size={18} /></button>
        {title && <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16, padding: 24 }}>{title}</div>}
        <div style={{ padding: 0 }}>{children}</div>
        {footer !== undefined ? footer : (
          <div style={{ marginTop: 24, textAlign: 'right', padding: 24 }}>
            {onOk && <button onClick={onOk} style={{ marginRight: 8 }}>OK</button>}
            <button onClick={onCancel}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  ) : null
);



const Teams: React.FC = () => {
  const [teamStats, setTeamStats] = useState<TeamCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [allLeads, setAllLeads] = useState<any[]>([]);
  const [pipelineVisible, setPipelineVisible] = useState(false);
  const [activeTeamLeads, setActiveTeamLeads] = useState<any[]>([]);
  const [activeTeamRawLeads, setActiveTeamRawLeads] = useState<any[]>([]);
  const [leadTagMap, setLeadTagMap] = useState<Record<number, string>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
  // Determine safe fields (filtering only existing ones)
  const available = await fetchCrmTeamFields();
  const fields = DEFAULT_CRM_TEAM_FIELDS.filter(f => available.includes(f));
  const rawTeams = await fetchCrmTeams(fields);
  const rawLeads = await crmApiService.getLeads();
        if (cancelled) return;
        const tagIdSet = new Set<number>();
        (rawLeads || []).forEach((r) => {
          if (Array.isArray(r.tag_ids)) {
            r.tag_ids.forEach((t) => { if (typeof t === 'number') tagIdSet.add(t); });
          }
        });
        let tagMap: Record<number, string> = {};
        if (tagIdSet.size > 0) {
          try {
            const tagIds = Array.from(tagIdSet);
            const tags = await crmApiService.getTagsByIds(tagIds);
            if (!cancelled && Array.isArray(tags)) {
              tags.forEach((tag: { id: number; name: string }) => { tagMap[tag.id] = tag.name; });
            }
          } catch { /* ignore tag fetch errors */ }
        }
        if (!cancelled) {
          setLeadTagMap(tagMap);
          setAllLeads(rawLeads || []);
          // Map raw team rows (logic previously in service)
          const mapped: TeamCard[] = (rawTeams || []).map((r: any) => {
            // currency
            let currencyName: string | null = null; let currencyId: number | null = null;
            if (Array.isArray(r.currency_id)) { currencyId = r.currency_id[0]; currencyName = r.currency_id[1]; }
            // graph parsing
            let graph: DashboardGraphPoint[] | undefined;
            if (r.dashboard_graph_data) {
              try {
                const parsed = JSON.parse(r.dashboard_graph_data);
                const first = Array.isArray(parsed) ? parsed[0] : null;
                if (first && Array.isArray(first.values)) {
                  graph = first.values.map((v: any) => ({ label: String(v.label), value: Number(v.value || 0), type: v.type }));
                }
              } catch {/* ignore */}
            }
            const num = (v: any) => (v == null ? undefined : Number(v));
            return {
              id: Number(r.id), name: r.name,
              lead_unassigned_count: num(r.lead_unassigned_count),
              opportunities_count: num(r.opportunities_count), opportunities_amount: num(r.opportunities_amount),
              opportunities_overdue_count: num(r.opportunities_overdue_count), opportunities_overdue_amount: num(r.opportunities_overdue_amount),
              quotations_count: num(r.quotations_count), quotations_amount: num(r.quotations_amount), sales_to_invoice_count: num(r.sales_to_invoice_count),
              abandoned_carts_count: num(r.abandoned_carts_count), abandoned_carts_amount: num(r.abandoned_carts_amount),
              invoiced: num(r.invoiced), invoiced_target: num(r.invoiced_target), currency: currencyName, currency_id: currencyId,
              dashboard_button_name: r.dashboard_button_name, dashboard_graph_data: r.dashboard_graph_data, graph,
              use_opportunities: !!r.use_opportunities, use_leads: !!r.use_leads,
            } as TeamCard;
          });
          setTeamStats(mapped);
        }
      } catch (e) {
        if (!cancelled) {
          setTeamStats([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const globalGraphMax = useMemo(() => {
    let max = 1;
    teamStats.forEach(t => {
      if (t.graph && t.graph.length) {
        t.graph.forEach(p => {
          if (typeof p.value === 'number' && p.value > max) max = p.value;
        });
      }
      if (t.weeklyBuckets && t.weeklyBuckets.length) {
        t.weeklyBuckets.forEach(v => {
          if (typeof v === 'number' && v > max) max = v;
        });
      }
    });
    return max;
  }, [teamStats]);

  // Loading skeleton (simple shimmer blocks)
  const SkeletonCard = () => (
    <div className={styles['teams-card']} aria-hidden="true">
      <div className={styles['teams-skel-header']} />
      <div className={styles['teams-skel-lines']}>
        {Array.from({ length: 4 }).map((_, i) => <span key={i} className={styles['teams-skel-line']} />)}
      </div>
      <div className={styles['teams-skel-bars']}>
        {Array.from({ length: 5 }).map((_, i) => <span key={i} className={styles['teams-skel-bar']} />)}
      </div>
    </div>
  );

  const empty = !loading && teamStats.length === 0;

  return (
    <div className={styles['teams-root']}>
      <div className={styles['teams-header']}>        
        <div className={styles['teams-header-left']}>
          <h1 className={styles['teams-title-text']}>Teams</h1>
          {!loading && (<span className={styles['teams-count-badge']} aria-label={`Total teams: ${teamStats.length}`}>{teamStats.length}</span>)}
        </div>
        <div className={styles['teams-header-right']}>
          {loading && <span className={styles['teams-loading-label']}>Loading…</span>}
        </div>
      </div>
      {empty && (
        <div className={styles['teams-empty']} role="status" aria-live="polite">
          <div className={styles['teams-empty-icon']}>📊</div>
          <h3>No teams data</h3>
          <p>Once teams have opportunities, their performance will appear here.</p>
        </div>
      )}
      <div className={styles['teams-grid']}>
        {loading && !teamStats.length && Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        {teamStats.map((t) => (
          <div key={t.id} className={styles['teams-card']} tabIndex={0} aria-label={`Team ${t.name}`}>            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '1.1rem', color: '#1e293b', marginBottom: 4, display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', minHeight:36 }}>
                  <span style={{ maxWidth: 'calc(100% - 90px)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'inline-block' }}>{t.name}</span>
                  <button
                    style={{
                      background: '#2980b9',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      padding: '4px 14px',
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: 'pointer',
                      marginBottom: 0,
                      flexShrink: 0,
                      maxWidth: 80,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.2,
                    }}
                    onClick={() => {
                      const teamId = t.id;
                      const leadsForTeam = (allLeads || []).filter((l: any) => {
                        const tid = l.team_id && Array.isArray(l.team_id) ? l.team_id[0] : l.team_id;
                        return Number(tid) === Number(teamId);
                      });
                      setActiveTeamRawLeads(leadsForTeam);
                      const mappedLeads = (leadsForTeam || []).map((l: RawLead) => {
                        let starCount = 0;
                        if (l.priority === '1') {
                          starCount = 1;
                        } else if (l.priority === '2') {
                          starCount = 2;
                        } else if (l.priority === '3') {
                          starCount = 3;
                        }
                        let tagNames: string[] = [];
                        if (Array.isArray(l.tag_ids)) {
                          tagNames = l.tag_ids.map(t2 => Array.isArray(t2) ? t2[1] : (leadTagMap[t2 as number] || ''));
                        }
                        return {
                          id: l.id,
                          name: l.name,
                          expected_revenue: l.expected_revenue || 0,
                          company_name: l.partner_name || (l.partner_id && Array.isArray(l.partner_id) ? l.partner_id[1] : ''),
                          tag: tagNames.length > 0 ? tagNames.join(', ') : '',
                          priority: starCount,
                          salesperson: l.user_id && Array.isArray(l.user_id) ? l.user_id[1] : '',
                          salesperson_id: l.user_id && Array.isArray(l.user_id) ? l.user_id[0] : l.user_id,
                          stage: l.stage_id && Array.isArray(l.stage_id) ? l.stage_id[1] : '',
                          stage_id: l.stage_id && Array.isArray(l.stage_id) ? l.stage_id[0] : l.stage_id,
                          partner_id: l.partner_id && Array.isArray(l.partner_id) ? l.partner_id[0] : l.partner_id,
                          email_from: l.email_from,
                          phone: l.phone,
                          expected_closing: l.date_deadline,
                        };
                      });
                      setActiveTeamLeads(mappedLeads);
                      setPipelineVisible(true);
                    }}
                  >
                    {t.dashboard_button_name || 'Pipeline'}
                  </button>
                  {(() => {
                    if (typeof t.invoiced_target !== 'number' || t.invoiced_target <= 0) return null; // no target
                    const pct = ( (t.invoiced || 0) / (t.invoiced_target || 1) ) * 100;
                    if (pct < 1) return null; // hide tiny 0% states per user question
                    return (
                      <span className={styles['teams-progress-pill']} title={`Achieved ${pct.toFixed(1)}%`}>
                        {Math.min(100, pct).toFixed(0)}%
                      </span>
                    );
                  })()}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 2 }}>
                  {t.lead_unassigned_count ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 400, fontSize: 14, color: '#6b7a90', minWidth: 120 }}>Unassigned</span>
                      <span style={{ fontWeight: 500, color: '#2980b9', fontSize: 15 }}>{t.lead_unassigned_count}</span>
                    </div>
                  ) : null}
                  {t.opportunities_count ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 400, fontSize: 14, color: '#6b7a90', minWidth: 120 }}>Open Opp.</span>
                      <span style={{ fontWeight: 500, color: '#2980b9', fontSize: 15 }}>{t.opportunities_count}</span>
                      <span style={{ fontWeight: 400, color: '#7a8ca3', fontSize: 13, marginLeft: 8 }}>{(t.opportunities_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  ) : null}
                  {t.opportunities_overdue_count ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 400, fontSize: 14, color: '#6b7a90', minWidth: 120 }}>Overdue Opp.</span>
                      <span style={{ fontWeight: 500, color: '#e67e22', fontSize: 15 }}>{t.opportunities_overdue_count}</span>
                      <span style={{ fontWeight: 400, color: '#7a8ca3', fontSize: 13, marginLeft: 8 }}>{(t.opportunities_overdue_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  ) : null}
                  {t.quotations_count ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 400, fontSize: 14, color: '#6b7a90', minWidth: 120 }}>Quotations</span>
                      <span style={{ fontWeight: 500, color: '#2980b9', fontSize: 15 }}>{t.quotations_count}</span>
                      <span style={{ fontWeight: 400, color: '#7a8ca3', fontSize: 13, marginLeft: 8 }}>{(t.quotations_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  ) : null}
                  {t.sales_to_invoice_count ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontWeight: 400, fontSize: 14, color: '#6b7a90', minWidth: 120 }}>Orders to Invoice</span>
                      <span style={{ fontWeight: 500, color: '#2980b9', fontSize: 15 }}>{t.sales_to_invoice_count}</span>
                    </div>
                  ) : null}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, minWidth: 120 }}>
                {typeof t.invoiced_target === 'number' && typeof t.invoiced === 'number' ? (
                  <div style={{ color: '#1e293b', fontWeight: 700, fontSize: 17 }}>
                    {(t.invoiced ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    {' '} / {' '}
                    {(t.invoiced_target ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                ) : null}
              </div>
            </div>
              <div className={styles['teams-bar-graph']} aria-label={`Weekly performance for ${t.name}`} role="img">
                <div className={styles['teams-bar-baseline']} />
                <div className={styles['teams-bar-bars']}>
                  {(t.graph && t.graph.length ? t.graph : (t.weeklyBuckets || [0, 0, 0, 0])).map((p, i, arr) => {
                    const value = typeof p === 'object' ? p.value : p;
                    const label = typeof p === 'object' ? p.label : '';
                    const h = Math.round(((Number(value || 0)) / Math.max(globalGraphMax, 1)) * 100);
                    return (
                      <div
                        key={i}
                        role="presentation"
                        title={value?.toLocaleString() + (label ? ` (${label})` : '')}
                        className={styles['teams-bar-bar']}
                        style={{
                          height: `${Math.max(10, h)}%`,
                          width: `${100 / Math.max((t.graph && t.graph.length ? t.graph.length : arr.length), 1)}%`,
                        }}
                      />
                    );
                  })}
                </div>
                <div className={styles['teams-bar-labels']}>
                  {(t.graph && t.graph.length ? t.graph : (t.weeklyBuckets || [0, 0, 0, 0])).map((p, i) => {
                    const full = typeof p === 'object' ? (p.label || '') : '';
                    // Expected format like "25-31 Aug" or "1-7 Sep" -> split parts
                    let top = full;
                    let month = '';
                    const parts = full.split(/\s+/);
                    if (parts.length === 2) { top = parts[0]; month = parts[1]; }
                    return (
                      <span key={i} className={styles['teams-week-label']}>
                        <em>{top}</em>
                        {month && <small>{month}</small>}
                      </span>
                    );
                  })}
                </div>
              </div>
          </div>
        ))}
      </div>
      <Modal
        open={pipelineVisible}
        onCancel={() => setPipelineVisible(false)}
        style={{ top: 0, left: 0, padding: 0, maxWidth: '98vw', width: '100%', maxHeight: '96vh' }}
        footer={null}
      >
        <div
          style={{
            height: '82vh',
            minHeight: 320,
            maxHeight: '90vh',
            overflow: 'auto',
            background: 'transparent',
            padding: 0,
            WebkitOverflowScrolling: 'touch',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <CrmDashboard leadsOverride={activeTeamLeads} rawLeads={activeTeamRawLeads} inModal />
        </div>
      </Modal>
    </div>
  );
};

export default Teams;
                                    