import React, { useEffect, useState, useMemo } from "react";
import {
  fetchTimeOffRequests,
  approveTimeOffRequest,
  refuseTimeOffRequest,
} from "../../../services/time_offApiService";
import { Calendar as BigCalendar, momentLocalizer } from "react-big-calendar";
import Modal from "antd/lib/modal";
import Button from "antd/lib/button";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./managerial_calendar.scss";

interface TimeOff {
  id: number;
  employee_id?: [number, string];
  holiday_status_id?: [number, string];
  date_from: string;
  date_to: string;
  number_of_days: number;
  state?: string;
}

const statusColors: Record<string, string> = {
  validate: "#6c3483", // Approved
  validate1: "#f9a825", // First Approval
  confirm: "#1976d2", // To Approve
  refuse: "#d32f2f", // Refused
  cancel: "#bdbdbd", // Cancelled
};

const localizer = momentLocalizer(moment);

const ManagerialCalendarDashboard: React.FC = () => {
  const [timeOffData, setTimeOffData] = useState<TimeOff[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLeave, setSelectedLeave] = useState<TimeOff | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const requests = await fetchTimeOffRequests();
      setTimeOffData(requests);
    } catch (err: any) {
      setError(err.message || "Failed to fetch data.");
    } finally {
      setLoading(false);
    }
  };

  const events = useMemo(
    () =>
      timeOffData.map((off) => ({
        id: off.id,
        title: `${off.employee_id?.[1]}: ${off.holiday_status_id?.[1]} (${off.number_of_days}d)`,
        start: new Date(off.date_from),
        end: new Date(off.date_to),
        resource: off,
        allDay: true,
      })),
    [timeOffData]
  );

  const eventStyleGetter = (event: any) => {
    const state = event.resource?.state || "confirm";
    return {
      style: {
        backgroundColor: statusColors[state] || "#1976d2",
        borderRadius: "8px",
        opacity: 0.85,
        color: "#fff",
        border: "none",
        fontWeight: 500,
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        cursor: "pointer",
      },
    };
  };

  const EventComponent = ({ event }: { event: any }) => {
    const off = event.resource;
    return (
      <div
        title={`Employee: ${off.employee_id?.[1]}
Leave Type: ${off.holiday_status_id?.[1]}
Status: ${statusLabels[off.state || "confirm"] || off.state}
Days: ${off.number_of_days}`}
        onClick={() => {
          setSelectedLeave(off);
          setModalVisible(true);
        }}
        style={{ userSelect: "none" }}
      >
        <span style={{ marginRight: 6 }}>
          <span
            style={{
              display: "inline-block",
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: statusColors[off.state || "confirm"] || "#1976d2",
              verticalAlign: "middle",
            }}
          />
        </span>
        {event.title}
      </div>
    );
  };

  const handleApprove = async () => {
    if (!selectedLeave) return;
    setLoading(true);
    try {
      await approveTimeOffRequest(selectedLeave.id);
      setModalVisible(false);
      await fetchAll();
    } catch (err: any) {
      let errorMsg = err.message || "Failed to approve leave.";
      if (err.response) {
        const text = await err.response.text();
        errorMsg += `\nResponse: ${text}`;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedLeave) return;
    setLoading(true);
    try {
      await refuseTimeOffRequest(selectedLeave.id);
      setModalVisible(false);
      await fetchAll();
    } catch (err: any) {
      let errorMsg = err.message || "Failed to refuse leave.";
      if (err.response) {
        const text = await err.response.text();
        errorMsg += `\nResponse: ${text}`;
      }
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const statusLabels: Record<string, string> = {
    validate: "Approved",
    validate1: "First Approval",
    confirm: "To Approve",
    refuse: "Refused",
    cancel: "Cancelled",
  };

  return (
    <div className="managerial-calendar__container">
      <h2 className="managerial-calendar__title">
        Managerial Calendar Overview
      </h2>
      {error && <div className="managerial-calendar__error">{error}</div>}

      <div className="managerial-calendar__legend">
        {/* <h4>Legend</h4> */}
        <ul>
          {Object.entries(statusColors).map(([key, color]) => (
            <li key={key}>
              <span
                style={{
                  display: "inline-block",
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: color,
                  marginRight: 6,
                  verticalAlign: "middle",
                }}
              />
              {statusLabels[key] || key}
            </li>
          ))}
        </ul>
      </div>

      <div
        className="managerial-calendar__calendar"
        style={{ height: "600px" }}
      >
        <BigCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          allDayAccessor="allDay"
          eventPropGetter={eventStyleGetter}
          components={{ event: EventComponent }}
          views={["month", "week", "day"]}
          popup
        />
      </div>
      {loading && (
        <div className="managerial-calendar__loading">Loading...</div>
      )}
      {/* <div className="managerial-calendar__legend">
        <h4>Legend</h4>
        <ul>
          <li>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#6c3483', marginRight: 6, verticalAlign: 'middle' }} /> Approved
          </li>
          <li>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#f9a825', marginRight: 6, verticalAlign: 'middle' }} /> First Approval
          </li>
          <li>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#1976d2', marginRight: 6, verticalAlign: 'middle' }} /> To Approve
          </li>
          <li>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#d32f2f', marginRight: 6, verticalAlign: 'middle' }} /> Refused
          </li>
          <li>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: '#bdbdbd', marginRight: 6, verticalAlign: 'middle' }} /> Cancelled
          </li>
        </ul>
      </div> */}

      <Modal
        title="Leave Summary"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        // footer={
        //   selectedLeave &&
        //   selectedLeave.state &&
        //   selectedLeave.state !== "validate" &&
        //   selectedLeave.state !== "refuse" &&
        //   selectedLeave.state !== "refused" ? (
        //     <>
        //       <Button type="primary" onClick={handleApprove}>
        //         Approve
        //       </Button>
        //       <Button danger onClick={handleReject}>
        //         Reject
        //       </Button>
        //     </>
        //   ) : null
        // }
      >
        {selectedLeave && (
          <div>
            <p>
              <b>Employee:</b> {selectedLeave.employee_id?.[1]}
            </p>
            <p>
              <b>Leave Type:</b> {selectedLeave.holiday_status_id?.[1]}
            </p>
            <p>
              <b>Status:</b>{" "}
              <span style={{ display: "inline-flex", alignItems: "center" }}>
                <span
                  style={{
                    display: "inline-block",
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: statusColors[selectedLeave.state || "confirm"],
                    marginRight: 6,
                  }}
                />
                {statusLabels[selectedLeave.state || "confirm"] ||
                  selectedLeave.state}
              </span>
            </p>

            <p>
              <b>Days:</b> {selectedLeave.number_of_days}
            </p>
            <p>
              <b>From:</b> {selectedLeave.date_from}
            </p>
            <p>
              <b>To:</b> {selectedLeave.date_to}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ManagerialCalendarDashboard;
