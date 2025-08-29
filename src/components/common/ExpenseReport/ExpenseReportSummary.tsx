import React, { useEffect, useState } from "react";
import {
  fetchExpenseReportById,
  submitExpenseReport,
  approveExpenseReport,
  postJournalEntriesExpenseReport,
  refuseExpenseReport,
} from "../../../services/expenseReportApiService";
// import { toast } from "react-toastify";
import { useToast } from '../../../contexts/ToastContext';

interface ExpenseReportSummaryProps {
  id: number | null;
  loading?: boolean;
  className?: string;
  onCategoryCreated?: () => void;
  onCategoryUpdated?: (id: number) => void;
  onClose: () => void;
}

const ExpenseReportSummary: React.FC<ExpenseReportSummaryProps> = ({
  id,
  onClose,
  onCategoryCreated,
}) => {
  const [report, setReport] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("expense");
  const [userId, setUserId] = useState<number | null>(null);
  const [refusing, setRefusing] = useState(false);
  const [showRefuseModal, setShowRefuseModal] = useState(false);
  const [refuseReason, setRefuseReason] = useState("");
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(false)
  const [submitToManager, setSubmitToManager] = useState(false);



  useEffect(() => {
    if (id) {
      fetchExpenseReportById(id).then((res) => {
        setReport(res);
        const storedId = localStorage.getItem("userId");
        setUserId(storedId ? parseInt(storedId, 10) : null);
      });
    }
  }, [id]);

  if (!report) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    );
  }

  const handleSubmitToManager = async () => {
    try {
      setSubmitToManager(true)
      await submitExpenseReport(report.id);
      const updated = await fetchExpenseReportById(report.id);
      setReport(updated);
      // alert("Expense report submitted to manager!");
      showSuccess("Expense report submitted to manager!")
      onCategoryCreated();
      onClose()
    } catch (error) {
      showError("Failed to submit expense report.");
    } finally {
      setSubmitToManager(false)
    }
  };

  const handleApprove = async () => {
    try {
      await approveExpenseReport(report.id);
      const updated = await fetchExpenseReportById(report.id);
      setReport(updated);
      alert("Expense report approved!");
    } catch (error) {
      alert("Failed to approve expense report.");
    }
  };

  const handlePostJournalEntries = async () => {
    try {
      await postJournalEntriesExpenseReport(report.id);
      const updated = await fetchExpenseReportById(report.id);
      setReport(updated);
      alert("Journal entries posted!");
    } catch (error) {
      alert("Failed to post journal entries.");
    }
  };

  const handleRefuse = async () => {
    if (!report.id || !refuseReason.trim()) return;
    setRefusing(true);
    try {
      await refuseExpenseReport(report.id, refuseReason);
      const updated = await fetchExpenseReportById(report.id);
      setReport(updated);
      setShowRefuseModal(false);
      setRefuseReason("");
      alert("Expense report refused!");
    } catch (error) {
      alert("Failed to refuse expense report.");
    } finally {
      setRefusing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-30" />
      <div className="relative z-40 flex items-center justify-center w-full h-full">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-2xl mx-auto p-0 flex flex-col max-h-[88vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-8 pt-8 pb-4 border-b border-gray-100">
            <h2 className="text-2xl font-semibold text-gray-900">Expense Report Summary</h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl font-bold transition"
              aria-label="Close"
            >
              ×
            </button>
          </div>

          {/* Actions */}
          <div className="flex ml-5">
            {/* {report.state === "submit" && (
              <>
                <button
                  className="px-4 py-2 bg-sky-800 text-white rounded-md"
                  onClick={handleApprove}
                >
                  Approve
                </button>
                <button
                  className="px-4 py-2 bg-sky-800 text-white rounded-md"
                  onClick={() => setShowRefuseModal(true)}
                >
                  Refuse
                </button>
              </>
            )} */}
            {report.state === "draft" && (
              <button
                className="px-4 py-2 bg-sky-800 text-white rounded-md flex items-center gap-2 disabled:opacity-50"
                onClick={handleSubmitToManager}
                disabled={submitToManager}
              >
                {submitToManager ? (
                  <>
                    <div className="ml-4 animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  "Submit to Manager"
                )}
              </button>


            )}
            {report.state === "approve" && (
              <button
                className="px-4 py-2 bg-sky-800 text-white rounded-md"
                onClick={handlePostJournalEntries}
              >
                Post Journal Entries
              </button>
            )}
          </div>

          {/* Report Info */}
          <div className="  px-8 pt-4 pb-2">
            <div className="flex items-center space-x-4 mb-2">
              <div className="text-xl font-bold text-gray-800">{report.name}</div>
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-white text-sm font-semibold"
                  style={{
                    background:
                      report.state === "draft"
                        ? "#64748b"
                        : report.state === "submit"
                          ? "#f59e42"
                          : report.state === "approve"
                            ? "#3b82f6"
                            : report.state === "cancel"
                              ? "#ef4444"
                              : "#a3a3a3",
                  }}
                >
                  {report.state === "draft"
                    ? "Draft"
                    : report.state === "submit"
                      ? "Submitted"
                      : report.state === "approve"
                        ? "Approved"
                        : report.state === "cancel"
                          ? "Cancelled"
                          : report.state}
                </span>
              </div>
            </div>


            <div className="grid grid-cols-2 gap-6 mb-2 text-gray-700">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-block w-8 h-8 rounded-full bg-gray-200" />
                  <span className="font-semibold">Employee:</span>
                  <span>{report.employee_id?.[1]}</span>
                </div>
                <div><span className="font-semibold">Paid By:</span> Employee (to reimburse)</div>
                <div><span className="font-semibold">Journal:</span> Vendor Bills</div>
              </div>
              <div>
                <div><span className="font-semibold">Company:</span> {report.company_id?.[1]}</div>
                <div><span className="font-semibold">Manager:</span> —</div>
              </div>
            </div>
          </div>
          {/* Refuse Modal */}
          {showRefuseModal && (
            <div className="fixed inset-0 z-[9999] flex items-center justify-center">
              <div className="absolute inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-[9998]" onClick={onClose} />
              <div className="relative z-[9999] flex items-center justify-center w-full h-full">
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-800">Expense Report Summary</h2>
                  <button
                    onClick={() => setShowRefuseModal(false)}
                    className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl font-bold transition"
                    aria-label="Close"
                  >
                    x
                  </button>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason <span className="text-purple-600">?</span></label>
                  <input
                    type="text"
                    value={refuseReason}
                    onChange={e => setRefuseReason(e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Enter reason for refusal"
                  />
                </div>
                <div className="flex gap-4 justify-end mt-6">
                  <button
                    onClick={handleRefuse}
                    disabled={refusing || !refuseReason.trim()}
                    className="px-4 py-2 bg-sky-800 text-white rounded-md"
                  >
                    {refusing ? 'Refusing...' : 'Refuse'}
                  </button>
                  <button
                    onClick={() => setShowRefuseModal(false)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-semibold transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="px-8 border-b mb-2">
            <button
              className={`px-4 py-2 font-semibold text-purple-700 ${activeTab === "expense" ? "border-b-2 border-purple-600" : ""
                }`}
              onClick={() => setActiveTab("expense")}
            >
              Expense
            </button>
          </div>

          {/* Expense Table */}
          {activeTab === "expense" && (
            <div className="px-8 overflow-x-auto">
              <table className="min-w-full border mb-4">
                <thead className="bg-gray-50 text-gray-700">
                  <tr>
                    <th className="px-4 py-2 border">Expense Date</th>
                    <th className="px-4 py-2 border">Category</th>
                    <th className="px-4 py-2 border">Description</th>
                    <th className="px-4 py-2 border">Taxes</th>
                    <th className="px-4 py-2 border">Subtotal (Currency)</th>
                    <th className="px-4 py-2 border">Subtotal</th>
                    {/* <th className="px-4 py-2 border text-center">×</th>  */}
                  </tr>
                </thead>
                <tbody>
                  {report.expense_line_ids?.length > 0 ? (
                    report.expense_line_ids.map((line: any) => (
                      <tr key={line.id} className="text-gray-800">
                        <td className="px-4 py-2 border">{line.date}</td>
                        <td className="px-4 py-2 border">{line.product_id?.[1]}</td>
                        <td className="px-4 py-2 border">{line.name}</td>
                        <td className="px-4 py-2 border">
                          {line.tax_details?.length > 0
                            ? line.tax_details.map((t: any) => `${t.name}`)
                            : "—"}
                        </td>
                        <td className="px-4 py-2 border">$ {line.total_amount_currency?.toFixed(2) || "0.00"}</td>
                        <td className="px-4 py-2 border">$ {line.total_amount?.toFixed(2) || "0.00"}</td>
                        {/* <td className="px-4 py-2 border text-center">×</td> */}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="text-center text-gray-400 py-4">
                        No expense lines found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Totals */}
          <div className="px-8 flex justify-end mt-4 pb-8">
            <div className="w-full max-w-md text-gray-700">
              <div className="flex justify-between py-1">
                <span>Untaxed Amount:</span>
                <span className="font-semibold">S$ {report.untaxed_amount?.toFixed(2) || "0.00"}</span>
              </div>
              <div className="flex justify-between py-1">
                <span>Taxes:</span>
                <span className="font-semibold">S$ {report.total_tax_amount?.toFixed(2) || "0.00"}</span>
              </div>
              <div className="flex justify-between py-1 border-t mt-2 pt-2">
                <span className="text-lg font-bold">Total:</span>
                <span className="text-lg font-bold text-purple-700">
                  S$ {report.total_amount?.toFixed(2) || "0.00"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseReportSummary;
