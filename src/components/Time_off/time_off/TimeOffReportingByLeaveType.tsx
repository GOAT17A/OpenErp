import { useState, useEffect } from "react";
import Table from "../../common/Table/Table";
import Button from "antd/es/button";
import Spin from "antd/es/spin";
import Modal from "antd/es/modal";
import {
  AggregatedLeaveType,
  LeaveReportRow,
  Many2One,
  fetchLeaveReport,
} from "../../../services/leaveReportApiService";
import "./TimeOffReportingByLeaveType.scss";

const headlineColor = "#1765ad";

interface LeaveRecord extends LeaveReportRow {}

const TimeOffReportingByLeaveType = () => {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<LeaveRecord[]>([]);
  const [summary, setSummary] = useState<AggregatedLeaveType[]>([]);
  const [expandedType, setExpandedType] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ visible: boolean; record?: LeaveRecord }>({ visible: false });

  useEffect(() => {
    fetchLeaveReport()
      .then((raw) => {
        setRecords(raw as LeaveRecord[]);
        const local = localAggregateByLeaveType(raw as LeaveRecord[]);
        setSummary(local);
      })
      .finally(() => setLoading(false));
  }, []);

  // Local copy of previous business logic from service (will replace service usage after validation)
  function localAggregateByLeaveType(rows: LeaveRecord[]): AggregatedLeaveType[] {
    const groups: Record<string, AggregatedLeaveType> = {};
    for (const r of rows) {
      if (r.state === 'cancel') continue;
      const leaveType = (r.holiday_status_id && r.holiday_status_id[1]) || 'Unknown';
      if (!groups[leaveType]) {
        groups[leaveType] = { leaveType, totalDays: 0, totalHours: 0, requestCount: 0, refusedCount: 0 };
      }
      const g = groups[leaveType];
      const days = typeof r.number_of_days === 'number' ? r.number_of_days : 0;
      let hours: number | undefined = r.number_of_hours;
      if ((hours == null || isNaN(hours)) && r.date_from && r.date_to) {
        const fromMs = Date.parse(r.date_from);
        const toMs = Date.parse(r.date_to);
        if (!isNaN(fromMs) && !isNaN(toMs) && toMs > fromMs) {
          hours = (toMs - fromMs) / 3600000;
        }
      }
      g.totalDays += days;
      g.totalHours += hours || 0;
      g.requestCount += 1;
      if (r.state === 'refuse') g.refusedCount += 1;
    }
    return Object.values(groups).sort((a,b) => b.totalDays - a.totalDays);
  }

  const leaveTypeGroups = summary.map((s) => ({
    ...s,
    records: records.filter(
      (r) => (r.holiday_status_id && r.holiday_status_id[1]) === s.leaveType
    ),
  }));

  function getStatusLabel(state: string) {
    switch (state) {
      case "draft":
        return { label: "To Submit", color: "#6c757d" };
      case "confirm":
        return { label: "To Approve", color: "#ffc107" };
      case "refuse":
        return { label: "Refused", color: "#dc3545" };
      case "validate1":
        return { label: "First Approval", color: "#17a2b8" };
      case "validate":
        return { label: "Approved", color: "#28a745" };
      case "cancel":
        return { label: "Cancelled", color: "#6f42c1" };
      default:
        return { label: "Unknown", color: "#adb5bd" };
    }
  }

  return (
    <div className="report-leave-type">
      <div className="report-leave-type__card">
        <h2 style={{ color: headlineColor, fontWeight: 600, fontSize: 24, marginBottom: 24 }}>Time Off Analysis</h2>
        {loading ? (
          <Spin size="large" />
        ) : (
          <>
            {summary.length === 0 ? (
              <div style={{ padding: 16, color: '#666' }}>No leave data found.</div>
            ) : (
              <div className="report-leave-type__table-wrapper">
                <Table
                  columns={[
                    { title: "Leave Type", key: "leaveType" },
                    { title: "Number of Days", key: "totalDays" },
                    { title: "Number of Hours", key: "totalHours" },
                    { title: "Requests", key: "requestCount" },
                    {
                      title: "",
                      key: "expand",
                      render: (row: any) => (
                        <Button
                          size="small"
                          onClick={() =>
                            setExpandedType(
                              expandedType === row.leaveType ? null : row.leaveType
                            )
                          }
                        >
                          {expandedType === row.leaveType ? "Hide" : "Show"}
                        </Button>
                      ),
                    },
                  ]}
                  data={leaveTypeGroups}
                  rowKey={(row: any) => row.leaveType}
                />
              </div>
            )}
            {leaveTypeGroups.map(
              (typeGroup) =>
                expandedType === typeGroup.leaveType && (
                  <div key={typeGroup.leaveType} className="report-leave-type__details">
                    <div className="nested-scroll">
                      <Table
                        columns={[
                          {
                            title: "Employee",
                            key: "employee_id",
                            render: (r: LeaveRecord) => {
                              const emp = r.employee_id as Many2One | false | undefined;
                              return <span className="employee-cell" title={emp && Array.isArray(emp) ? emp[1] : 'Unknown'}>{emp && Array.isArray(emp) ? emp[1] : 'Unknown'}</span>;
                            },
                          },
                          { title: "Number of Days", key: "number_of_days" },
                          { title: "Number of Hours", key: "number_of_hours" },
                          { title: "Leave Type", key: "leave_type" },
                          {
                            title: "Start Date",
                            key: "date_from",
                            render: (r: LeaveRecord) =>
                              r.date_from ? new Date(r.date_from).toLocaleDateString() : "-",
                          },
                          {
                            title: "End Date",
                            key: "date_to",
                            render: (r: LeaveRecord) =>
                              r.date_to ? new Date(r.date_to).toLocaleDateString() : "-",
                          },
                          {
                            title: "Status",
                            key: "state",
                            render: (r: LeaveRecord) => {
                              const { label, color } = getStatusLabel(r.state || "");
                              return (
                                <span className="status-pill status-cell" style={{ backgroundColor: color }}>
                                  {label}
                                </span>
                              );
                            },
                          },
                          {
                            title: "Description",
                            key: "name",
                            render: (r: LeaveRecord) => (
                              <span
                                className="description-cell"
                                title={r.name || ''}
                              >
                                {r.name || '-'}
                              </span>
                            )
                          },
                        ]}
                        data={typeGroup.records}
                        rowKey={(r: LeaveRecord) => String(r.id || Math.random())}
                        className="nested-table"
                      />
                    </div>
                  </div>
                )
            )}
          </>
        )}
      </div>
      <Modal
        open={actionModal.visible}
        title="Take Action on Leave Record"
        onCancel={() => setActionModal({ visible: false })}
        footer={null}
      >
        {actionModal.record && (
          <div>
            <p>
              <b>Employee:</b>{" "}
              {(actionModal.record.employee_id && Array.isArray(actionModal.record.employee_id)
                ? (actionModal.record.employee_id as Many2One)[1]
                : "Unknown")}
            </p>
            <p>
              <b>Number of Days:</b> {actionModal.record.number_of_days}
            </p>
            <p>
              <b>Number of Hours:</b> {actionModal.record.number_of_hours}
            </p>
            <p>
              <b>Leave Type:</b> {actionModal.record.leave_type || '-'}
            </p>
            <p>
              <b>Start Date:</b>{" "}
              {actionModal.record.date_from
                ? new Date(actionModal.record.date_from).toLocaleDateString()
                : "-"}
            </p>
            <p>
              <b>End Date:</b>{" "}
              {actionModal.record.date_to
                ? new Date(actionModal.record.date_to).toLocaleDateString()
                : "-"}
            </p>
            <p>
              <b>Status:</b> {actionModal.record.state}
            </p>
            <p>
              <b>Description:</b> {actionModal.record.name}
            </p>
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              <Button type="primary" onClick={() => setActionModal({ visible: false })}>Approve</Button>
              <Button danger onClick={() => setActionModal({ visible: false })}>Refuse</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default TimeOffReportingByLeaveType;
