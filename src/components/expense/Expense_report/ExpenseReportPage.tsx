import React, { useEffect, useState } from 'react';
import { fetchExpenseReport } from '../../../services/expenseReportApiService';
import ExpenseReportTable from '../../common/ExpenseReport/ExpenseReport';
import PendingApprovalsDashboard from '../../common/ExpenseReport/PendingApprovalsDashboard';
import ExpenseReportSummary from '../../common/ExpenseReport/ExpenseReportSummary';

interface ExpenseRepo {
  id: number;
  name: string;
  employee_id: [number, string];
  payment_state: string;
  total_amount: number;
  state: string;
}

// 🔹 Mapping from Odoo states → UI states
const stateLabels: Record<string, string> = {
  draft: "To Submit",
  submit: "Submitted",
  approve: "Approved",
  post: "Posted",
  done: "Done",
  cancel: "Refused",
};

const ExpenseReportPage: React.FC = () => {
  const [showPendingApprovals, setShowPendingApprovals] = useState(false);
  const [expenseData, setExpenseData] = useState<ExpenseRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const expenseReportResponse = await fetchExpenseReport();
      console.log("Raw Expense Report Response: ", expenseReportResponse);

      // 🔹 Map states & payment status
      const mappedData = expenseReportResponse.map((report: ExpenseRepo) => {
        const mappedState = stateLabels[report.state] || report.state;

        let mappedPayment = "";
        if (report.state === "done") {
          mappedPayment = "Done";
        } else if (report.state === "approve") {
          // only when approved but not paid
          mappedPayment = "Not Paid";
        }

        return {
          ...report,
          state: mappedState,
          payment_state: mappedPayment,
        };
      });

      console.log("Mapped Expense Report Data: ", mappedData);
      setExpenseData(mappedData);
    } catch (error) {
      console.log("Error in ExpenseReport: ", error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: 'id', title: 'ID', sortable: true },
    {
      key: 'employee_name',
      title: 'Employee',
      render: (row: ExpenseRepo) => (row.employee_id ? row.employee_id[1] : ''),
      sortable: false,
    },
    { key: 'total_amount', title: 'Total Amount', sortable: true },
    {
      key: 'state',
      title: 'Status',
      render: (row: ExpenseRepo) => row.state,
      sortable: true,
    },
    {
      key: 'payment_state',
      title: 'Payment Status',
      render: (row: ExpenseRepo) => row.payment_state || '',
      sortable: false,
    },
  ];

  // Open summary modal on row click
  const handleRowClick = (id: number) => {
    setSelectedReportId(id);
    setShowSummary(true);
  };

  const handleOnClose = () => {
    setShowPendingApprovals(false)
    fetchData();
  }

  const handleOnCategoryCreated = () => {
    console.log("Expense report on create function called");
    fetchData();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="spinner mb-2" />
        <span>Loading Employees...</span>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="text-lg font-semibold text-gray-800">
          Expense Report
        </h3>

        {/* <button
          className="px-4 py-2 bg-sky-800 text-white rounded-md text-sm sm:text-base max-w-full"
          onClick={() => setShowPendingApprovals(true)}
          type="button"
        >
          Pending Approvals
        </button> */}
      </div>


      <div className="overflow-x-auto">
        <ExpenseReportTable
          columns={columns}
          data={expenseData}
          rowKey={(row: ExpenseRepo) => row.id}
          loading={loading}
          className="expense-table w-full"
          onRowClick={handleRowClick}
          onCategoryCreated={handleOnCategoryCreated}
        />
      </div>

      {/* {showPendingApprovals && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
            onClick={() => setShowPendingApprovals(false)}
            role="button"
            tabIndex={0}
            aria-label="Close pending approvals"
            onKeyDown={(e) => { if (e.key === 'Escape') setShowPendingApprovals(false); }}
          />
          <div className="relative z-60 bg-white rounded-xl shadow-2xl p-6 sm:p-8 max-w-full sm:max-w-3xl w-full mx-4 sm:mx-auto">
            <PendingApprovalsDashboard onClose={handleOnClose} />
          </div>
        </div>
      )} */}

      {showSummary && selectedReportId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
            onClick={() => setShowSummary(false)}
            role="button"
            tabIndex={0}
            aria-label="Close summary modal"
            onKeyDown={(e) => { if (e.key === 'Escape') setShowSummary(false); }}
          />
          <div className="relative z-60 bg-white rounded-xl shadow-2xl p-6 sm:p-8 max-w-full sm:max-w-3xl w-full mx-4 sm:mx-auto">
            <ExpenseReportSummary
              id={selectedReportId}
              onClose={() => setShowSummary(false)}
              onCategoryCreated={handleOnCategoryCreated}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseReportPage;
