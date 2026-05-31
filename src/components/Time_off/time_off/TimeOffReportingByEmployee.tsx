import React, { useEffect, useState } from "react";
import { fetchTimeOffRequests } from "../../../services/time_offApiService";
import Table, { TableColumn } from "../../common/Table/Table";
import "./temp.css";

const STATUS_OPTIONS = ["All", "To Approve", "Approved", "Refused"];
const CURRENT_YEAR = new Date().getFullYear();
const yearOptions: number[] = Array.from(
  { length: 5 },
  (_, i) => CURRENT_YEAR - i
);

interface LeaveRecord {
  id: number;
  employee_id: [number, string];
  holiday_status_id: [number, string];
  date_from: string;
  date_to: string;
  number_of_days: number;
  number_of_hours?: number;
  state: string;
  name?: string;
  description?: string;
}

const TimeOffReportingByEmployee: React.FC = () => {
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [yearFilter, setYearFilter] = useState<number>(CURRENT_YEAR);
  const [expandedEmployee, setExpandedEmployee] = useState<string | null>(null);
  const [expandedLeaveType, setExpandedLeaveType] = useState<{
    emp: string;
    leaveType: string;
  } | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchTimeOffRequests()
      .then((data: LeaveRecord[]) => {
        setLeaveRecords(data);
        setError(null);
      })
      .catch((err: any) => {
        setError(err.message || "Failed to fetch leave records.");
      })
      .finally(() => setLoading(false));
  }, []);

  // Filter leave records
  const filteredRecords = leaveRecords.filter((r: LeaveRecord) => {
    let statusMatch =
      statusFilter === "All" ||
      (statusFilter === "To Approve" && r.state === "to_approve") ||
      (statusFilter === "Refused" && r.state === "refused") ||
      (statusFilter === "Approved" && r.state === "approved");
    let yearMatch =
      !r.date_from || new Date(r.date_from).getFullYear() === yearFilter;
    return statusMatch && yearMatch;
  });

  function getStatusLabel(state: string) {
    switch (state) {
      case "draft":
        return { label: "To Submit", color: "#757575" }; // gray
      case "confirm":
        return { label: "To Approve", color: "#0288d1" }; // blue
      case "refuse":
        return { label: "Refused", color: "#d32f2f" }; // red
      case "validate1":
        return { label: "First Approval", color: "#f9a825" }; // amber
      case "validate":
        return { label: "Approved", color: "#2e7d32" }; // green
      case "cancel":
        return { label: "Cancelled", color: "#6d4c41" }; // brown
      default:
        return { label: state, color: "#000" };
    }
  }

  // Group by employee, then leave type
  const clubbedRows = Object.entries(
    filteredRecords.reduce((acc, rec) => {
      const emp = rec.employee_id ? rec.employee_id[1] : "Unknown";
      if (!acc[emp]) acc[emp] = {};
      const leaveType = rec.holiday_status_id
        ? rec.holiday_status_id[1]
        : "Unknown";
      if (!acc[emp][leaveType]) acc[emp][leaveType] = [];
      acc[emp][leaveType].push(rec);
      return acc;
    }, {} as Record<string, Record<string, LeaveRecord[]>>)
  );

  const detailColumns: TableColumn<LeaveRecord>[] = [
    {
      key: "holiday_status_id",
      title: "Leave Type",
      width: 160,
      render: (row: LeaveRecord) =>
        row.holiday_status_id ? row.holiday_status_id[1] : "-",
    },
    {
      key: "date_from",
      title: "Start Date",
      width: 140,
      render: (row: LeaveRecord) =>
        row.date_from ? new Date(row.date_from).toLocaleString() : "-",
    },
    {
      key: "date_to",
      title: "End Date",
      width: 140,
      render: (row: LeaveRecord) =>
        row.date_to ? new Date(row.date_to).toLocaleString() : "-",
    },
    {
      key: "number_of_days",
      title: "Duration (Days)",
      width: 120,
      render: (row: LeaveRecord) => row.number_of_days?.toFixed(2),
    },
    // {
    //   key: "number_of_hours",
    //   title: "Duration (Hours)",
    //   width: 120,
    //   render: (row: LeaveRecord) => row.number_of_hours?.toFixed(2) ?? "-",
    // },
    {
      key: "state",
      title: "Status",
      width: 140,
      render: (row: LeaveRecord) => {
        const { label, color } = getStatusLabel(row.state);

        return (
          <span
            style={{
              display: "inline-block",
              padding: "0.3rem 0.8rem",
              borderRadius: "16px",
              fontSize: "0.8rem",
              fontWeight: 600,
              backgroundColor: color,
              color: "#fff", // white text for contrast
              minWidth: "90px",
              textAlign: "center",
            }}
          >
            {label}
          </span>
        );
      },
    },
    {
      key: "description",
      title: "Description",
      width: 220,
      render: (row: LeaveRecord) => row.description || row.name || "-",
    },
  ];

  // Counts by status
  const totalRequests = filteredRecords.length;

  const totalDaysRequested = filteredRecords.reduce(
    (sum, r) => sum + (r.number_of_days || 0),
    0
  );

  const approvedDays = filteredRecords
    .filter((r) => r.state === "validate")
    .reduce((sum, r) => sum + (r.number_of_days || 0), 0);

  const pendingDays = filteredRecords
    .filter((r) => r.state === "confirm")
    .reduce((sum, r) => sum + (r.number_of_days || 0), 0);

  const refusedDays = filteredRecords
    .filter((r) => r.state === "refuse")
    .reduce((sum, r) => sum + (r.number_of_days || 0), 0);

  const cancelledDays = filteredRecords
    .filter((r) => r.state === "cancel")
    .reduce((sum, r) => sum + (r.number_of_days || 0), 0);

  const totalEmployees = clubbedRows.length;

  return (
    <div>
      <div className="dashboard__section dashboard__reporting">
        <div className="dashboard__reporting-main dashboard__reporting-main--centered">
          {/* Left panel for filters */}
          {/* <aside className="dashboard__reporting-filters dashboard__reporting-filters--filled">
            <div
              className="dashboard__reporting-section-title"
              style={{
                textAlign: "left",
                fontSize: "1.5rem",
                paddingBottom: "1.2rem",
                paddingTop: "0.2rem",
              }}
            >
              Time Off Reporting Filters
            </div>
            <div className="dashboard__filter-group">
              <div className="dashboard__filter-title">STATUS</div>
              <select
                className="dashboard__filter-select"
                style={{
                  width: "100%",
                  padding: "8px 14px",
                  borderRadius: 4,
                  border: "1px solid #1765ad",
                  fontSize: "15px",
                  color: "#1765ad",
                  fontWeight: 500,
                  background: "#e6f0fa",
                  marginBottom: 8,
                }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div className="dashboard__filter-group">
              <div className="dashboard__filter-title">YEAR</div>
              <select
                className="dashboard__filter-select"
                style={{ textAlign: "left" }}
                value={yearFilter}
                onChange={(e) => setYearFilter(Number(e.target.value))}
              >
                {[CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </aside> */}

          {/* Main reporting content */}
          <div className="dashboard__reporting-content dashboard__reporting-content--centered">
            <div className="dashboard__analysis-bar">
              {/* <div className="dashboard__analysis-title">Time Off Analysis</div> */}
              <div className="dashboard__summary-cards dashboard__summary-cards--modern">
                {/* Employees */}
                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">
                    Total Employees
                  </div>
                  <div className="dashboard__summary-value">
                    {totalEmployees}
                  </div>
                </div>

                {/* Requests */}
                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">
                    Total Leave Requests
                  </div>
                  <div className="dashboard__summary-value">
                    {totalRequests}
                  </div>
                </div>

                {/* Days - breakdown */}
                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">
                    Leave Days Requested
                  </div>
                  <div className="dashboard__summary-value">
                    {totalDaysRequested.toFixed(2)}
                  </div>
                </div>

                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">Approved Days</div>
                  <div className="dashboard__summary-value">
                    {approvedDays.toFixed(2)}
                  </div>
                </div>

                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">Pending Days</div>
                  <div className="dashboard__summary-value">
                    {pendingDays.toFixed(2)}
                  </div>
                </div>

                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">Refused Days</div>
                  <div className="dashboard__summary-value">
                    {refusedDays.toFixed(2)}
                  </div>
                </div>

                <div className="dashboard__summary-card dashboard__summary-card--modern">
                  <div className="dashboard__summary-title">Cancelled Days</div>
                  <div className="dashboard__summary-value">
                    {cancelledDays.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            {loading && <div className="dashboard__loading">Loading...</div>}
            {error && <div className="dashboard__error">{error}</div>}

            <div className="dashboard__card dashboard__card--reporting dashboard__card--modern">
              <table className="reporting-table">
                <thead>
                  <tr>
                    {/* <th>Employee</th>
                    <th>Leaves</th>
                    <th>Days</th> */}
                    <th className="reporting-table__filters">
                      {/* Filters inside header row */}
                      <div className="filters-inline">
                        {/* <label>Status:</label> */}
                        {/* <select
                          value={statusFilter}
                          onChange={(e) => setStatusFilter(e.target.value)}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select> */}

                        <label>Year:</label>
                        <select
                          value={yearFilter}
                          onChange={(e) =>
                            setYearFilter(Number(e.target.value))
                          }
                        >
                          {yearOptions.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>{/* your rows */}</tbody>
              </table>
              <div className="dashboard__table dashboard__table--grouped dashboard__table--modern">
                <div className="dashboard__table-header dashboard__table-header--modern">
                  <div style={{ width: 40 }}></div>
                  <div style={{ flex: 1 }}>Employee</div>
                  <div style={{ width: 120 }}>Leaves</div>
                  <div style={{ width: 120 }}>Days</div>
                </div>
                {clubbedRows.length > 0 ? (
                  clubbedRows.map(([emp, leaveTypeMap]) => {
                    const leaveTypeMapTyped = leaveTypeMap as Record<
                      string,
                      LeaveRecord[]
                    >;
                    const totalLeaves = Object.values(leaveTypeMapTyped).reduce(
                      (sum: number, arr: LeaveRecord[]) => sum + arr.length,
                      0
                    );
                    const totalDays = Object.values(leaveTypeMapTyped)
                      .flat()
                      .reduce(
                        (sum: number, r: LeaveRecord) =>
                          sum + (r.number_of_days || 0),
                        0
                      );
                    return (
                      <React.Fragment key={emp}>
                        <div
                          className={`dashboard__table-row dashboard__table-row--modern${
                            expandedEmployee === emp ? " expanded" : ""
                          }`}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            borderBottom: "1px solid #eee",
                            padding: "12px 0",
                            cursor: "pointer",
                            background:
                              expandedEmployee === emp ? "#e3f2fd" : "#f6f6fa",
                            transition: "background 0.2s",
                          }}
                          onClick={() =>
                            setExpandedEmployee(
                              expandedEmployee === emp ? null : emp
                            )
                          }
                        >
                          <div
                            style={{
                              width: 40,
                              fontWeight: 600,
                              color: "#6c3483",
                            }}
                          >
                            {expandedEmployee === emp ? "▼" : "▶"}
                          </div>
                          <div
                            style={{
                              flex: 1,
                              fontWeight: 600,
                              color: "#6c3483",
                            }}
                          >
                            {emp}
                          </div>
                          <div style={{ width: 120 }}>{totalLeaves}</div>
                          <div style={{ width: 120 }}>
                            {totalDays.toFixed(2)}
                          </div>
                        </div>
                        {expandedEmployee === emp && (
                          <div style={{ marginLeft: 40 }}>
                            <div className="dashboard__table-header dashboard__table-header--modern">
                              <div style={{ width: 40 }}></div>
                              <div style={{ flex: 1 }}>Leave Type</div>
                              <div style={{ width: 120 }}>Leaves</div>
                              <div style={{ width: 120 }}>Days</div>
                            </div>
                            {Object.entries(leaveTypeMapTyped).map(
                              ([leaveType, leaves]) => (
                                <React.Fragment key={leaveType}>
                                  <div
                                    className={`dashboard__table-row dashboard__table-row--modern${
                                      expandedLeaveType &&
                                      expandedLeaveType.emp === emp &&
                                      expandedLeaveType.leaveType === leaveType
                                        ? " expanded"
                                        : ""
                                    }`}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      borderBottom: "1px solid #eee",
                                      padding: "10px 0",
                                      cursor: "pointer",
                                      background:
                                        expandedLeaveType &&
                                        expandedLeaveType.emp === emp &&
                                        expandedLeaveType.leaveType ===
                                          leaveType
                                          ? "#eaf6ff"
                                          : "#f8f8fc",
                                      marginLeft: 20,
                                      transition: "background 0.2s",
                                    }}
                                    onClick={() =>
                                      setExpandedLeaveType(
                                        expandedLeaveType &&
                                          expandedLeaveType.emp === emp &&
                                          expandedLeaveType.leaveType ===
                                            leaveType
                                          ? null
                                          : { emp, leaveType }
                                      )
                                    }
                                  >
                                    <div style={{ width: 40 }}>
                                      {expandedLeaveType &&
                                      expandedLeaveType.emp === emp &&
                                      expandedLeaveType.leaveType === leaveType
                                        ? "▼"
                                        : "▶"}
                                    </div>
                                    <div
                                      style={{
                                        flex: 1,
                                        fontWeight: 500,
                                        color: "#015c8f",
                                      }}
                                    >
                                      {leaveType}{" "}
                                      <span
                                        style={{
                                          color: "#888",
                                          fontWeight: 400,
                                        }}
                                      >
                                        ({leaves.length})
                                      </span>
                                    </div>
                                    <div style={{ width: 120 }}>
                                      {leaves.length}
                                    </div>
                                    <div style={{ width: 120 }}>
                                      {leaves
                                        .reduce(
                                          (sum, r) =>
                                            sum + (r.number_of_days || 0),
                                          0
                                        )
                                        .toFixed(2)}
                                    </div>
                                  </div>
                                  {expandedLeaveType &&
                                    expandedLeaveType.emp === emp &&
                                    expandedLeaveType.leaveType ===
                                      leaveType && (
                                      <div
                                        className="dashboard__table-detail dashboard__table-detail--modern"
                                        style={{
                                          background: "#f8f8fc",
                                          padding: "18px 40px",
                                          borderBottom: "1px solid #e0e7ef",
                                          borderLeft: "4px solid #1976d2",
                                          borderRadius: "0 0 8px 8px",
                                          marginBottom: "8px",
                                          marginLeft: 60,
                                        }}
                                      >
                                        <Table
                                          columns={detailColumns}
                                          data={leaves}
                                          rowKey={(row: LeaveRecord) => row.id}
                                          className="dashboard__table-detail-inner"
                                        />
                                      </div>
                                    )}
                                </React.Fragment>
                              )
                            )}
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })
                ) : !loading && !error ? (
                  <div className="dashboard__empty">
                    No leave records found.
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <style>{`
.dashboard__reporting {
  display: block; /* instead of flex */
  width: 100%;
}
            .dashboard__reporting-main--centered { width: 100%; max-width: 1400px; margin: 0 auto; display: flex; gap: 2rem; }
          .dashboard__reporting-filters--filled { min-width: 260px; background: #f8f8fc; border-radius: 16px; padding: 2.5rem 1.5rem 2rem 1.5rem; box-shadow: 0 4px 24px rgba(1,92,143,0.08); height: fit-content; display: flex; flex-direction: column; align-items: flex-start; border: 1px solid #e0e7ef; }
          .dashboard__reporting-section-title { font-size: 1.5rem; font-weight: 700; color: #1765ad; margin-bottom: 2.2rem; letter-spacing: 0.5px; text-align: left; padding-bottom: 1.2rem; padding-top: 0.2rem; }
          .dashboard__filter-group { margin-bottom: 2rem; width: 100%; padding-left: 2px; }
          .dashboard__filter-title { font-size: 1rem; font-weight: 600; color: #1765ad; margin-bottom: 0.7rem; text-align: left; padding-left: 2px; }
          .dashboard__filter-btn, .dashboard__filter-select { box-sizing: border-box; }
          .dashboard__filter-btn { display: block; width: 100%; background: #fff; border: 1px solid #e0e0e0; border-radius: 6px; padding: 10px 0; margin-bottom: 8px; font-size: 1.05rem; color: #333; cursor: pointer; transition: background 0.2s, color 0.2s, border-color 0.2s; text-align: left; }
          .dashboard__filter-btn.active, .dashboard__filter-btn:focus, .dashboard__filter-btn:hover { background: #e6f0fa; color: #1765ad; border-color: #1765ad; font-weight: 600; }
          .dashboard__filter-select { width: 100%; padding: 8px 12px; border-radius: 4px; border: 1px solid #e0e0e0; font-size: 1.05rem; margin-top: 6px; text-align: left; }
          .dashboard__reporting-content--centered { flex: 1; min-width: 0; max-width: 1000px; margin: 0 auto; }
.dashboard__summary-cards--modern {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); /* responsive grid */
  gap: 1.5rem;
  margin-bottom: 2rem;
}
            .dashboard__summary-card--modern { background: #fff; border-radius: 12px; padding: 1.5rem 2.5rem; min-width: 140px; text-align: center; box-shadow: 0 4px 24px rgba(1,92,143,0.08); border: 1px solid #e0e7ef; }
          .dashboard__summary-title { font-weight: 600; font-size: 18px; color: #1765ad; margin-bottom: 0.5rem; }
          .dashboard__summary-value { font-size: 32px; color: #015c8f; font-weight: 700; }
          .dashboard__card--reporting.dashboard__card--modern { margin-top: 1.5rem; background: #fff; border-radius: 12px; box-shadow: 0 4px 24px rgba(1,92,143,0.08); border: 1px solid #e0e7ef; padding: 2rem; min-width: 0; }
          .dashboard__table--modern { width: 100%; }
          .dashboard__table-header--modern { display: flex; align-items: center; background: #f3f3f3; border-radius: 8px; font-weight: 600; color: #1765ad; font-size: 1.1rem; margin-bottom: 2px; padding: 0.7rem 0.5rem; }
          .dashboard__table-row--modern { transition: background 0.2s; }
          .dashboard__table-row--modern:hover { background: #e3f2fd !important; }
          .dashboard__table-detail--modern { background: #f8f8fc; border-radius: 8px; box-shadow: 0 2px 8px rgba(1,92,143,0.04); margin-bottom: 8px; }
          .dashboard__empty { color: #888; text-align: center; padding: 2rem; }
          .reporting-table thead th {
  background: #f9fafb;
  padding: 0.75rem 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1765ad;
  text-align: left;
}

.reporting-table__filters {
  text-align: right;
  min-width: 220px; /* enough room for filters */
}

.filters-inline {
  display: flex;
  width: fit-content;
  // gap: 1rem;
  align-items: center;
  // justify-content: flex-end;
}

.filters-inline label {
  font-size: 0.8rem;
  font-weight: 500;
  color: #374151;
}

.filters-inline select {
  padding: 4px 8px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.85rem;
}

        `}</style>
      </div>
    </div>
  );
};

export default TimeOffReportingByEmployee;
