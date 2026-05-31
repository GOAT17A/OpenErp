import crmApiService from '../../services/crmApiService';
import leadDetailFormApiService from '../../services/leadDetailFormApiService';
import axiosInstance from '../../services/axiosInstance';
import LeadDetailForm from './forms/LeadDetailForm';
import dayjs from 'dayjs';
import Table, { TableColumn } from '../common/Table/Table';
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { X } from 'lucide-react';

// Lead interface for mapped UI shape
// Lead interface for mapped UI shape
interface Lead {
  id: number;
  name: string;
  expected_revenue: number;
  probability?: number;
  stage_id?: [number, string];
  user_id?: [number, string];
  tag_ids?: (number | [number, string])[];
  tag: string;
  priority: number;
  salesperson: string;
  stage: string;
  expected_closing: string;
  partner_id?: number | string | [number, string];
  email_from?: string;
  phone?: string;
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
  campaign?: string;
  medium?: string;
  source?: string;
  referred_by?: string;
  tracking_company?: string;
  sales_team?: string;
  day_open?: number;
  day_close?: number;
  prorated_revenue?: number;
  [key: string]: any;
}

interface RawLead {
  id: number;
  name: string;
  expected_revenue?: number;
  probability?: number;
  stage_id?: number | [number, string];
  user_id?: [number, string] | null;
  tag_ids?: (number | [number, string])[];
  priority?: string;
  date_deadline?: string;
  expected_closing?: string;
  partner_id?: number | string | [number, string];
  email_from?: string;
  phone?: string;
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
  campaign?: string;
  medium?: string;
  source?: string;
  referred_by?: string;
  tracking_company?: string;
  sales_team?: string;
  day_open?: number;
  day_close?: number;
  prorated_revenue?: number;
  [key: string]: any;
}

interface MonthlyBucket {
  key: string;            // YYYY-MM
  monthLabel: string;     // e.g. September 2025
  leads: Lead[];
  totalExpected: number;  // sum of expected_revenue
  weightedExpected: number; // sum(expected_revenue * (probability||0)/100)
  totalProrated: number;  // sum of prorated_revenue
  count: number;
}

const Modal = ({ open, onCancel, onOk, title, children, footer, ...props }: any) => (
  open ? (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: '#0008', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 10, minWidth: 320, maxWidth: 600, padding: 24, position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}>
        <button onClick={onCancel} style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} /></button>
        {title && <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>{title}</div>}
        <div>{children}</div>
        {footer !== undefined ? footer : (
          <div style={{ marginTop: 24, textAlign: 'right' }}>
            {onOk && <button onClick={onOk} style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid #2980b9', background: '#fff', color: '#2980b9', cursor: 'pointer', fontWeight: 500, marginRight: 8 }}>OK</button>}
            <button onClick={onCancel} style={{ padding: '6px 14px', borderRadius: 6, border: '1px solid #2980b9', background: '#fff', color: '#2980b9', cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  ) : null
);



// Local Lead interface for mapped UI shape


const currencyFormat = (v: number) => `S$ ${v.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

// (Removed custom table styles after switching expanded detail view to reuse common Table component)

const CrmReportingDashboard: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [stageFilter, setStageFilter] = useState<number | 'ALL'>('ALL');
  const [stages, setStages] = useState<any[]>([]);
  const [rangeMonths, setRangeMonths] = useState<number>(6); // forward looking window
  const [error, setError] = useState<string | null>(null);
  const [openMonths, setOpenMonths] = useState<Set<string>>(new Set());
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);

  const refreshLeads = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch raw leads
  const apiLeads: RawLead[] = await crmApiService.getLeads();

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
        const tagResp = await axiosInstance.post('/web/dataset/call_kw/crm.tag', { jsonrpc: '2.0', method: 'call', params: { model: 'crm.tag', method: 'search_read', args: [[['id', 'in', tagIds]]], kwargs: { fields: ['id', 'name'] } } });
        if (!tagResp.data.error) {
          (tagResp.data.result || []).forEach((t: any) => { tagMap[t.id] = t.name; });
        }
      }

      // Map leads for UI
      const mappedLeads = apiLeads.map(l => {
        let starCount = 0;
        if (l.priority === '1') starCount = 1;
        else if (l.priority === '2') starCount = 2;
        else if (l.priority === '3') starCount = 3;
        // tag_ids: can be [id, name] or just id
        let tagNames: string[] = [];
        if (Array.isArray(l.tag_ids)) {
          tagNames = l.tag_ids.map(t => Array.isArray(t) ? t[1] : (tagMap[t as number] || ''));
        }
        // Normalize stage_id and user_id to [number, string] | undefined
        let stage_id: [number, string] | undefined = undefined;
        if (Array.isArray(l.stage_id)) stage_id = l.stage_id;
        else if (typeof l.stage_id === 'number') stage_id = [l.stage_id, ''];
        let user_id: [number, string] | undefined = undefined;
        if (Array.isArray(l.user_id)) user_id = l.user_id;
        else if (typeof l.user_id === 'number') user_id = [l.user_id, ''];
        return {
          ...l,
          stage_id,
          user_id,
          expected_revenue: l.expected_revenue || 0,
          tag: tagNames.length > 0 ? tagNames.join(', ') : '',
          priority: starCount,
          salesperson: user_id ? user_id[1] : '',
          stage: stage_id ? stage_id[1] : '',
          expected_closing: l.date_deadline || l.expected_closing || '',
        };
      });
      setLeads(mappedLeads);
      try {
        const sts = await leadDetailFormApiService.getStages();
        setStages(sts || []);
      } catch { /* ignore stage load error */ }
    } catch (e: any) {
      setError(e?.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshLeads();
  }, [refreshLeads]);

  const getStageId = (l: Lead) => {
    // stage_id may be a number or [id, name]
    if ((l as any).stage_id && Array.isArray((l as any).stage_id)) return (l as any).stage_id[0];
    return (l as any).stage_id;
  };

  const stageMap = useMemo(() => {
    const m = new Map<number, string>();
    stages.forEach(s => { if (s && typeof s.id === 'number') m.set(s.id, s.name); });
    return m;
  }, [stages]);

  const filteredLeads = useMemo(() => {
    return leads.filter(l => {
      const sid = getStageId(l);
      if (stageFilter !== 'ALL' && sid !== stageFilter) return false;
      return true;
    });
  }, [leads, stageFilter]);

  // Collect unique stages for filter options
  const stageOptions = useMemo(() => {
    const counts = new Map<number, number>();
    leads.forEach(l => {
      const sid = getStageId(l);
      if (sid !== undefined && sid !== null) counts.set(sid, (counts.get(sid) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([id, cnt]) => ({ label: `${stageMap.get(id) || 'Stage ' + id} (${cnt})`, value: id }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [leads, stageMap]);

  const monthlyData: MonthlyBucket[] = useMemo(() => {
    if (!filteredLeads.length) return [];
    const now = dayjs();
    const horizonEnd = now.add(rangeMonths - 1, 'month').endOf('month');
    const buckets = new Map<string, MonthlyBucket>();
      filteredLeads.forEach(l => {
        const dateStr = l.expected_closing || '';
        const closeDate = dateStr ? dayjs(dateStr) : null;
        if (!closeDate || closeDate.isAfter(horizonEnd)) return; // outside horizon or no date
        const ym = closeDate.format('YYYY-MM');
        if (!buckets.has(ym)) {
          buckets.set(ym, {
            key: ym,
            monthLabel: closeDate.format('MMMM YYYY'),
            leads: [],
            totalExpected: 0,
            weightedExpected: 0,
            totalProrated: 0,
            count: 0,
          });
        }
        const b = buckets.get(ym)!;
        b.leads.push(l);
        const expected = l.expected_revenue || 0;
        const probability = (l.probability || 0) / 100;
        b.totalExpected += expected;
        b.weightedExpected += expected * probability;
        b.totalProrated += l.prorated_revenue || 0;
        b.count += 1;
      });
    // ensure months with zero appear in window
    for (let i = 0; i < rangeMonths; i++) {
      const d = now.add(i, 'month');
      const ym = d.format('YYYY-MM');
      if (!buckets.has(ym)) {
        buckets.set(ym, {
          key: ym,
          monthLabel: d.format('MMMM YYYY'),
          leads: [],
          totalExpected: 0,
          weightedExpected: 0,
          totalProrated: 0,
          count: 0,
        });
      }
    }
    return Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [filteredLeads, rangeMonths]);

  const grandTotals = useMemo(() => {
    return monthlyData.reduce((acc, m) => {
      acc.total += m.totalExpected;
      acc.weighted += m.weightedExpected;
      acc.count += m.count;
      acc.prorated += m.totalProrated;
      return acc;
    }, { total: 0, weighted: 0, count: 0, prorated: 0 });
  }, [monthlyData]);

  const columns: TableColumn<MonthlyBucket>[] = [
    {
      key: 'monthLabel',
      title: 'Month',
      render: (row) => (
        <button
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            fontWeight: 600,
            cursor: 'pointer',
            color: '#1f2937'
          }}
          onClick={(e) => {
            e.stopPropagation();
            const next = new Set(openMonths);
            if (next.has(row.key)) next.delete(row.key); else next.add(row.key);
            setOpenMonths(next);
          }}
          aria-expanded={openMonths.has(row.key)}
        >
          {openMonths.has(row.key) ? '▾' : '▸'} {row.monthLabel}{row.count ? '' : ' (No Leads)'}
        </button>
      )
    },
    { key: 'count', title: 'Leads', render: (r) => r.count, width: 80 },
    { key: 'totalExpected', title: 'Expected Revenue', render: (r) => r.totalExpected ? currencyFormat(r.totalExpected) : '—', width: 180 },
  { key: 'weightedExpected', title: 'Weighted', render: (r) => r.weightedExpected ? currencyFormat(r.weightedExpected) : '—', width: 160 },
  { key: 'totalProrated', title: 'Prorated Revenue', render: (r) => r.totalProrated ? currencyFormat(r.totalProrated) : '—', width: 170 },
    { key: 'top', title: 'Top Lead', render: (r) => {
      if (!r.leads.length) return '—';
      const top = [...r.leads].sort((a,b) => (b.expected_revenue||0)-(a.expected_revenue||0))[0];
      return <span style={{ background:'#ede9fe', color:'#5b21b6', padding:'2px 6px', borderRadius:4, fontSize:12 }}>{top.name}</span>;
    }}
  ];

  // Lead detail columns used inside the expanded monthly sections
  const leadColumns: TableColumn<Lead>[] = useMemo(() => ([
    { key: 'name', title: 'Opportunity', sortable: true, render: (l) => <span style={{ fontWeight:600 }}>{l.name}</span> },
    { key: 'contact_name', title: 'Contact Name', sortable: true, render: l => l.contact_name || '—' },
    { key: 'email_from', title: 'Email', sortable: true, render: l => l.email_from || '—' },
    { key: 'salesperson', title: 'Salesperson', render: l => l.salesperson || '—' },
    { key: 'prorated_revenue', title: 'Prorated Rev', sortable: true, align:'right', render: l => l.prorated_revenue ? currencyFormat(l.prorated_revenue) : '—' },
    { key: 'stage_id', title: 'Stage', sortable: true, render: l => {
      const sid = getStageId(l);
      if (Array.isArray((l as any).stage_id)) return (l as any).stage_id[1] || '—';
      return sid ? (stageMap.get(sid) || ('Stage ' + sid)) : '—';
    } },
    { key: 'expected_revenue', title: 'Expected', sortable: true, align:'right', render: l => currencyFormat(l.expected_revenue || 0) },
    { key: 'weighted_calc', title: 'Weighted', align:'right', render: l => currencyFormat((l.expected_revenue||0)*((l.probability||0)/100)) },
    { key: 'probability', title: 'Prob %', sortable: true, align:'right', render: l => (l.probability ?? 0) },
  ]), [stageMap]);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
      {/* Controls */}
      <div style={{ background:'#ffffff', border:'1px solid #e5e7eb', borderRadius:8, padding:'12px 16px', display:'flex', flexWrap:'wrap', gap:16, alignItems:'center' }}>
        <div style={{ fontWeight:600, fontSize:18 }}>Forecast Overview</div>
        <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:13 }}>
          <span style={{ color:'#555' }}>Months</span>
          <select
            value={rangeMonths}
            onChange={e => setRangeMonths(Number(e.target.value))}
            style={{ padding:'4px 6px', fontSize:12, border:'1px solid #cbd5e1', borderRadius:4 }}
          >
            {[3,6,9,12].map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label style={{ display:'flex', alignItems:'center', gap:6, fontSize:13 }}>
          <span style={{ color:'#555' }}>Stage</span>
          <select
            value={stageFilter}
            onChange={e => setStageFilter(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))}
            style={{ padding:'4px 6px', fontSize:12, border:'1px solid #cbd5e1', borderRadius:4, minWidth:120 }}
          >
            <option value="ALL">All</option>
            {stageOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        <div style={{ marginLeft:'auto', fontSize:13, display:'flex', gap:18 }}>
          <div><strong>Total:</strong> {currencyFormat(grandTotals.total)}</div>
          <div><strong>Weighted:</strong> {currencyFormat(grandTotals.weighted)}</div>
          <div><strong>Prorated:</strong> {currencyFormat(grandTotals.prorated)}</div>
          <div><strong>Leads:</strong> {grandTotals.count}</div>
        </div>
      </div>

      <div style={{ background:'#ffffff', border:'1px solid #e5e7eb', borderRadius:8, padding:12 }}>
        {loading && <div style={{ padding:40, textAlign:'center', fontSize:13 }}>Loading…</div>}
        {!loading && error && <div style={{ padding:16, color:'#b91c1c', fontSize:13 }}>{error}</div>}
        {!loading && !error && (
          <>
            <Table
              data={monthlyData}
              columns={columns}
              rowKey={r => r.key}
              className="crm-reporting-table"
            />
            {/* Expanded rows */}
            <div style={{ marginTop:12, display:'flex', flexDirection:'column', gap:12 }}>
              {monthlyData.map(m => (
                openMonths.has(m.key) && (
                  <div key={m.key} style={{ border:'1px solid #e2e8f0', borderRadius:6, background:'#f8fafc' }}>
                    <div style={{ padding:'6px 10px', fontWeight:600, fontSize:13, borderBottom:'1px solid #e2e8f0' }}>{m.monthLabel} • {m.count} lead(s)</div>
                    <div style={{ padding:8 }}>
                      {m.leads.length === 0 ? (
                        <em style={{ color:'#64748b', fontSize:12 }}>No leads</em>
                      ) : (
                        <Table
                          data={[...m.leads].sort((a,b)=>(b.expected_revenue||0)-(a.expected_revenue||0))}
                          columns={leadColumns}
                          rowKey={l => String(l.id)}
                          className="crm-reporting-expanded-table"
                          onRowClick={(l) => setSelectedLeadId(l.id)}
                        />
                      )}
                    </div>
                  </div>
                )
              ))}
            </div>
          </>
        )}
        {!loading && !error && monthlyData.every(m=>m.count===0) && (
          <div style={{ padding:32, textAlign:'center', color:'#64748b', fontSize:13 }}>No forecast data</div>
        )}
      </div>
      {/* Lead Detail Modal */}
      <Modal
        title={null}
        open={!!selectedLeadId}
        onCancel={() => setSelectedLeadId(null)}
        footer={null}
        width={860}
        destroyOnClose
        bodyStyle={{ padding: 0, background: 'transparent' }}
      >
        {selectedLeadId && (
          <LeadDetailForm
            leadId={selectedLeadId}
            onSave={() => { setSelectedLeadId(null); refreshLeads(); }}
            onCancel={() => setSelectedLeadId(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default CrmReportingDashboard;