import React, { useEffect, useState } from 'react';
import { fetchAllAllocations, approveAllocationRequest, refuseAllocationRequest, createAllocationRequest } from '../../../services/allocationApiService';
import { fetchTimeOffTypes } from '../../../services/time_offApiService';
import Table, { TableColumn } from '../../common/Table/Table';
import Button from 'antd/es/button';
import Modal from 'antd/es/modal';
import { ChevronRight, ChevronDown } from 'lucide-react';
import './AllAllocationDashboard.css'

const AllAllocationsDashboard: React.FC = () => {
  const [allocations, setAllocations] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<{ id: number; name: string }[]>([]);
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionModal, setActionModal] = useState<{ visible: boolean, record?: any }>({ visible: false });
  const [form, setForm] = useState({
    holiday_status_id: '',
    number_of_days: '',
    name: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [allocData, leaveTypeData] = await Promise.all([
        fetchAllAllocations(),
        fetchTimeOffTypes()
      ]);
      setAllocations(allocData);
      setLeaveTypes(leaveTypeData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch allocations or leave types.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllocations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllAllocations();
      setAllocations(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch allocations.');
    } finally {
      setLoading(false);
    }
  };

  // Club allocations by leave type
  const clubbedRows = leaveTypes.map(type => {
    const typeAllocations = allocations.filter(a => Array.isArray(a.holiday_status_id) ? a.holiday_status_id[0] === type.id : a.holiday_status_id === type.id);
    return {
      id: type.id,
      name: type.name,
      allocations: typeAllocations
    };
  });

  return (
    <div className="dashboard__section">
      <div className="dashboard__nav-breadcrumb">
        <span className="dashboard__nav-home" title="Home">🏠</span>
        <span className="dashboard__nav-sep">&gt;</span>
        <span className="dashboard__nav-module">Time Off</span>
        <span className="dashboard__nav-sep">&gt;</span>
        <span className="dashboard__nav-current">All Allocations</span>
      </div>
      <div className="dashboard__header-row">
        <h2 className="dashboard__section-title dashboard__section-title--main">All Allocations</h2>
        {/* <button className="dashboard__btn dashboard__btn-blue" onClick={fetchAllData} disabled={loading}>Refresh</button> */}
        <button className="dashboard__btn dashboard__btn-blue" onClick={() => setShowModal(true)}>
          + Allocation Request
        </button>
      </div>
      <div className="dashboard__card">
        {loading && <div className="dashboard__loading">Loading...</div>}
        {error && <div className="dashboard__error">{error}</div>}
        {clubbedRows.length > 0 ? (
          <div className="dashboard__table">
            {clubbedRows.map(row => (
              <React.Fragment key={row.id}>
                <div className="dashboard__table-row" style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #eee', padding: '8px 0', width: '100%' }}>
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
                  {/* <div>{row.id}</div> */}
                  <div >{row.name}</div>
                </div>
                {expandedRow === row.id && (
                  <div className="dashboard__table-detail" style={{ background: '#f6fbff', padding: '18px 40px', borderBottom: '1px solid #e0e7ef', borderLeft: '4px solid #1976d2', borderRadius: '0 0 8px 8px', marginBottom: '8px' }}>
                    <Table
                      columns={[
                        // { key: 'id', title: 'ID', width: 60 },
                        { key: 'number_of_days', title: 'Days', width: 80 },
                        { key: 'employee_id', title: 'Employee Name', width: 140, render: (alloc: any) => Array.isArray(alloc.employee_id) ? alloc.employee_id[1] : alloc.accrual_plan_id },
                        { key: 'allocation_type', title: 'Allocation Type', width: 140 },
                        // { key: 'accrual_plan_id', title: 'Accrual Plan', width: 140, render: (alloc: any) => Array.isArray(alloc.accrual_plan_id) ? alloc.accrual_plan_id[1] : alloc.accrual_plan_id },
                        { key: 'state', title: 'Status', width: 100, render: (alloc: any) => <span style={{ color: alloc.state === 'approved' ? '#1976d2' : '#d32f2f', fontWeight: 600 }}>{alloc.state}</span> },
                        {
                          key: 'action',
                          title: 'Action',
                          width: 180,
                          render: (alloc: any) =>
                            (alloc.state === 'confirm' || alloc.state === 'validate1') ? (
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                  className="dashboard__btn dashboard__btn-blue"
                                  style={{ padding: '4px 10px', fontSize: '14px' }}
                                  onClick={async () => {
                                    try {
                                      await approveAllocationRequest(alloc.id);
                                      fetchAllocations();
                                    } catch (err) {
                                      alert('Failed to approve allocation request');
                                    }
                                  }}
                                >
                                  Approve
                                </button>
                                <button
                                  className="dashboard__btn dashboard__btn-red"
                                  style={{ padding: '4px 10px', fontSize: '14px' }}
                                  onClick={async () => {
                                    try {
                                      await refuseAllocationRequest(alloc.id);
                                      fetchAllocations();
                                    } catch (err) {
                                      alert('Failed to refuse allocation request');
                                    }
                                  }}
                                >
                                  Refuse
                                </button>
                              </div>
                            ) : (
                              <span style={{ color: '#999' }}>—</span>
                            )
                        }]}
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
                const payload = {
                  holiday_status_id: Number(form.holiday_status_id),
                  number_of_days: Math.max(0.01, Number(form.number_of_days)),
                  name: form.name || '',
                  allocation_type: 'regular'
                };
                await createAllocationRequest(payload);
                setShowModal(false);
                setForm({ holiday_status_id: '', number_of_days: '', name: '' });
                fetchAllocations();
              } catch (err) {
                alert('Failed to create allocation request');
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
              <div className="dashboard__modal-field">
                <label>Reason/Description</label>
                <textarea value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Reason for allocation" />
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
      <Modal
        open={actionModal.visible}
        title="Take Action on Allocation"
        onCancel={() => setActionModal({ visible: false })}
        footer={null}
      >
        {actionModal.record && (
          <div>
            <p><b>Employee:</b> {Array.isArray(actionModal.record.employee_id) ? actionModal.record.employee_id[1] : 'Unknown'}</p>
            <p><b>Leave Type:</b> {Array.isArray(actionModal.record.holiday_status_id) ? actionModal.record.holiday_status_id[1] : 'Unknown'}</p>
            <p><b>Days:</b> {actionModal.record.number_of_days}</p>
            <p><b>Status:</b> {actionModal.record.state}</p>
            {actionModal.record.state === 'validate' ? (
              <div style={{ marginTop: 18, color: 'green', fontWeight: 600, fontSize: 16 }}>
                Approved allocation
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button
                  className="dashboard__btn dashboard__btn-blue"
                  style={{ padding: '6px 18px', fontSize: '15px' }}
                  disabled={!(actionModal.record.state === 'confirm' || actionModal.record.state === 'validate1')}
                  onClick={async () => {
                    try {
                      await approveAllocationRequest(actionModal.record.id);
                      setActionModal({ visible: false });
                      fetchAllocations();
                    } catch (err) {
                      alert('Failed to approve allocation request');
                    }
                  }}
                >
                  Approve
                </button>
                <button
                  className="dashboard__btn dashboard__btn-red"
                  style={{ padding: '6px 18px', fontSize: '15px' }}
                  disabled={!(actionModal.record.state === 'confirm' || actionModal.record.state === 'validate1' || actionModal.record.state === 'validate')}
                  onClick={async () => {
                    try {
                      await refuseAllocationRequest(actionModal.record.id);
                      setActionModal({ visible: false });
                      fetchAllocations();
                    } catch (err) {
                      alert('Failed to refuse allocation request');
                    }
                  }}
                >
                  Refuse
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

    </div>
  );
};

export default AllAllocationsDashboard;
