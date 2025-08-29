import React, { useEffect, useState } from "react";
import Table from '../Table/Table';
import { fetchPendingApprovalActivities, approveExpenseReport, refuseExpenseReport } from '../../../services/expenseReportApiService';
import { toast } from "react-toastify";

// TODO: Replace with actual user context
const userId = 2;

interface PendingApprovalsDashboardProps {
  onClose?: () => void;
}

const PendingApprovalsDashboard: React.FC<PendingApprovalsDashboardProps> = ({ onClose }) => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRefuseModal, setShowRefuseModal] = useState(false);
  const [refuseId, setRefuseId] = useState<number | null>(null);
  const [refuseReason, setRefuseReason] = useState('');
  const [refusing, setRefusing] = useState(false);

  // Global loading for approve/refuse actions
  const [globalLoading, setGlobalLoading] = useState(false);

  const loadActivities = async () => {
    try {
      setLoading(true);
      const data = await fetchPendingApprovalActivities(userId);
      setActivities(data);
    } catch (err) {
      toast.error("Failed to fetch pending approvals.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (resId: number) => {
    setGlobalLoading(true);
    try {
      await approveExpenseReport(resId);
      toast.success("Expense report approved!");
      await loadActivities();
      setShowRefuseModal(false);
    } catch (err) {
      toast.error("Failed to approve expense report.");
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleOpenRefuse = (id: number) => {
    setRefuseId(id);
    setShowRefuseModal(true);
    setRefuseReason('');
  };

  const handleRefuse = async () => {
    if (!refuseId) return;
    setRefusing(true);
    setGlobalLoading(true);
    try {
      await refuseExpenseReport(refuseId, refuseReason);
      toast.success('Expense report refused!');
      setShowRefuseModal(false);
      setRefuseId(null);
      setRefuseReason('');
      await loadActivities();
    } catch (err) {
      toast.error('Failed to refuse expense report.');
    } finally {
      setRefusing(false);
      setGlobalLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);


  return (
    <div className="p-8 relative max-h-[80vh] flex flex-col">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl font-bold transition"
          aria-label="Close"
          disabled={globalLoading}
        >
          &#10005;
        </button>
      )}

      <h1 className="text-2xl font-bold mb-6 text-black-600 tracking-tight">Pending Expense Approvals</h1>

      {/* Global loading overlay with updated style */}
      {globalLoading && (
        <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50 rounded-xl">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : activities.length === 0 ? (
        <p>No reports waiting for approval 🎉</p>
      ) : (
        <div className="overflow-x-auto flex-1 relative">
          <div className="max-h-[55vh] overflow-y-auto">
            <Table
              columns={[
                { key: 'res_name', title: 'Report Name', sortable: true },
                { key: 'date_deadline', title: 'Deadline', sortable: true },
                {
                  key: 'action',
                  title: 'Action',
                  render: (row: any) => (
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleApprove(row.res_id);
                        }}
                        disabled={globalLoading}
                        className="px-4 py-2 bg-sky-800 text-white rounded-md flex items-center gap-2 disabled:opacity-50"
                      >
                        <span className="material-icons" style={{ fontSize: 18 }}>Approve</span>
                      </button>

                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleOpenRefuse(row.res_id);
                        }}
                        disabled={globalLoading}
                        className="px-4 py-2 bg-red-600 text-white rounded-md flex items-center gap-2 disabled:opacity-50"
                      >
                        <span className="material-icons" style={{ fontSize: 18 }}>Refuse</span>
                      </button>
                    </div>
                  ),
                  sortable: false
                }
              ]}
              data={activities}
              rowKey={row => row.id}
              className="min-w-full shadow-sm" // removed border & rounded-xl here
            />
          </div>
        </div>
      )}

      {/* Refuse Modal */}
      {showRefuseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
            onClick={() => !globalLoading && setShowRefuseModal(false)}
          />
          <div className="relative z-60 bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-red-700">Refuse Expense</h2>
              <button
                onClick={() => !globalLoading && setShowRefuseModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl font-bold transition"
                aria-label="Close"
                disabled={globalLoading}
              >
                &#10005;
              </button>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason <span className="text-red-600">*</span> bg-sky-800
              </label>
              <input
                type="text"
                value={refuseReason}
                onChange={e => setRefuseReason(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-sky-800 focus:border-sky-800"
                placeholder="Enter reason for refusal"
                disabled={globalLoading}
              />
            </div>
            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={handleRefuse}
                // disabled={refusing || !refuseReason.trim() || globalLoading}
                className="px-4 py-2 bg-sky-800 text-white rounded-md text-sm sm:text-base max-w-full disabled:opacity-50"
              >
                {refusing ? 'Refusing...' : 'Refuse'}
              </button>
              <button
                onClick={() => !globalLoading && setShowRefuseModal(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-semibold transition shadow"
                disabled={globalLoading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

};

export default PendingApprovalsDashboard;
