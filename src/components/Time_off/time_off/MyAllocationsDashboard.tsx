import React, { useEffect, useState } from 'react';
import { fetchMyAllocations, createAllocationRequest } from '../../../services/allocationApiService';
import { fetchTimeOffTypes, fetchEmployeeIdByUserId } from '../../../services/time_offApiService';
import Table, { TableColumn } from '../../common/Table/Table';
import { ChevronRight, ChevronDown } from 'lucide-react';

const MyAllocationsDashboard: React.FC = () => {
  const [allocations, setAllocations] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
  holiday_status_id: '',
  number_of_days: '',
  notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  // Patch fetchAllData to log allocations
  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [allocData, leaveTypeData] = await Promise.all([
        fetchMyAllocations(),
        fetchTimeOffTypes()
      ]);
      console.log('Fetched allocations:', allocData);
      setAllocations(allocData);
      setLeaveTypes(leaveTypeData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch allocations or leave types.');
    } finally {
      setLoading(false);
    }
  };



  // Club allocations by leave type
  const clubbedRows = leaveTypes.map(type => {
    const typeAllocations = allocations.filter(a => Array.isArray(a.holiday_status_id) ? a.holiday_status_id[0] === type.id : a.holiday_status_id === type.id);
    const totalDays = typeAllocations.reduce((sum, a) => sum + Number(a.number_of_days || 0), 0);
    return {
      id: type.id,
      name: type.name,
      totalDays,
      allocations: typeAllocations
    };
  });

  const [expandedRow, setExpandedRow] = useState<number | null>(null);

  const columns: TableColumn<any>[] = [
    {
      key: 'expand',
      title: '',
      render: (row: any) => (
        <button
          className="dashboard__expand-btn"
          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}
          aria-label={expandedRow === row.id ? 'Collapse' : 'Expand'}
        >
          {expandedRow === row.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>
      )
    },
    { key: 'id', title: 'ID' },
    { key: 'name', title: 'Leave Type' },
    { key: 'totalDays', title: 'Allocated Days' },
  // Removed Edit button column
  ];

  return (
    <div className="dashboard__section">
      <div className="dashboard__nav-breadcrumb">
        <span className="dashboard__nav-home" title="Home">🏠</span>
        <span className="dashboard__nav-sep">&gt;</span>
        <span className="dashboard__nav-module">Time Off</span>
        <span className="dashboard__nav-sep">&gt;</span>
        <span className="dashboard__nav-current">My Allocations</span>
      </div>
      <div className="dashboard__header-row">
        <h2 className="dashboard__section-title dashboard__section-title--main">My Allocations</h2>
  <button className="dashboard__btn dashboard__btn-blue" onClick={fetchAllData} disabled={loading}>Refresh</button>
        <button className="dashboard__btn dashboard__btn-blue" onClick={() => setShowModal(true)}>
          + Create Allocation Request
        </button>
      </div>
      <div className="dashboard__card">
        {loading && <div className="dashboard__loading">Loading...</div>}
        {error && <div className="dashboard__error">{error}</div>}
        {clubbedRows.length > 0 ? (
          <div className="dashboard__table">
            {clubbedRows.map(row => (
              <React.Fragment key={row.id}>
                <div className="dashboard__table-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', padding: '8px 0' }}>
                  <div style={{ width: 40 }}>
                    <button
                      className="dashboard__expand-btn"
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                      onClick={() => setExpandedRow(expandedRow === row.id ? null : row.id)}
                      aria-label={expandedRow === row.id ? 'Collapse' : 'Expand'}
                    >
                      {expandedRow === row.id ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    </button>
                  </div>
                  {/* <div style={{ width: 60 }}>{row.id}</div> */}
                  <div style={{ flex: 1 }}>{row.name}</div>
                  <div style={{ width: 120 }}>{row.totalDays}</div>
                  {/* Removed Edit button cell */}
                </div>
                {expandedRow === row.id && (
                  <div className="dashboard__table-detail" style={{ background: '#f6fbff', padding: '18px 40px', borderBottom: '1px solid #e0e7ef', borderLeft: '4px solid #1976d2', borderRadius: '0 0 8px 8px', marginBottom: '8px' }}>
                    <Table
                      columns={[
                        // { key: 'id', title: 'ID', width: 60 },
                        { key: 'number_of_days', title: 'Days', width: 80 },
                        { key: 'allocation_type', title: 'Allocation Type', width: 140 },
                        { key: 'accrual_plan_id', title: 'Accrual Plan', width: 140, render: (alloc: any) => Array.isArray(alloc.accrual_plan_id) ? alloc.accrual_plan_id[1] : alloc.accrual_plan_id },
                        { key: 'state', title: 'Status', width: 100, render: (alloc: any) => <span style={{ color: alloc.state === 'approved' ? '#1976d2' : '#d32f2f', fontWeight: 600 }}>{alloc.state}</span> }
                      ]}
                      data={row.allocations}
                      rowKey={alloc => alloc.id}
                      className="dashboard__table-detail-inner"
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        ) : !loading && !error ? (
          <div className="dashboard__empty">No allocations found.</div>
        ) : null}
      </div>
      {showModal && (
        <div className="dashboard__modal-overlay">
          <div className="dashboard__modal">
            <h2 className="dashboard__modal-title">New Allocation Request</h2>
            <form onSubmit={async e => {
              e.preventDefault();
              setSubmitting(true);
              try {
                // Get user from localStorage
                const userStr = localStorage.getItem('user');
                let userId = null;
                if (userStr) {
                  try {
                    const user = JSON.parse(userStr);
                    userId = user.id;
                  } catch (e) {}
                }
                if (!userId) throw new Error('User not logged in or missing user id');
                // Fetch employee id
                const employeeId = await fetchEmployeeIdByUserId(Number(userId));
                if (!employeeId) throw new Error('No employee found for current user');
                // Prepare payload with correct types
                const payload = {
                  holiday_status_id: Number(form.holiday_status_id),
                  number_of_days: Math.max(0.01, Number(form.number_of_days)),
                  employee_id: employeeId,
                  name: form.notes || '',
                  allocation_type: 'regular'
                };
                const result = await createAllocationRequest(payload);
                console.log('Created allocation ID:', result);
                setShowModal(false);
                setForm({ holiday_status_id: '', number_of_days: '', notes: '' });
                fetchAllData();
                setTimeout(() => {
                  alert('Allocation request created successfully!');
                }, 100);
              } catch (err: any) {
                let errorMsg = 'Failed to create allocation request';
                if (err && err.response && err.response.data) {
                  errorMsg += `: ${typeof err.response.data === 'string' ? err.response.data : JSON.stringify(err.response.data)}`;
                } else if (err && err.message) {
                  errorMsg += `: ${err.message}`;
                }
                alert(errorMsg);
              } finally {
                setSubmitting(false);
              }
            }} className="dashboard__modal-form">
              <div className="dashboard__modal-field">
                <label>Time Off Type</label>
                <select value={form.holiday_status_id} onChange={e => setForm(f => ({ ...f, holiday_status_id: e.target.value }))} required>
                  <option value="">Select Type</option>
                  {leaveTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>
              <div className="dashboard__modal-field">
                <label>Days</label>
                <input type="number" value={form.number_of_days} onChange={e => setForm(f => ({ ...f, number_of_days: e.target.value }))} required />
              </div>
              {/* Removed Start Date and End Date fields as they are not required */}
              <div className="dashboard__modal-field">
                <label>Reason/Notes</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Reason for allocation" />
              </div>
              <div className="dashboard__modal-actions">
                <button type="submit" className="dashboard__modal-save" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Save & Close'}
                </button>
                <button type="button" className="dashboard__modal-discard" onClick={() => setShowModal(false)} disabled={submitting}>
                  Discard
                </button>
              </div>
            </form>
            <button className="dashboard__modal-close" onClick={() => setShowModal(false)} title="Close">×</button>
          </div>
        </div>
      )}
      <style>{`
        .dashboard__nav-breadcrumb { display: flex; align-items: center; gap: 0.5rem; font-size: 1rem; margin-bottom: 1.2rem; color: #888; }
        .dashboard__nav-home { color: #1976d2; font-size: 1.2rem; }
        .dashboard__nav-sep { color: #bbb; }
        .dashboard__nav-module { color: #333; font-weight: 500; }
        .dashboard__nav-current { color: #1976d2; font-weight: 600; }
        .dashboard__header-row { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
        .dashboard__section-title { flex: 1; font-size: 2rem; font-weight: 600; color: #015c8f; }
        .dashboard__section-title--main { color: #015c8f; }
        .dashboard__btn { font-weight: 600; border-radius: 4px; font-size: 16px; border: none; cursor: pointer; padding: 8px 18px; transition: background 0.2s, color 0.2s; }
        .dashboard__btn-blue { background: #015c8f; color: #fff; }
        .dashboard__btn-blue:hover { background: #01446a; }
        .dashboard__card { background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); padding: 2rem; margin-bottom: 2rem; }
        .dashboard__table { width: 100%; }
        .dashboard__modal-overlay { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.18); z-index: 1000; display: flex; align-items: center; justify-content: center; }
        .dashboard__modal { background: #fff; border-radius: 8px; box-shadow: 0 4px 32px rgba(0,0,0,0.12); padding: 32px 32px 24px 32px; min-width: 400px; max-width: 480px; width: 100%; position: relative; }
        .dashboard__modal-title { margin-bottom: 24px; font-weight: 600; font-size: 22px; color: #015c8f; }
        .dashboard__modal-form { display: flex; flex-direction: column; gap: 18px; }
        .dashboard__modal-field { display: flex; flex-direction: column; gap: 6px; }
        .dashboard__modal-actions { display: flex; gap: 12px; margin-top: 12px; }
        .dashboard__modal-save { background: #015c8f; color: #fff; border: none; border-radius: 4px; padding: 8px 18px; font-weight: 600; font-size: 16px; cursor: pointer; }
        .dashboard__modal-save:hover { background: #01446a; }
        .dashboard__modal-discard { background: #f3f3f3; color: #333; border: none; border-radius: 4px; padding: 8px 18px; font-weight: 500; font-size: 16px; cursor: pointer; }
        .dashboard__modal-close { position: absolute; top: 16px; right: 18px; background: none; border: none; font-size: 22px; color: #888; cursor: pointer; }
        .dashboard__error { color: #d32f2f; margin-bottom: 8px; }
      `}</style>
    </div>
  );
};

export default MyAllocationsDashboard;
