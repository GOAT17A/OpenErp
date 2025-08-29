import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { fetchPendingApprovalActivities, approveExpenseReport } from "../../../services/expenseReportApiService";

interface ExpenseReportsToApproveProps {
  userId: number;
}

const ExpenseReportsToApprove: React.FC<ExpenseReportsToApproveProps> = ({ userId }) => {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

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
    try {
      await approveExpenseReport(resId);
      toast.success("Expense report approved!");
      loadActivities();
    } catch (err) {
      toast.error("Failed to approve expense report.");
    }
  };

  useEffect(() => {
    loadActivities();
  }, [userId]);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">Expense Reports Pending Approval</h1>
      {loading ? (
        <p>Loading...</p>
      ) : activities.length === 0 ? (
        <p>No reports waiting for approval 🎉</p>
      ) : (
        <table className="min-w-full border border-gray-300 rounded-lg">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Report Name</th>
              <th className="p-2 border">Summary</th>
              <th className="p-2 border">Deadline</th>
              <th className="p-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {activities.map((activity) => (
              <tr key={activity.id} className="hover:bg-gray-50">
                <td className="p-2 border">{activity.res_name}</td>
                <td className="p-2 border">{activity.summary}</td>
                <td className="p-2 border">{activity.date_deadline}</td>
                <td className="p-2 border text-center">
                  <button
                    onClick={() => handleApprove(activity.res_id)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Approve
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ExpenseReportsToApprove;
