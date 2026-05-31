import React, { useEffect, useState } from "react";
import { useToast } from "../../../contexts/ToastContext";
import {
  fetchTimeOffRequests,
  createTimeOffRequest,
  fetchTimeOffTypes,
  updateTimeOffRequest,
  // fetchAllocationModes,
  // fetchEmployeeList,
  // createMultipleTimeOffRequests,
  fetchEmployeeIdByUserId,
  approveTimeOffRequest,
  refuseTimeOffRequest,
  confirmTimeOffRequest,
  validateTimeOffRequest,
} from "../../../services/time_offApiService";
import { authService } from "../../../services/authService";
import Table, { TableColumn } from "../../common/Table/Table";
import "./dashboard_timeoff.scss";

const TimeOffDashboard: React.FC = () => {
  // State declarations
  const [timeOffData, setTimeOffData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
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
  const [leaveTypes, setLeaveTypes] = useState<{ id: number; name: string }[]>([]);
  const [employeeId, setEmployeeId] = useState<number | null>(null);
  const [employeeName, setEmployeeName] = useState<string>("");
  const [showMultiForm, setShowMultiForm] = useState(false);
  const [multiFormLoading, setMultiFormLoading] = useState(false);
  const [multiFormError, setMultiFormError] = useState<string | null>(null);
  const [multiFormData, setMultiFormData] = useState<{
    timeOffType: string;
    mode: string;
    employees: number[];
    company_id?: number;
    department_id?: number;
    category_id?: number;
    start_date: string;
    end_date: string;
    description: string;
  }>({
    timeOffType: "",
    mode: "",
    employees: [],
    company_id: undefined,
    department_id: undefined,
    category_id: undefined,
    start_date: "",
    end_date: "",
    description: "",
  });
  // Dummy lists for company, department, category (replace with API if needed)
  const [companyList] = useState([{ id: 1, name: "Default Company" }]);
  const [departmentList] = useState([{ id: 1, name: "Default Department" }]);
  const [categoryList] = useState([{ id: 1, name: "Default Tag" }]);
  const [allocationModes, setAllocationModes] = useState<
    { key: string; label: string }[]
  >([]);
  const [employeeList, setEmployeeList] = useState<
    { id: number; name: string; avatar?: string }[]
  >([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editRow, setEditRow] = useState<any | null>(null);
  const [editModalError, setEditModalError] = useState<string | null>(null);
  const { showSuccess } = useToast();
  const user = authService.getCurrentUser();

  // Fetch employeeId and name from user object
  useEffect(() => {
    const fetchEmployee = async () => {
      const userId = user ? Number(user.id) : null;
      if (userId) {
        const empId = await fetchEmployeeIdByUserId(userId);
        setEmployeeId(empId);
        setEmployeeName(user ? user.name : "");
      }
    };
    fetchEmployee();
  }, [user]);

  // Initial fetch
  useEffect(() => {
    fetchTimeOffList();
    fetchLeaveTypes();
  }, []);

  // Fetch allocation modes and employee list when multi modal opens
  useEffect(() => {
    if (!showMultiForm) return;
    setMultiFormLoading(true);
    Promise.all([
      fetchAllocationModes(),
      fetchEmployeeList(),
      fetchTimeOffTypes(),
    ])
      .then(([modes, employees, types]) => {
        setAllocationModes(modes);
        setEmployeeList(employees);
        setLeaveTypes(types);
        if (modes.length > 0)
          setMultiFormData((prev) => ({ ...prev, mode: modes[0].key }));
      })
      .catch(() => {
        setAllocationModes([]);
        setEmployeeList([]);
      })
      .finally(() => setMultiFormLoading(false));
  }, [showMultiForm]);

  // Fetch time off list
  const fetchTimeOffList = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTimeOffRequests();
      setTimeOffData(data);
      showSuccess("Time Off Loaded", "Time off data loaded successfully.");
    } catch (err: any) {
      setError(err.message || "Failed to fetch time off requests.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch leave types
  const fetchLeaveTypes = async () => {
    try {
      const types = await fetchTimeOffTypes();
      setLeaveTypes(types);
    } catch {
      setLeaveTypes([]);
    }
  };

  // Single request form handlers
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
    try {
      if (!employeeId) throw new Error("No employee found for current user");
      if (!formData.holiday_status_id) throw new Error("Select a leave type.");
      if (!formData.date_from || !formData.date_to) throw new Error("Select start/end dates.");
      const payload = {
        employee_id: employeeId,
        holiday_status_id: parseInt(formData.holiday_status_id),
        request_date_from: formData.date_from,
        request_date_to: formData.date_to,
        name: (formData.name || "Time Off Request").trim(),
      };
      console.log('[TimeOffDashboard] Creating request', payload);
      await createTimeOffRequest(payload);
      console.log('[TimeOffDashboard] Create succeeded');
      setShowForm(false);
      setFormData({
        name: "",
        holiday_status_id: "",
        date_from: "",
        date_to: "",
        number_of_days: 1,
        reason: "",
      });
      fetchTimeOffList();
    } catch (err: any) {
      setFormError(err.message || "Failed to create time off request.");
      console.error('[TimeOffDashboard] Create failed', err);
    } finally {
      setFormLoading(false);
    }
  };

  // Multi-request form handler
  const handleMultiFormSubmit = async () => {
    setMultiFormLoading(true);
    setMultiFormError(null);
    try {
      if (
        !multiFormData.timeOffType ||
        !multiFormData.mode ||
        !multiFormData.start_date ||
        !multiFormData.end_date
      ) {
        setMultiFormError("Please fill all required fields.");
        setMultiFormLoading(false);
        return;
      }
      // Validate required field for allocation mode
      if (
        multiFormData.mode === "employee" &&
        multiFormData.employees.length === 0
      ) {
        setMultiFormError("Select at least one employee.");
        setMultiFormLoading(false);
        return;
      }
      if (multiFormData.mode === "company" && !multiFormData.company_id) {
        setMultiFormError("Select a company.");
        setMultiFormLoading(false);
        return;
      }
      if (multiFormData.mode === "department" && !multiFormData.department_id) {
        setMultiFormError("Select a department.");
        setMultiFormLoading(false);
        return;
      }
      if (multiFormData.mode === "category" && !multiFormData.category_id) {
        setMultiFormError("Select an employee tag.");
        setMultiFormLoading(false);
        return;
      }
      const payload: any = {
        holiday_status_id: parseInt(multiFormData.timeOffType),
        allocation_mode: multiFormData.mode,
        employee_ids:
          multiFormData.mode === "employee"
            ? multiFormData.employees
            : undefined,
        company_id:
          multiFormData.mode === "company"
            ? multiFormData.company_id
            : undefined,
        department_id:
          multiFormData.mode === "department"
            ? multiFormData.department_id
            : undefined,
        category_id:
          multiFormData.mode === "category"
            ? multiFormData.category_id
            : undefined,
        date_from: multiFormData.start_date,
        date_to: multiFormData.end_date,
        description: multiFormData.description || "",
      };
      await createMultipleTimeOffRequests(payload);
      setShowMultiForm(false);
      setMultiFormData({
        timeOffType: "",
        mode: "",
        employees: [],
        company_id: undefined,
        department_id: undefined,
        category_id: undefined,
        start_date: "",
        end_date: "",
        description: "",
      });
      await fetchTimeOffList();
      showSuccess(
        "Time Off Generated",
        "Multiple time off requests created successfully."
      );
    } catch (err: any) {
      setMultiFormError(err.message || "Failed to generate time off requests.");
    } finally {
      setMultiFormLoading(false);
    }
  };

  // Table columns
  function getApprovalButtonLabel(editRow: any) {
    if (editRow.state === "validate1") return "Second Approval";
    return "Approve";
  }

  async function handleConfirm(id: number) {
    try {
      await confirmTimeOffRequest(id);
      await fetchTimeOffList();
      showSuccess("Time Off Confirmed", "Request confirmed successfully.");
    } catch (err: any) {
      console.error("Confirmation failed:", err);
      setError(err.message || "Confirmation failed");
    }
  }

  async function handleApprove(id: number) {
    try {
      await approveTimeOffRequest(id);
      await fetchTimeOffList();
      showSuccess("Time Off Approved", "Request approved successfully.");
    } catch (err: any) {
      console.error("Approval failed:", err);
      setError(err.message || "Approval failed");
    }
  }

  async function handleValidate(id: number) {
    try {
      await validateTimeOffRequest(id);
      await fetchTimeOffList();
      showSuccess(
        "Time Off Fully Approved",
        "Request has been fully validated."
      );
    } catch (err: any) {
      console.error("Validation failed:", err);
      setError(err.message || "Validation failed");
    }
  }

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

  async function handleRefuse(id: number) {
    await refuseTimeOffRequest(id);
    fetchTimeOffList();
    showSuccess("Time Off Refused", "Request refused.");
  }

  const columns: TableColumn<any>[] = [
    // { key: 'id', title: 'ID', sortable: true },
    { key: "name", title: "Request Name", sortable: true },
    {
      key: "employee_id",
      title: "Employee",
      render: (row: any) => (row.employee_id ? row.employee_id[1] : ""),
      sortable: false,
    },
    {
      key: "holiday_status_id",
      title: "Leave Type",
      render: (row: any) =>
        row.holiday_status_id ? row.holiday_status_id[1] : "",
      sortable: false,
    },
    {
      key: "date_from",
      title: "Start Date",
      sortable: true,
      render: (row: any) => row.date_from,
    },
    {
      key: "date_to",
      title: "End Date",
      sortable: true,
      render: (row: any) => row.date_to,
    },
    { key: "number_of_days", title: "Days", sortable: true },
    {
      key: "state",
      title: "Status",
      sortable: true,
      render: (row) => {
        const { label, color } = getStatusLabel(row.state || "");
        return (
          <span
            style={{
              backgroundColor: color,
              color: "#fff",
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "0.85rem",
              fontWeight: 600,
              whiteSpace: "nowrap", // 🔑 prevents text from breaking
              display: "inline-block", // keeps pill shape
              minWidth: "90px", // optional: makes badges consistent size
              textAlign: "center",
            }}
          >
            {label}
          </span>
        );
      },
    },

    {
      key: "duration_display",
      title: "Duration",
      render: (row: any) => row.duration_display || "",
      sortable: false,
    },
    {
      key: "actions",
      title: "Actions",
      render: (row: any) => (
        <div className="timeoff-actions">
          {row.state === "draft" && (
            <button className="dashboard__btn dashboard__btn-blue" onClick={() => handleConfirm(row.id)}>Confirm</button>
          )}
          {row.state === "confirm" && (
            <button className="dashboard__btn dashboard__btn-blue" onClick={() => handleApprove(row.id)}>Approve</button>
          )}
          {row.state === "validate1" && (
            <button className="dashboard__btn dashboard__btn-blue" onClick={() => handleValidate(row.id)}>Approve</button>
          )}
          {(row.state === "confirm" || row.state === "validate1") && (
            <button className="dashboard__btn dashboard__btn-red" onClick={() => handleRefuse(row.id)}>Refuse</button>
          )}
        </div>
      ),
      sortable: false,
    },
  ];

  return (
    <div className="dashboard__section">
      {/* Breadcrumb */}
      {/* <nav className="dashboard__nav-breadcrumb" aria-label="Breadcrumb" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem', marginBottom: '1.2rem', color: '#888' }}>
        <span className="dashboard__nav-home" title="Home" style={{ color: '#1976d2', fontSize: '1.2rem', cursor: 'pointer' }}>🏠</span>
        <span className="dashboard__nav-sep" style={{ color: '#bbb' }}>/</span>
        <span className="dashboard__nav-module" style={{ color: '#333', fontWeight: 500 }}>Time Off</span>
        <span className="dashboard__nav-sep" style={{ color: '#bbb' }}>/</span>
        <span className="dashboard__nav-current" style={{ color: '#1976d2', fontWeight: 600 }}>Team Requests</span>
        {employeeName && (
          <span style={{ marginLeft: 'auto', color: '#1976d2', fontWeight: 600, fontSize: '1rem' }}>
            Logged in as: <span style={{ color: '#015c8f', fontWeight: 700 }}>{employeeName}</span>
          </span>
        )}
      </nav> */}
      <div
        className="dashboard__header-row"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.5rem",
        }}
      >
        <h2
          className="dashboard__section-title dashboard__section-title--main"
          style={{
            color: "#015c8f",
            fontSize: "2rem",
            fontWeight: 700,
            letterSpacing: "0.5px",
          }}
        >
          Team Time Off Requests
        </h2>
        <div style={{ display: "flex", gap: "1rem" }}>
          {/* <button className="dashboard__btn dashboard__btn-blue" onClick={fetchTimeOffList} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button> */}
          {/* <button className="dashboard__btn dashboard__btn-blue" onClick={() => setShowForm(true)}>
            + Create Time Off Request
          </button> */}
          {/* <button className="dashboard__btn dashboard__btn-blue" style={{ background: '#1976d2' }} onClick={() => setShowMultiForm(true)}>
            + Create Multiple Requests
          </button>  */}
        </div>
      </div>
      {error && <div className="dashboard__error">{error}</div>}
      <div className="dashboard__card">
        {loading && <div className="dashboard__loading">Loading...</div>}
        <div className="dashboard__table-wrapper">
          <Table
            columns={columns}
            data={timeOffData}
            rowKey={(row) => row.id}
          />
        </div>
      </div>
      {/* Single request modal */}
      {showForm && (
        <div
          className="dashboard__modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.18)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            className="dashboard__modal"
            style={{
              background: "#fff",
              borderRadius: 8,
              boxShadow: "0 4px 32px rgba(0,0,0,0.12)",
              padding: "32px 32px 24px 32px",
              minWidth: 400,
              maxWidth: 480,
              width: "100%",
              position: "relative",
            }}
          >
            <h2
              className="dashboard__modal-title"
              style={{
                marginBottom: 24,
                fontWeight: 600,
                fontSize: 22,
                color: "#015c8f",
              }}
            >
              New Time Off Request
            </h2>
            <form
              onSubmit={handleFormSubmit}
              className="dashboard__modal-form"
              style={{ display: "flex", flexDirection: "column", gap: 18 }}
            >
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 6 }}
              >
                <label>Request Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="Request Name"
                  required
                />
              </div>
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 6 }}
              >
                <label>Leave Type</label>
                <select
                  name="holiday_status_id"
                  value={formData.holiday_status_id}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select Type</option>
                  {leaveTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </select>
              </div>
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 6 }}
              >
                <label>Start Date</label>
                <input
                  type="date"
                  name="date_from"
                  value={formData.date_from}
                  onChange={handleFormChange}
                  required
                />
                <label>End Date</label>
                <input
                  type="date"
                  name="date_to"
                  value={formData.date_to}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 6 }}
              >
                <label>Reason</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleFormChange}
                  placeholder="Reason"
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
              <div
                className="dashboard__modal-actions"
                style={{ display: "flex", gap: 12, marginTop: 12 }}
              >
                <button
                  type="submit"
                  className="dashboard__modal-save dashboard__btn dashboard__btn-blue"
                  style={{
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    padding: "8px 18px",
                    fontWeight: 600,
                    fontSize: 16,
                    cursor: "pointer",
                  }}
                  disabled={formLoading}
                >
                  {formLoading ? "Submitting..." : "Submit"}
                </button>
                <button
                  type="button"
                  className="dashboard__modal-discard dashboard__btn"
                  style={{
                    background: "#f3f3f3",
                    color: "#333",
                    border: "none",
                    borderRadius: 4,
                    padding: "8px 18px",
                    fontWeight: 500,
                    fontSize: 16,
                    cursor: "pointer",
                  }}
                  onClick={() => setShowForm(false)}
                  disabled={formLoading}
                >
                  Discard
                </button>
              </div>
            </form>
            <button
              className="dashboard__modal-close"
              style={{
                position: "absolute",
                top: 16,
                right: 18,
                background: "none",
                border: "none",
                fontSize: 22,
                color: "#888",
                cursor: "pointer",
              }}
              onClick={() => setShowForm(false)}
              title="Close"
            >
              ×
            </button>
          </div>
        </div>
      )}
      {/* Multi-request modal */}
      {showMultiForm && (
        <div
          className="dashboard__modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.18)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            className="dashboard__modal"
            style={{
              background: "#fff",
              borderRadius: 10,
              boxShadow: "0 4px 32px rgba(0,0,0,0.12)",
              padding: "36px 36px 28px 36px",
              minWidth: 520,
              maxWidth: 650,
              width: "100%",
              position: "relative",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            {/* <h2 className="dashboard__modal-title" style={{ marginBottom: 28, fontWeight: 700, fontSize: 24, color: '#015c8f', letterSpacing: '0.5px' }}>Create Multiple Time Off Requests</h2> */}
            <form
              className="dashboard__modal-form"
              style={{ display: "flex", flexDirection: "column", gap: 22 }}
            >
              <div
                style={{
                  marginBottom: 8,
                  fontWeight: 600,
                  color: "#1976d2",
                  fontSize: 17,
                }}
              >
                Request Details
              </div>
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 8 }}
              >
                <label style={{ fontWeight: 500 }}>
                  Time Off Type{" "}
                  <span
                    title="Type of leave to allocate"
                    style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                  >
                    🛈
                  </span>
                </label>
                <select
                  name="timeOffType"
                  value={multiFormData.timeOffType}
                  onChange={(e) =>
                    setMultiFormData({
                      ...multiFormData,
                      timeOffType: e.target.value,
                    })
                  }
                  required
                  style={{
                    padding: "7px 10px",
                    borderRadius: 5,
                    border: "1px solid #bbb",
                    fontSize: 15,
                  }}
                >
                  <option value="">Select Type</option>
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
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 8 }}
              >
                <label style={{ fontWeight: 500 }}>
                  Allocation Mode{" "}
                  <span
                    title="How the time off is allocated"
                    style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                  >
                    🛈
                  </span>
                </label>
                <select
                  name="mode"
                  value={multiFormData.mode}
                  onChange={(e) =>
                    setMultiFormData({ ...multiFormData, mode: e.target.value })
                  }
                  required
                  style={{
                    padding: "7px 10px",
                    borderRadius: 5,
                    border: "1px solid #bbb",
                    fontSize: 15,
                  }}
                >
                  {allocationModes.length > 0 ? (
                    allocationModes.map((mode) => (
                      <option key={mode.key} value={mode.key}>
                        {mode.label}
                      </option>
                    ))
                  ) : (
                    <option disabled>Loading modes...</option>
                  )}
                </select>
              </div>
              <div
                style={{
                  marginBottom: 8,
                  fontWeight: 600,
                  color: "#1976d2",
                  fontSize: 17,
                }}
              >
                Select Employees
              </div>
              {/* Allocation mode dependent fields */}
              {multiFormData.mode === "employee" && (
                <div
                  className="dashboard__modal-field"
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <label style={{ fontWeight: 500 }}>
                    Employees{" "}
                    <span
                      title="Select one or more employees"
                      style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                    >
                      🛈
                    </span>
                  </label>
                  <div
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: 8,
                      minHeight: 80,
                      padding: 10,
                      background: "#fafbfc",
                    }}
                  >
                    {employeeList.length > 0 ? (
                      <div
                        style={{ display: "flex", flexWrap: "wrap", gap: 12 }}
                      >
                        {employeeList.map((emp) => (
                          <div
                            key={emp.id}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              background: multiFormData.employees.includes(
                                emp.id
                              )
                                ? "#e3f2fd"
                                : "#fff",
                              borderRadius: 6,
                              padding: "6px 14px",
                              cursor: "pointer",
                              border: multiFormData.employees.includes(emp.id)
                                ? "2px solid #1976d2"
                                : "1px solid #eee",
                              boxShadow: multiFormData.employees.includes(
                                emp.id
                              )
                                ? "0 2px 8px #1976d233"
                                : "none",
                              transition: "all 0.2s",
                            }}
                            onClick={() => {
                              setMultiFormData((prev) => {
                                const selected = prev.employees.includes(emp.id)
                                  ? prev.employees.filter((id) => id !== emp.id)
                                  : [...prev.employees, emp.id];
                                return { ...prev, employees: selected };
                              });
                            }}
                          >
                            {emp.avatar ? (
                              <img
                                src={`data:image/png;base64,${emp.avatar}`}
                                alt={emp.name}
                                style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: "50%",
                                  objectFit: "cover",
                                  border: "1px solid #ddd",
                                  boxShadow: multiFormData.employees.includes(
                                    emp.id
                                  )
                                    ? "0 0 0 2px #1976d2"
                                    : "none",
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: "50%",
                                  background: "#eee",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "#888",
                                  fontWeight: 700,
                                  fontSize: 18,
                                }}
                              >
                                {emp.name[0]}
                              </div>
                            )}
                            <span
                              style={{
                                fontWeight: 600,
                                color: "#333",
                                fontSize: 16,
                              }}
                            >
                              {emp.name}
                            </span>
                            {multiFormData.employees.includes(emp.id) && (
                              <span
                                style={{
                                  marginLeft: 6,
                                  color: "#1976d2",
                                  fontWeight: 700,
                                  fontSize: 16,
                                }}
                              >
                                ✓
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: "#888" }}>
                        Loading employees...
                      </span>
                    )}
                  </div>
                  <small style={{ color: "#888", marginTop: 4 }}>
                    Click to select/deselect employees for batch request.
                  </small>
                </div>
              )}
              {multiFormData.mode === "company" && (
                <div
                  className="dashboard__modal-field"
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <label style={{ fontWeight: 500 }}>
                    Company{" "}
                    <span
                      title="Select company"
                      style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                    >
                      🛈
                    </span>
                  </label>
                  <select
                    name="company_id"
                    value={multiFormData.company_id || ""}
                    onChange={(e) =>
                      setMultiFormData({
                        ...multiFormData,
                        company_id: Number(e.target.value),
                      })
                    }
                    required
                    style={{
                      padding: "7px 10px",
                      borderRadius: 5,
                      border: "1px solid #bbb",
                      fontSize: 15,
                    }}
                  >
                    <option value="">Select Company</option>
                    {companyList.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {multiFormData.mode === "department" && (
                <div
                  className="dashboard__modal-field"
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <label style={{ fontWeight: 500 }}>
                    Department{" "}
                    <span
                      title="Select department"
                      style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                    >
                      🛈
                    </span>
                  </label>
                  <select
                    name="department_id"
                    value={multiFormData.department_id || ""}
                    onChange={(e) =>
                      setMultiFormData({
                        ...multiFormData,
                        department_id: Number(e.target.value),
                      })
                    }
                    required
                    style={{
                      padding: "7px 10px",
                      borderRadius: 5,
                      border: "1px solid #bbb",
                      fontSize: 15,
                    }}
                  >
                    <option value="">Select Department</option>
                    {departmentList.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {multiFormData.mode === "category" && (
                <div
                  className="dashboard__modal-field"
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <label style={{ fontWeight: 500 }}>
                    Employee Tag{" "}
                    <span
                      title="Select employee tag"
                      style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                    >
                      🛈
                    </span>
                  </label>
                  <select
                    name="category_id"
                    value={multiFormData.category_id || ""}
                    onChange={(e) =>
                      setMultiFormData({
                        ...multiFormData,
                        category_id: Number(e.target.value),
                      })
                    }
                    required
                    style={{
                      padding: "7px 10px",
                      borderRadius: 5,
                      border: "1px solid #bbb",
                      fontSize: 15,
                    }}
                  >
                    <option value="">Select Tag</option>
                    {categoryList.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div
                style={{
                  marginBottom: 8,
                  fontWeight: 600,
                  color: "#1976d2",
                  fontSize: 17,
                }}
              >
                Date & Description
              </div>
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "row", gap: 18 }}
              >
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <label style={{ fontWeight: 500 }}>Start Date</label>
                  <input
                    type="date"
                    name="start_date"
                    value={multiFormData.start_date || ""}
                    onChange={(e) =>
                      setMultiFormData({
                        ...multiFormData,
                        start_date: e.target.value,
                      })
                    }
                    required
                    style={{
                      padding: "7px 10px",
                      borderRadius: 5,
                      border: "1px solid #bbb",
                      fontSize: 15,
                    }}
                  />
                </div>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  <label style={{ fontWeight: 500 }}>End Date</label>
                  <input
                    type="date"
                    name="end_date"
                    value={multiFormData.end_date || ""}
                    onChange={(e) =>
                      setMultiFormData({
                        ...multiFormData,
                        end_date: e.target.value,
                      })
                    }
                    required
                    style={{
                      padding: "7px 10px",
                      borderRadius: 5,
                      border: "1px solid #bbb",
                      fontSize: 15,
                    }}
                  />
                </div>
              </div>
              <div
                className="dashboard__modal-field"
                style={{ display: "flex", flexDirection: "column", gap: 8 }}
              >
                <label style={{ fontWeight: 500 }}>
                  Description{" "}
                  <span
                    title="Optional"
                    style={{ color: "#888", fontSize: 13, marginLeft: 4 }}
                  >
                    🛈
                  </span>
                </label>
                <textarea
                  name="description"
                  placeholder="E.g. company unavailability, ..."
                  value={multiFormData.description}
                  onChange={(e) =>
                    setMultiFormData({
                      ...multiFormData,
                      description: e.target.value,
                    })
                  }
                  style={{
                    minHeight: 48,
                    padding: "7px 10px",
                    borderRadius: 5,
                    border: "1px solid #bbb",
                    fontSize: 15,
                  }}
                />
              </div>
              {multiFormError && (
                <div
                  className="dashboard__error"
                  style={{ color: "#d32f2f", marginBottom: 8 }}
                >
                  {multiFormError}
                </div>
              )}
              <div
                className="dashboard__modal-actions"
                style={{
                  display: "flex",
                  gap: 16,
                  marginTop: 18,
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  className="dashboard__modal-save dashboard__btn dashboard__btn-blue"
                  style={{
                    background: "#1976d2",
                    color: "#fff",
                    border: "none",
                    borderRadius: 5,
                    padding: "10px 22px",
                    fontWeight: 700,
                    fontSize: 17,
                    cursor: "pointer",
                    boxShadow: "0 2px 8px #1976d233",
                  }}
                  disabled={multiFormLoading}
                  onClick={handleMultiFormSubmit}
                >
                  {multiFormLoading ? "Generating..." : "Generate Time Off"}
                </button>
                <button
                  type="button"
                  className="dashboard__modal-discard dashboard__btn"
                  style={{
                    background: "#f3f3f3",
                    color: "#333",
                    border: "none",
                    borderRadius: 5,
                    padding: "10px 22px",
                    fontWeight: 600,
                    fontSize: 17,
                    cursor: "pointer",
                  }}
                  onClick={() => setShowMultiForm(false)}
                  disabled={multiFormLoading}
                >
                  Discard
                </button>
              </div>
            </form>
            <button
              className="dashboard__modal-close"
              style={{
                position: "absolute",
                top: 16,
                right: 18,
                background: "none",
                border: "none",
                fontSize: 26,
                color: "#888",
                cursor: "pointer",
              }}
              onClick={() => setShowMultiForm(false)}
              title="Close"
            >
              ×
            </button>
          </div>
        </div>
      )}
      {/* Edit modal */}
      {editModalOpen && editRow && (
        <div
          className="dashboard__modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.18)",
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            className="dashboard__modal"
            style={{
              background: "#fff",
              borderRadius: 8,
              boxShadow: "0 4px 32px rgba(0,0,0,0.12)",
              padding: "32px 32px 24px 32px",
              minWidth: 400,
              maxWidth: 480,
              width: "100%",
              position: "relative",
            }}
          >
            <h2
              className="dashboard__modal-title"
              style={{
                marginBottom: 24,
                fontWeight: 600,
                fontSize: 22,
                color: "#015c8f",
              }}
            >
              Edit Time Off Request
            </h2>
            {editModalError && (
              <div style={{ color: "red", marginBottom: 8 }}>
                {editModalError}
              </div>
            )}
            <div
              style={{
                display: "flex",
                gap: 12,
                marginTop: 12,
                justifyContent: "center",
              }}
            >
              {/* Show approval/refusal buttons for requests in valid states */}
              {["confirm", "validate1"].includes(editRow.state || "") && (
                <>
                  <button
                    className="dashboard__modal-save dashboard__btn dashboard__btn-blue"
                    style={{
                      background: "#015c8f",
                      color: "#fff",
                      border: "none",
                      borderRadius: 4,
                      padding: "8px 18px",
                      fontWeight: 600,
                      fontSize: 16,
                      cursor: "pointer",
                    }}
                    onClick={async () => {
                      setEditModalError(null);
                      try {
                        await handleApprove(editRow.id);
                        setEditModalOpen(false);
                      } catch (err: any) {
                        const msg =
                          err?.message ||
                          err?.response?.data?.error?.message ||
                          "Unknown error";
                        setEditModalError("Failed to approve request. " + msg);
                      }
                    }}
                  >
                    {getApprovalButtonLabel(editRow)}
                  </button>
                  <button
                    className="dashboard__modal-discard dashboard__btn"
                    style={{
                      background: "#f3f3f3",
                      color: "#333",
                      border: "none",
                      borderRadius: 4,
                      padding: "8px 18px",
                      fontWeight: 500,
                      fontSize: 16,
                      cursor: "pointer",
                    }}
                    onClick={async () => {
                      setEditModalError(null);
                      try {
                        await handleRefuse(editRow.id);
                        setEditModalOpen(false);
                      } catch (err: any) {
                        const msg =
                          err?.message ||
                          err?.response?.data?.error?.message ||
                          "Unknown error";
                        setEditModalError("Failed to refuse request. " + msg);
                      }
                    }}
                  >
                    Refuse
                  </button>
                </>
              )}
              <button
                className="dashboard__modal-discard dashboard__btn"
                style={{
                  background: "#f3f3f3",
                  color: "#333",
                  border: "none",
                  borderRadius: 4,
                  padding: "8px 18px",
                  fontWeight: 500,
                  fontSize: 16,
                  cursor: "pointer",
                }}
                onClick={() => setEditModalOpen(false)}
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

export default TimeOffDashboard;
