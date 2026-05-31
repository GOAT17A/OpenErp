import React, { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import './TimeOffCalendarDashboard.scss';
import { fetchTimeOffRequests, fetchTimeOffTypes, fetchEmployeeIdByUserId, updateTimeOffRequest } from "../../../services/time_offApiService";
import { authService } from "../../../services/authService";

interface TimeOff {
  id: number;
  name: string;
  employee_id?: [number, string];
  holiday_status_id?: [number, string];
  date_from: string;
  date_to: string;
  state?: string;
  duration_display?: string;
}

const TimeOffCalendarDashboard: React.FC = () => {
  const [timeOffTypes, setTimeOffTypes] = useState<
    { id: number; name: string }[]
  >([]);
  const [filterType, setFilterType] = useState<string>("all");
  const [editEvent, setEditEvent] = useState<TimeOff | null>(null);
  const [editForm, setEditForm] = useState<any>(null);
  const [timeOffData, setTimeOffData] = useState<TimeOff[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  // Track the center (active) month for navigation
  const [activeMonth, setActiveMonth] = useState<Date>(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const user = authService.getCurrentUser();
  const [employeeId, setEmployeeId] = useState<string | null>(null);

  // Fetch available time off types
  const fetchTypes = async () => {
    try {
      const types = await fetchTimeOffTypes();
      setTimeOffTypes(types);
    } catch (err) {
      console.error("Failed to load time off types", err);
    }
  };

  // Fetch employee id for current user
  const fetchEmployeeId = async () => {
    if (!user || !user.id) return;
    try {
      const employeeIdVal = await fetchEmployeeIdByUserId(Number(user.id));
      if (employeeIdVal) {
        setEmployeeId(employeeIdVal.toString());
      }
    } catch (err) {
      console.error("Failed to fetch employee id", err);
    }
  };

  useEffect(() => {
    fetchTypes();
    fetchUserTimeOff();
    fetchEmployeeId();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  

  const fetchUserTimeOff = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTimeOffRequests();
      // Only show current user's time off
      const filtered = data.filter(
        (req: TimeOff) =>
          req.employee_id && user && req.employee_id[1] === user.name
      );
      setTimeOffData(filtered);
    } catch (err: any) {
      setError(err.message || "Failed to fetch time off requests.");
    } finally {
      setLoading(false);
    }
  };

  // Get all dates with time off
  // Fix calendarDates type assignment for typeId
  const getTimeOffDates = () => {
    type CalendarEvent = { date: Date; status: string; typeId: number };
    const calendarDates: CalendarEvent[] = [];
    timeOffData.forEach((off) => {
      if (
        filterType !== "all" &&
        String(off.holiday_status_id?.[0]) !== filterType
      )
        return;
      const start = new Date(off.date_from);
      const end = new Date(off.date_to);
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        calendarDates.push({
          date: new Date(d),
          status: off.state || "",
          typeId: off.holiday_status_id ? off.holiday_status_id[0] : 0,
        });
      }
    });
    return calendarDates;
  };

  // Highlight time off days
  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view === "month") {
      const offDates = getTimeOffDates();
      const found = offDates.find(
        (d: any) => d.date.toDateString() === date.toDateString()
      );
      if (found) {
        if (
          found.status &&
          ["validate", "confirm", "refuse"].includes(found.status)
        ) {
          return `calendar-timeoff-day calendar-timeoff-${found.status}`;
        }
        return "calendar-timeoff-day";
      }
    }
    return null;
  };

  function calculateNumberOfDays(start: string, end: string): number {
    if (!start || !end) return 1;
    const startDate = new Date(start);
    const endDate = new Date(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return 1;

    // inclusive count (e.g., Jan 1 to Jan 3 = 3 days)
    const diffTime = endDate.getTime() - startDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays > 0 ? diffDays : 1;
  }

  // Show details for selected date
  const normalizeDate = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const getDayDetails = (date: Date) => {
    const normalized = normalizeDate(date);
    return timeOffData.filter((off) => {
      const start = normalizeDate(new Date(off.date_from));
      const end = normalizeDate(new Date(off.date_to));
      return normalized >= start && normalized <= end;
    });
  };

  // Helper to check if a request is editable
  const isRequestEditable = (off: TimeOff) => {
    const now = new Date();
    const start = new Date(off.date_from);
    // Not editable if approved, started, or in the past
    const isApproved = off.state === "validate" || off.state === "approved";
    return !isApproved && now < start;
  };

  // Summary cards
  function getSummary() {
    const summary: Record<string, number> = {};
    timeOffTypes.forEach((type) => {
      summary[type.name] = timeOffData.filter(
        (off) => off.holiday_status_id && off.holiday_status_id[0] === type.id
      ).length;
    });
    return summary;
  }

  function openEditForm(event: TimeOff) {
    setEditEvent(event);
    setEditForm({
      name: event.name,
      date_from: event.date_from.split(" ")[0],
      date_to: event.date_to.split(" ")[0],
      number_of_days: (event as any).number_of_days || 1,
      reason: event.duration_display || "",
      holiday_status_id: event.holiday_status_id
        ? event.holiday_status_id[0]
        : "",
    });
  }

  function handleEditChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;

    setEditForm((prev: any) => {
      const updated = { ...prev, [name]: value };

      if (name === "date_from" || name === "date_to") {
        updated.number_of_days = calculateNumberOfDays(
          updated.date_from,
          updated.date_to
        );
      }

      return updated;
    });
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editEvent) return;
    // Validate holiday_status_id
    if (
      !editForm.holiday_status_id ||
      isNaN(parseInt(editForm.holiday_status_id))
    ) {
      alert("Please select a valid Time Off Type.");
      return;
    }
    const typeObj = timeOffTypes.find(
      (t) => t.id === parseInt(editForm.holiday_status_id)
    );
    if (!typeObj) {
      alert("Please select a valid Time Off Type.");
      return;
    }
    // Ensure employee_id is present
    if (!employeeId || !user?.name) {
      alert("Employee ID or user name missing.");
      return;
    }
    const holiday_status_id: [number, string] = [
      parseInt(editForm.holiday_status_id),
      typeObj.name,
    ];
    const employee_id: [number, string] = [parseInt(employeeId), user.name];
    const payload = {
      name: editForm.name,
      date_from: `${editForm.date_from} 00:00:00`,
      date_to: `${editForm.date_to} 23:59:59`,
      number_of_days: Number(editForm.number_of_days),
      holiday_status_id,
      employee_id,
      duration_display: editForm.reason,
    };
    if (!holiday_status_id[0] || !holiday_status_id[1]) {
      alert("Time Off Type is required.");
      return;
    }
    console.log("Submitting update payload:", payload);
    try {
      await updateTimeOffRequest(editEvent.id, payload);
      setEditEvent(null);
      setEditForm(null);
      fetchUserTimeOff();
    } catch (err: any) {
      console.error("Update error:", err);
      alert("Failed to update time off request. " + (err?.message || ""));
    }
  }

  function getStatusLabel(state: string) {
    switch (state) {
      case "draft":
        return { label: "To Submit", color: "#6c757d" }; // Grey
      case "confirm":
        return { label: "To Approve", color: "#ffc107" }; // Yellow
      case "refuse":
        return { label: "Refused", color: "#dc3545" }; // Red
      case "validate1":
        return { label: "First Approval", color: "#17a2b8" }; // Teal
      case "validate":
        return { label: "Approved", color: "#28a745" }; // Green
      case "cancel":
        return { label: "Cancelled", color: "#6f42c1" }; // Purple
      default:
        return { label: "Unknown", color: "#adb5bd" }; // Light Grey
    }
  }

  return (
    <div className="dashboard__section">
      <div className="dashboard__section-title">
        {user ? (
          <span>
            Calendar for <strong>{user.name}</strong>
            {/* {employeeId && (
              <span style={{ marginLeft: 16, fontWeight: 400, fontSize: '1.1rem', color: '#015c8f' }}>
                (Employee ID: <strong>{employeeId}</strong>)
              </span>
            )} */}
          </span>
        ) : (
          "Time Off Calendar"
        )}
      </div>
      {loading && <div className="dashboard__loading">Loading...</div>}
      {error && <div className="dashboard__error">{error}</div>}

      {/*

     <div className="dashboard__card-grid" style={{ flexWrap: 'wrap' }}>
  {Object.entries(getSummary()).map(([type, count]) => (
    <div key={type} className="dashboard__card flex flex-col items-center justify-center py-6 px-4 min-w-[120px] bg-gray-50 rounded-lg shadow-sm">
      <div className="dashboard__card-title text-base font-semibold mb-2 text-center wo">{type}</div>
      <div className="flex flex-col items-center justify-center w-full" style={{ minHeight: '60px' }}>
        <span className="dashboard__card-value text-3xl font-bold text-[#015c8f] text-center tracking-wide mb-1 font-sans flex items-center justify-center" style={{ height: '40px' }}>{String(count)}</span>
        <span className="dashboard__card-sub text-xs text-gray-500">Requests</span>
      </div>
    </div>
  ))}
</div>
*/}
      <div
        className="dashboard__filter-row "
        style={{ flexWrap: "wrap", alignItems: "center" }}
      >
        <label className="dashboard__filter-label">Filter by Type:</label>
        <select
          className="dashboard__filter-select"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All</option>
          {timeOffTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
        <div className="dashboard__legend-row">
          <div className="dashboard__legend dashboard__legend--validated">
            Approved
          </div>
          <div className="dashboard__legend dashboard__legend--approve">
            To Approve
          </div>
          <div className="dashboard__legend dashboard__legend--refused">
            Refused
          </div>
        </div>
      </div>
      <div className="dashboard__calendar-scroll">
        <div className="dashboard__calendar-card dashboard__calendar-card--multi">
          <div className="calendar-nav-row">
            <button
              className="calendar-nav-btn"
              onClick={() =>
                setActiveMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                )
              }
            >
              &lt;
            </button>
            <button
              className="calendar-nav-btn"
              onClick={() =>
                setActiveMonth(
                  (prev) => new Date(prev.getFullYear() - 1, prev.getMonth(), 1)
                )
              }
            >
              &lt;&lt;
            </button>
            <span className="calendar-nav-label">
              {activeMonth.toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              className="calendar-nav-btn"
              onClick={() =>
                setActiveMonth(
                  (prev) => new Date(prev.getFullYear() + 1, prev.getMonth(), 1)
                )
              }
            >
              &gt;&gt;
            </button>
            <button
              className="calendar-nav-btn"
              onClick={() =>
                setActiveMonth(
                  (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                )
              }
            >
              &gt;
            </button>
          </div>
          <div className="calendar-multi-row">
            <div className="calendar-month calendar-month--prev">
              <Calendar
                activeStartDate={
                  new Date(
                    activeMonth.getFullYear(),
                    activeMonth.getMonth() - 1,
                    1
                  )
                }
                value={new Date()} // 👈 highlight today's date
                tileClassName={tileClassName}
                showNeighboringMonth={false}
                onClickDay={(date) => {
                  setSelectedDate(date);
                  setActiveMonth(
                    new Date(date.getFullYear(), date.getMonth(), 1)
                  );
                }}
              />
            </div>
            <div className="calendar-month calendar-month--active">
              <Calendar
                activeStartDate={activeMonth}
                value={new Date()} // 👈 highlight today's date
                tileClassName={tileClassName}
                showNeighboringMonth={false}
                onClickDay={(date) => {
                  setSelectedDate(date);
                  setActiveMonth(
                    new Date(date.getFullYear(), date.getMonth(), 1)
                  );
                }}
              />
            </div>
            <div className="calendar-month calendar-month--next">
              <Calendar
                activeStartDate={
                  new Date(
                    activeMonth.getFullYear(),
                    activeMonth.getMonth() + 1,
                    1
                  )
                }
                value={new Date()} // 👈 highlight today's date
                tileClassName={tileClassName}
                showNeighboringMonth={false}
                onClickDay={(date) => {
                  setSelectedDate(date);
                  setActiveMonth(
                    new Date(date.getFullYear(), date.getMonth(), 1)
                  );
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="dashboard__details-card">
        <div className="dashboard__details-title">
          Details for {selectedDate.toLocaleDateString()}
        </div>
        {getDayDetails(selectedDate).length === 0 ? (
          <div className="dashboard__details-empty">
            No time off requests for this day.
          </div>
        ) : (
          <ul className="dashboard__details-list">
            {getDayDetails(selectedDate).map((off) => (
              <li key={off.id} className="dashboard__details-item">
                <span>
                  <strong>{off.name}</strong> ({off.date_from.split(" ")[0]} to{" "}
                  {off.date_to.split(" ")[0]})
                </span>
                <span>
                  {(() => {
                    const { label, color } = getStatusLabel(off.state || "");
                    return (
                      <span>
                        Status:{" "}
                        <span
                          className="status-pill"
                          style={{ backgroundColor: color }}
                        >
                          {label}
                        </span>
                      </span>
                    );
                  })()}
                </span>
                {/* {isRequestEditable(off) && (
                  <button
                    className="dashboard__edit-btn"
                    onClick={() => openEditForm(off)}
                  >Edit</button>
                )} */}
              </li>
            ))}
          </ul>
        )}
        {/* Modal for editing leave request */}
        {editEvent && (
          <div className="dashboard__modal-overlay">
            <div className="dashboard__modal">
              <button
                className="dashboard__modal-close"
                onClick={() => {
                  setEditEvent(null);
                  setEditForm(null);
                }}
              >
                &times;
              </button>
              <div className="dashboard__modal-title">Edit Leave Request</div>
              {/* Show status with color if approved */}
              <div style={{ marginBottom: 12 }}>
                Status:{" "}
                <strong
                  style={{
                    color:
                      editEvent.state === "validate" ||
                      editEvent.state === "approved"
                        ? "green"
                        : "#015c8f",
                  }}
                >
                  {editEvent.state === "validate" ||
                  editEvent.state === "approved"
                    ? "Approved"
                    : editEvent.state}
                </strong>
              </div>
              {modalError && (
                <div style={{ color: "red", marginBottom: 8 }}>
                  {modalError}
                </div>
              )}
              <form
                className="dashboard__modal-form"
                onSubmit={handleEditSubmit}
              >
                <div className="dashboard__modal-field">
                  <label>Name</label>
                  <input
                    type="text"
                    name="name"
                    value={editForm?.name || ""}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="dashboard__modal-field">
                  <label>From</label>
                  <input
                    type="date"
                    name="date_from"
                    value={editForm?.date_from || ""}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="dashboard__modal-field">
                  <label>To</label>
                  <input
                    type="date"
                    name="date_to"
                    value={editForm?.date_to || ""}
                    onChange={handleEditChange}
                    required
                  />
                </div>
                <div className="dashboard__modal-field">
                  <label>Number of Days</label>
                  <input
                    type="number"
                    name="number_of_days"
                    value={editForm?.number_of_days || 1}
                    readOnly
                  />
                </div>

                <div className="dashboard__modal-field">
                  <label>Reason</label>
                  <input
                    type="text"
                    name="reason"
                    value={editForm?.reason || ""}
                    onChange={handleEditChange}
                  />
                </div>
                <div className="dashboard__modal-field">
                  <label>Time Off Type</label>
                  <select
                    name="holiday_status_id"
                    value={editForm?.holiday_status_id || ""}
                    onChange={handleEditChange}
                    required
                  >
                    <option value="">Select Type</option>
                    {timeOffTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="dashboard__modal-actions">
                  <button type="submit" className="dashboard__modal-save">
                    Save
                  </button>
                  <button
                    type="button"
                    className="dashboard__modal-discard"
                    onClick={() => {
                      setEditEvent(null);
                      setEditForm(null);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
  {/* Styles moved to SCSS */}
    </div>
  );
};

export default TimeOffCalendarDashboard;
