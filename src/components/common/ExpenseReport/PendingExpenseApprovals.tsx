import React, { useEffect, useState } from "react";
import Table from "../Table/Table";
import {
  fetchPendingApprovalActivities,
  approveExpenseReport,
  refuseExpenseReport,
} from "../../../services/expenseReportApiService";
import { useToast } from "../../../contexts/ToastContext";

const userId = 2; // TODO: Replace with actual user context

const PendingExpenseApprovals: React.FC = () => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showRefuseModal, setShowRefuseModal] = useState(false);
  const [refuseId, setRefuseId] = useState<number | null>(null);
  const [refuseReason, setRefuseReason] = useState("");
  const [refusing, setRefusing] = useState(false);
  const [globalLoading, setGlobalLoading] = useState(false);

  const { showSuccess, showError } = useToast();

  const loadActivities = async () => {
    try {
      setLoading(true);
      const data = await fetchPendingApprovalActivities(userId);
      setActivities(data);
    } catch (err) {
      showError("Failed to Fetch", "Could not fetch pending approvals.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (resId: number) => {
    setGlobalLoading(true);
    try {
      await approveExpenseReport(resId);
      showSuccess("Approved", "Expense report approved successfully!");
      await loadActivities();
    } catch (err) {
      showError("Approval Failed", "Could not approve the expense report.");
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleOpenRefuse = (id: number) => {
    setRefuseId(id);
    setShowRefuseModal(true);
    setRefuseReason("");
  };

  const handleRefuse = async () => {
    if (!refuseId) return;
    setRefusing(true);
    setGlobalLoading(true);
    try {
      await refuseExpenseReport(refuseId, refuseReason);
      showSuccess("Refused", "Expense report refused successfully!");
      setShowRefuseModal(false);
      setRefuseId(null);
      setRefuseReason("");
      await loadActivities();
    } catch (err) {
      showError("Refusal Failed", "Could not refuse the expense report.");
    } finally {
      setRefusing(false);
      setGlobalLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const columns = [
    { key: "res_name", title: "Report Name", sortable: true },
    { key: "date_deadline", title: "Deadline", sortable: true },
    {
      key: "action",
      title: "Action",
      render: (row: any) => (
        <div className="flex gap-2 justify-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleApprove(row.res_id);
            }}
            disabled={globalLoading}
            className="px-3 py-1 bg-sky-800 text-white rounded-md disabled:opacity-50"
          >
            Approve
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleOpenRefuse(row.res_id);
            }}
            disabled={globalLoading}
            className="px-3 py-1 bg-red-600 text-white rounded-md disabled:opacity-50"
          >
            Refuse
          </button>
        </div>
      ),
      sortable: false,
    },
  ];

  return (
    <div className="p-6 relative">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">
        Pending Expense Approvals
      </h1>

      {loading ? (
        <p>Loading...</p>
      ) : activities.length === 0 ? (
        <p>No reports waiting for approval 🎉</p>
      ) : (
        <Table
          columns={columns}
          data={activities}
          rowKey={(row) => row.id}
          className="pending-approvals-table"
        />
      )}

      {/* Refuse Modal */}
      {showRefuseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
            onClick={() => !globalLoading && setShowRefuseModal(false)}
          />
          <div className="relative z-60 bg-white rounded-2xl shadow-lg p-6 max-w-md w-full">
            <h2 className="text-lg font-bold text-red-700 mb-4">
              Refuse Expense
            </h2>
            <input
              type="text"
              value={refuseReason}
              onChange={(e) => setRefuseReason(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-sky-800 focus:border-sky-800"
              placeholder="Enter reason for refusal"
              disabled={globalLoading}
            />
            <div className="flex gap-4 justify-end mt-6">
              <button
                onClick={handleRefuse}
                disabled={!refuseReason.trim() || globalLoading}
                className="px-4 py-2 bg-sky-800 text-white rounded-md"
              >
                {refusing ? "Refusing..." : "Refuse"}
              </button>
              <button
                onClick={() => !globalLoading && setShowRefuseModal(false)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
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

export default PendingExpenseApprovals;
