import React, { useEffect, useState } from "react";
import './MyTimeOffDashboard.scss';
import { useToast } from "../../../contexts/ToastContext";
import {
  fetchTimeOffRequests,
  fetchEmployeeIdByUserId,
  fetchTimeOffTypes,
  createTimeOffRequest,
} from "../../../services/time_offApiService";
import Table, { TableColumn } from "../../common/Table/Table";
import { authService } from "../../../services/authService";

interface TimeOff {
  id: number;
  name: string;
  employee_id?: [number, string];
  holiday_status_id?: [number, string];
  date_from: string;
  date_to: string;
  number_of_days: number;
  reason?: string;
  state?: string;
  duration_display?: string;
}

const MyTimeOffDashboard: React.FC = () => {
  const { showSuccess } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    holiday_status_id: "",
    date_from: "",
    date_to: "",
    number_of_days: 1,
    reason: "",
  });
  const [leaveTypes, setLeaveTypes] = useState<{ id: number; name: string }[]>(
    []
  );

  useEffect(() => {
    fetchLeaveTypes();
  }, []);

  const fetchLeaveTypes = async () => {
    try {
      const types = await fetchTimeOffTypes();
      setLeaveTypes(types);
    } catch {
      setLeaveTypes([]);
    }
  };

  const handleFormChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    const start = new Date(formData.date_from);
    const end = new Date(formData.date_to);
    if (start > end) {
      setFormError("Invalid date range: start date is after end date.");
      // setShowForm(false);
      setFormLoading(false);
      // setFormData({
      //   name: "",
      //   holiday_status_id: "",
      //   date_from: "",
      //   date_to: "",
      //   number_of_days: 1,
      //   reason: "",
      // });
      return;
    }

    try {
      if (!employeeId) throw new Error("Employee not resolved yet. Try again in a moment.");
      if (!formData.holiday_status_id) throw new Error("Select a leave type.");
      if (!formData.date_from || !formData.date_to) throw new Error("Select start and end dates.");
      const payload = {
        name: (formData.name || "Time Off Request").trim(),
        holiday_status_id: parseInt(formData.holiday_status_id),
        request_date_from: formData.date_from,
        request_date_to: formData.date_to,
        employee_id: employeeId,
      };
      console.log('[MyTimeOff] Creating request', payload);
      await createTimeOffRequest(payload);
      console.log('[MyTimeOff] Create succeeded');
      setShowForm(false);
      setFormData({
        name: "",
        holiday_status_id: "",
        date_from: "",
        date_to: "",
        number_of_days: 1,
        reason: "",
      });
      fetchMyTimeOffList();
    } catch (err: any) {
      setFormError(err.message || "Failed to create time off request.");
      console.error('[MyTimeOff] Create failed', err);
    } finally {
      setFormLoading(false);
    }
  };
  const [timeOffData, setTimeOffData] = useState<TimeOff[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = authService.getCurrentUser();
  const [employeeId, setEmployeeId] = useState<number | null>(null);

  // Auto-calc number_of_days whenever start/end date changes
  useEffect(() => {
    if (formData.date_from && formData.date_to) {
      const start = new Date(formData.date_from);
      const end = new Date(formData.date_to);

      if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
        // inclusive difference (+1)
        const diffTime = end.getTime() - start.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

        setFormData((prev) => ({ ...prev, number_of_days: diffDays }));
      }
    }
  }, [formData.date_from, formData.date_to]);

  useEffect(() => {
    // Map user id to employee id and name
    const fetchEmployee = async () => {
      const userId = user ? Number(user.id) : null;
      if (userId) {
        const empId = await fetchEmployeeIdByUserId(userId);
        setEmployeeId(empId);
        // Optionally fetch employee name from backend if needed
  // employeeName no longer required for create payload
      }
    };
    fetchEmployee();
  }, [user]);

  useEffect(() => {
    if (employeeId) {
      fetchMyTimeOffList();
    }
  }, [employeeId]);

  const fetchMyTimeOffList = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTimeOffRequests();
      // Filter requests to only those belonging to the logged-in employee id
      const filtered = data.filter(
        (req: TimeOff) =>
          req.employee_id && employeeId && req.employee_id[0] === employeeId
      );
      setTimeOffData(filtered);
      showSuccess("Time Off Loaded", "Time off data loaded successfully.");
    } catch (err: any) {
      setError(err.message || "Failed to fetch time off requests.");
    } finally {
      setLoading(false);
    }
  };

  const columns: TableColumn<TimeOff>[] = [
    // { key: 'id', title: 'ID', sortable: true },
    { key: "name", title: "Request Name", sortable: true },
    {
      key: "employee_id",
      title: "Employee",
  render: (row) => (row.employee_id ? row.employee_id[1] : ""),
      sortable: false,
    },
    {
      key: "holiday_status_id",
      title: "Leave Type",
      render: (row) => (row.holiday_status_id ? row.holiday_status_id[1] : ""),
      sortable: false,
    },
    {
      key: "date_from",
      title: "Start Date",
      sortable: true,
      render: (row) => formatDate(row.date_from),
    },
    {
      key: "date_to",
      title: "End Date",
      sortable: true,
      render: (row) => formatDate(row.date_to),
    },
    { key: "number_of_days", title: "Days", sortable: true },
    {
      key: "state",
      title: "Status",
      sortable: true,
      render: (row) => {
        const { label, color } = getStatusLabel(row.state || "");
  return <span className="status-pill" style={{ backgroundColor: color }}>{label}</span>;
      },
    },
    {
      key: "duration_display",
      title: "Duration",
      render: (row) => row.duration_display || "",
      sortable: false,
    },
  ];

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

  function formatDate(dateString: string) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }

  return (
    <div className="dashboard__section">
      {/* Top Navigation Breadcrumb (matches other modules) */}
      {/* <div className="dashboard__nav-breadcrumb">
        <span className="dashboard__nav-home" title="Home">🏠</span>
        <span className="dashboard__nav-sep">&gt;</span>
        <span className="dashboard__nav-module">Time Off</span>
        <span className="dashboard__nav-sep">&gt;</span>
        <span className="dashboard__nav-current">My Time Off</span>
        {employeeName && (
          <span style={{ marginLeft: '1rem', color: '#1976d2', fontWeight: 600 }}>
            Logged in as: {employeeName}
          </span>
        )}
      </div> */}
      <div className="dashboard__header-row">
        <h2 className="dashboard__section-title dashboard__section-title--main">
          My Time Off Requests
        </h2>
        {/* <button className="dashboard__btn dashboard__btn-blue" onClick={fetchMyTimeOffList} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button> */}
        <button
          className="dashboard__btn dashboard__btn-blue"
          onClick={() => setShowForm(true)}
          disabled={!employeeId}
          title={!employeeId ? 'Resolving employee profile…' : '+ Time Off Request'}
          style={!employeeId ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
        >
          + Time Off Request
        </button>
      </div>
      {error && <div className="dashboard__error">{error}</div>}
      <div className="dashboard__card">
        {loading && <div className="dashboard__loading">Loading...</div>}
        <div className="dashboard__table-wrapper">
          <Table
            columns={columns}
            data={timeOffData}
            rowKey={(row) => row.id}
            className="dashboard__table"
          />
        </div>
      </div>
      {showForm && (
        <div className="dashboard__modal-overlay">
          <div className="dashboard__modal">
            <h2 className="dashboard__modal-title">New Time Off Request</h2>
            <form onSubmit={handleFormSubmit} className="dashboard__modal-form">
              <div className="dashboard__modal-field">
                <label>Request Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="dashboard__modal-field">
                <label>Leave Type</label>
                <select
                  name="holiday_status_id"
                  value={formData.holiday_status_id}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select Leave Type</option>
                  {leaveTypes && leaveTypes.length > 0 ? (
                    leaveTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))
                  ) : (
                    <option disabled>Loading leave types...</option>
                  )}
                </select>
              </div>
              <div className="dashboard__modal-field date-range">
                <label className="date-range__label">Date Range</label>
                <div className="date-range__inputs">
                  <input
                    type="date"
                    name="date_from"
                    value={formData.date_from}
                    onChange={handleFormChange}
                    required
                    aria-label="Start date"
                  />
                  <span className="date-range__sep" aria-hidden="true">to</span>
                  <input
                    type="date"
                    name="date_to"
                    value={formData.date_to}
                    onChange={handleFormChange}
                    required
                    aria-label="End date"
                  />
                </div>
              </div>
              <div className="dashboard__modal-field">
                <label>Number of Days</label>
                <input
                  type="number"
                  name="number_of_days"
                  value={formData.number_of_days}
                  readOnly
                  style={{ backgroundColor: "#f0f0f0", cursor: "not-allowed" }}
                />
              </div>
              <div className="dashboard__modal-field">
                <label>Reason</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleFormChange}
                />
              </div>
              {formError && (
                <div
                  className="dashboard__error"
                  style={{ color: "#d32f2f", marginBottom: 8 }}
                >
                  {formError}
                </div>
              )}
              <div className="dashboard__modal-actions">
                <button
                  type="submit"
                  className="dashboard__modal-save"
                  disabled={formLoading}
                >
                  {formLoading ? "Submitting..." : "Save & Close"}
                </button>
                <button
                  type="button"
                  className="dashboard__modal-discard"
                  onClick={() => setShowForm(false)}
                  disabled={formLoading}
                >
                  Discard
                </button>
              </div>
            </form>
            <button
              className="dashboard__modal-close"
              onClick={() => setShowForm(false)}
              title="Close"
            >
              ×
            </button>
          </div>
        </div>
      )}
  {/* styles moved to SCSS */}
    </div>
  );
};

export default MyTimeOffDashboard;
