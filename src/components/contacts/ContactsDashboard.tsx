import React, { useEffect, useMemo, useState } from 'react';

// import { RefreshCw } from 'lucide-react';
import './ContactsDashboard.scss';
import partnerService, { Partner } from '../../services/partnerService';
import { sanitizePartnerRow, normalizeOutgoing } from './partnerLogic';
import PartnerForm from './PartnerForm';
import AddContactModal from './AddContactModal';
import CommonSelect from '../common/CommnSelect/CommonSelect';

type FilterType = 'all' | 'company' | 'person';
type SortType = 'name_asc' | 'name_desc' | 'children_desc';
type ViewMode = 'grid' | 'list';

interface ContactsProps {
  sidebarCollapsed?: boolean;
  partnersOverride?: Partner[];
}

const ContactsDashboard: React.FC<ContactsProps> = ({ sidebarCollapsed, partnersOverride }) => {
  const [partners, setPartners] = useState<Partner[]>([]);
  // const [loading, setLoading] = useState(false); // spinner disabled
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sort, setSort] = useState<SortType>('name_asc');
  const [view, setView] = useState<ViewMode>('grid');
  const [tagMap, setTagMap] = useState<Record<number, string>>({});

  const [createVisible, setCreateVisible] = useState(false);
  const [editVisible, setEditVisible] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);

  const [addContactVisible, setAddContactVisible] = useState(false);
  const [parentId, setParentId] = useState<number | null>(null);

  const load = async () => {
  // setLoading(true); // spinner disabled
    try {
      const [data, tags] = await Promise.all([
        partnerService.getAllPartners().catch(() => partnerService.getPartners()),
        partnerService.getTags(),
      ]);
      const tagMapping: Record<number, string> = {};
      tags.forEach((t: any) => { tagMapping[t.id] = t.name; });
      setTagMap(tagMapping);
      // Move sanitize to UI layer
      const sanitized = (data || []).map(sanitizePartnerRow);
      setPartners(sanitized);
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed loading partners', e);
  } finally { /* spinner disabled */ }
  };

  const openCreate = (company: boolean) => {
    setEditing({ name: '', is_company: company, company_type: company ? 'company' : 'person' } as Partner);
    setCreateVisible(true);
  };

  const openEdit = (p: Partner) => {
    setEditing(p);
    setEditVisible(true);
  };

  // values come from PartnerForm; second arg (childrenDrafts) contains queued child contacts when creating a new company/person
  const handleCreate = async (values: Record<string, any>, childrenDrafts?: Array<{ name: string; type?: string; email?: string; phone?: string; mobile?: string; function?: string; title?: number; }>) => {
    try {
      // Defensive: if an id slipped in, treat as update instead of create to avoid duplicates
  if ((values as any).id) {
        // eslint-disable-next-line no-console
        console.warn('[ContactsDashboard] handleCreate received an id  switching to update to avoid duplicate.', values.id);
    await partnerService.updatePartner((values as any).id, normalizeOutgoing(values));
      } else {
        // Create parent first
    const newParentId = await partnerService.createPartner(normalizeOutgoing(values));
        // eslint-disable-next-line no-console
        console.debug('[ContactsDashboard] Created parent partner', newParentId, values);
        // Create any queued child contacts sequentially
        if (childrenDrafts && childrenDrafts.length) {
          for (const d of childrenDrafts) {
            if (!d.name || !d.name.trim()) continue;
            const childVals: Record<string, any> = {
              name: d.name.trim(),
              parent_id: [newParentId, ''],
              type: d.type || 'contact',
              email: d.email || undefined,
              phone: d.phone || undefined,
              mobile: d.mobile || undefined,
              function: d.function || undefined,
              title: d.title ? [d.title, ''] : undefined,
              is_company: false,
              company_type: 'person'
            };
            try {
      const cid = await partnerService.createPartner(normalizeOutgoing(childVals));
              // eslint-disable-next-line no-console
              console.debug('[ContactsDashboard] Created child contact', cid, childVals);
            } catch (childErr) {
              // eslint-disable-next-line no-console
              console.error('[ContactsDashboard] Failed creating child contact draft', d, childErr);
            }
          }
        }
      }
      // Always reload full list for consistency
      await load();
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('[ContactsDashboard] handleCreate error', e);
    } finally {
      setCreateVisible(false);
      setEditing(null);
    }
  };

  const handleEdit = async (id: number, values: Record<string, any>) => {
    try {
  await partnerService.updatePartner(id, normalizeOutgoing(values));
      // optimistic local update
  setPartners(prev => prev.map(p => p.id === id ? sanitizePartnerRow({ ...p, ...values }) : p));
  // refresh list to reflect backend-calculated fields or children changes
  await load();
    } finally {
      setEditVisible(false);
      setEditing(null);
    }
  };

  // const openAddContact = (pid: number) => {
  //   setParentId(pid);
  //   setAddContactVisible(true);
  // };

  const handleContactCreated = async () => {
    setAddContactVisible(false);
    setParentId(null);
    await load();
  };

  // If override data is supplied from parent, sync it and skip internal load
  useEffect(() => {
    if (partnersOverride && Array.isArray(partnersOverride)) {
      setPartners(partnersOverride);
      return;
    }
    load();
  }, [partnersOverride]);
  // highlight helper
  const highlight = (text?: string) => {
    if (!text) return null;
    const term = q.trim();
    if (!term) return text;
    const regex = new RegExp(`(${term.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'ig');
    const parts = text.split(regex);
    return parts.map((p, i) => regex.test(p) ? <mark key={i}>{p}</mark> : <React.Fragment key={i}>{p}</React.Fragment>);
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const base = partners.filter(p => {
      const isCompany = p.is_company || p.company_type === 'company';
      if (filter === 'company' && !isCompany) return false;
      if (filter === 'person' && isCompany) return false;
      if (!term) return true;
      return (p.name || '').toLowerCase().includes(term) || (p.email || '').toLowerCase().includes(term) || (p.phone || '').toLowerCase().includes(term);
    });
    const sorted = [...base].sort((a,b) => {
      switch (sort) {
        case 'name_desc': return (b.name||'').localeCompare(a.name||'');
        case 'children_desc': {
          const ca = partners.filter(ch => ch.parent_id && Array.isArray(ch.parent_id) && ch.parent_id[0] === (a.id||-1)).length;
          const cb = partners.filter(ch => ch.parent_id && Array.isArray(ch.parent_id) && ch.parent_id[0] === (b.id||-1)).length;
          if (cb !== ca) return cb - ca;
          return (a.name||'').localeCompare(b.name||'');
        }
        case 'name_asc':
        default: return (a.name||'').localeCompare(b.name||'');
      }
    });
    return sorted;
  }, [partners, filter, q, sort]);

  const getChildContacts = (p: Partner) => {
    if (!p.id) return [] as Partner[];
    return partners.filter(ch => (ch.parent_id && Array.isArray(ch.parent_id) ? ch.parent_id[0] === p.id : false));
  };

  const rootClass = 'contacts-page' + (sidebarCollapsed ? ' contacts-page--collapsed' : '');
  return (
    <div className={rootClass}>
      <div className="contacts-toolbar">
        <div className="filters">
          <input
            type="text"
            className="contacts-search-input"
            placeholder="Search contacts"
            value={q}
            onChange={e => setQ(e.target.value)}
            style={{ minWidth: 180, padding: '6px 12px', borderRadius: 6, border: '1px solid #d0d7de', fontSize: 15 }}
          />
          <CommonSelect
            fieldKey="filter"
            value={filter}
            options={[
              { id: 'company', name: 'Companies' },
              { id: 'person', name: 'Individuals' },
              { id: 'all', name: 'All' },
            ]}
            onChange={(_, v) => setFilter(v)}
            hideNoneOption={true}
            className="contacts-filter-select"
          />
          <CommonSelect
            fieldKey="sort"
            value={sort}
            options={[
              { id: 'name_asc', name: 'Name A → Z' },
              { id: 'name_desc', name: 'Name Z → A' },
              { id: 'children_desc', name: 'Most Child Contacts' },
            ]}
            onChange={(_, v) => setSort(v)}
            hideNoneOption={true}
            className="contacts-sort-select"
          />
          <div className="view-switch" role="group" aria-label="Toggle view mode">
            <button
              type="button"
              className={view === 'grid' ? 'vs-btn active' : 'vs-btn'}
              onClick={() => setView('grid')}
              aria-pressed={view==='grid'}
              title="Grid view"
            >▦</button>
            <button
              type="button"
              className={view === 'list' ? 'vs-btn active' : 'vs-btn'}
              onClick={() => setView('list')}
              aria-pressed={view==='list'}
              title="List view"
            >☰</button>
          </div>
        </div>
        <div className="actions">
          <button
            className="contacts-btn contacts-btn-primary"
            style={{
              background: '#1677ff',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '7px 18px',
              fontWeight: 500,
              fontSize: 15,
              marginRight: 8,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
            }}
            onClick={() => openCreate(true)}
          >
            New Company
          </button>
          <button
            className="contacts-btn"
            style={{
              background: '#f5f5f5',
              color: '#222',
              border: '1px solid #d0d7de',
              borderRadius: 6,
              padding: '7px 18px',
              fontWeight: 500,
              fontSize: 15,
              cursor: 'pointer',
              boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
            }}
            onClick={() => openCreate(false)}
          >
            New Individual
          </button>
          { /* Refresh button commented out per request
          <Button size="middle" onClick={load} icon={<RefreshCw size={16} />}>Refresh</Button>
          */ }
        </div>
      </div>

  {/* Loading spinner removed per request; parent may show one if desired */}
      <div className={"contacts-list" + (view==='list' ? ' list-view' : '')}>
          {filtered.map(p => {
            const tags = Array.isArray(p.category_id) ? (p.category_id as any[])
              .map((t) => Array.isArray(t) ? { id: t[0], name: t[1] } : { id: t, name: tagMap[Number(t)] })
              .filter(t => t && t.name) : [];
            const childCount = getChildContacts(p).length;
            return (
              <div
                key={p.id || p.name}
                className={
                  "contact-card-v2" +
                  (view==='list' ? ' is-row' : '') +
                  ((p.is_company || p.company_type==='company') ? ' contact-card-v2--company' : ' contact-card-v2--person')
                }
                onClick={() => openEdit(p)}
                role="button"
                tabIndex={0}
                onKeyDown={e => { if (e.key === 'Enter') openEdit(p); }}
                aria-label={`Edit contact ${p.name}`}
              >
                <button
                  className="contact-card__edit-btn"
                  title="Edit contact"
                  onClick={(e) => { e.stopPropagation(); openEdit(p); }}
                >
                  <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <div className={"contact-card__main" + (view !== 'list' ? ' contact-card__main--avatar-right' : '')}>
                  <div className="contact-card__info">
                    <div className="contact-card__name-row">
                      <div className="contact-card__name">{highlight(p.name)}</div>
                      <div className={`contact-card__type-tag ${(p.is_company || p.company_type==='company') ? 'is-company' : ''}`}>
                        {(p.is_company || p.company_type === 'company') ? 'Company' : 'Person'}
                      </div>
                      {(p.is_company || p.company_type === 'company') && childCount > 0 && (
                        <div className="contact-card__child-count" title="Child contacts">{childCount}</div>
                      )}
                    </div>
                    {p.function && !(p.is_company || p.company_type === 'company') && (
                      <div className="contact-card__subtitle">{p.function}</div>
                    )}
                    <div className="contact-card__contact">
                      {p.email && (
                        <div className="contact-item">
                          <span className="icon">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>
                          </span>
                          <a className="truncate" href={`mailto:${p.email}`} onClick={e=>e.stopPropagation()}>{highlight(p.email)}</a>
                        </div>
                      )}
                      {p.phone && (
                        <div className="contact-item">
                          <span className="icon">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
                          </span>
                          <a href={`tel:${p.phone}`} onClick={e=>e.stopPropagation()}>{p.phone}</a>
                        </div>
                      )}
                      {p.mobile && (
                        <div className="contact-item">
                          <span className="icon">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path d="M7 2a1 1 0 00-1 1v14a1 1 0 001 1h6a1 1 0 001-1V3a1 1 0 00-1-1H7z" /></svg>
                          </span>
                          <a href={`tel:${p.mobile}`} onClick={e=>e.stopPropagation()}>{p.mobile}</a>
                        </div>
                      )}
                    </div>
                    {tags.length > 0 && (
                      <div className="contact-card__tags">
                        {tags.slice(0,4).map(t => (
                          <span key={t.id} className="tag">{t.name}</span>
                        ))}
                        {tags.length > 4 && <span className="tag tag-more">+{tags.length - 4}</span>}
                      </div>
                    )}
                  </div>
                  <div className="contact-card__avatar">
                    {p.image_128 ? (
                      <img src={`data:image/png;base64,${p.image_128}`} alt={p.name} />
                    ) : (
                      <span>{p.name ? p.name.charAt(0).toUpperCase() : 'C'}</span>
                    )}
                  </div>
                </div>
                {(p.is_company || p.company_type === 'company') && childCount > 0 && (
                  <div className="contact-card__children-preview" onClick={(e) => e.stopPropagation()}>
                    {getChildContacts(p).slice(0,3).map(ch => (
                      <div key={ch.id} className="child-line">• {ch.name}{ch.function ? ` — ${ch.function}` : ''}</div>
                    ))}
                    {childCount > 3 && <div className="child-more">+ {childCount - 3} more</div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      {/* Create company/person */}
      {createVisible && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden mx-4 my-4 flex flex-col" style={{ minWidth: 340 }}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">{editing?.is_company ? 'New Company' : 'New Individual'}</h2>
              <button onClick={() => { setCreateVisible(false); setEditing(null); }} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>&times;</button>
            </div>
            <div style={{ maxHeight: '72vh', overflowY: 'auto', padding: 0 }}>
              <PartnerForm
                partner={editing as Partner}
                onSave={handleCreate}
                onCancel={() => { setCreateVisible(false); setEditing(null); }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Edit partner */}
      {editVisible && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-30 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden mx-4 my-4 flex flex-col" style={{ minWidth: 340 }}>
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Edit: {editing?.name ?? ''}</h2>
              <button onClick={() => { setEditVisible(false); setEditing(null); }} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>&times;</button>
            </div>
            <div style={{ maxHeight: '72vh', overflowY: 'auto', padding: 0 }}>
              <PartnerForm
                partner={editing as Partner}
                onSave={(vals) => { if (editing?.id) return handleEdit(editing.id, vals); }}
                onCancel={() => { setEditVisible(false); setEditing(null); }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Add child contact to a company */}
      {parentId !== null && (
        <AddContactModal
          visible={addContactVisible}
          parentId={parentId}
          onCancel={() => { setAddContactVisible(false); setParentId(null); }}
          onCreated={handleContactCreated}
        />
      )}
    </div>
  );
};

export default ContactsDashboard;
