import React, { useState, useEffect } from 'react';
import Table from '../common/Table/Table';
import CommonSelect from '../common/CommnSelect/CommonSelect';
import { fetchEmployees } from '../../services/employeeApiService';
import { saveAttendance, SaveAttendancePayload } from '../../services/attendanceApiService';
import Toast, { ToastData } from '../common/Toast/Toast';

export interface AttendanceRecord {
  id: number;
  employee_id: [number, string];
  check_in: string;
  check_out: string;
  worked_hours: number;
  overtime_hours: number;
}

interface AttendanceTableProps {
  data: AttendanceRecord[];
  loading?: boolean;
  className?: string;
}

const AttendanceTable: React.FC<AttendanceTableProps> = ({ data, loading = false, className = '' }) => {
  // Converts 'YYYY-MM-DDTHH:mm' to 'YYYY-MM-DD HH:mm:00' for Odoo
function toOdooDatetime(str: string) {
  if (!str) return '';
  return str.replace('T', ' ') + ':00';
}
  const [employees, setEmployees] = useState<{ id: number; name: string }[]>([]);
  const [form, setForm] = useState<SaveAttendancePayload>({ employee_id: 0, check_in: '', check_out: '' });
  const [submitting, setSubmitting] = useState(false);
  // Local Toast State
  const [toasts, setToasts] = useState<ToastData[]>([]);

  useEffect(() => {
    fetchEmployees().then(list => setEmployees(list.map((e: any) => ({ id: e.id, name: e.name }))));
  }, []);

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: field === 'employee_id' && Array.isArray(value) ? value[0] : value }));
  };

  const showToast = (toast: Omit<ToastData, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { ...toast, id }]);
  };

  const handleToastClose = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employee_id || !form.check_in || !form.check_out) {
      showToast({ type: 'error', title: 'Validation Error', message: 'All fields are required.' });
      return;
    }
    setSubmitting(true);
    const res = await saveAttendance({
      ...form,
      check_in: toOdooDatetime(form.check_in),
      check_out: toOdooDatetime(form.check_out),
    });
    setSubmitting(false);
    if (res.success) {
      showToast({ type: 'success', title: 'Success', message: 'Attendance saved successfully.' });
      setForm({ employee_id: 0, check_in: '', check_out: '' });
    } else {
      showToast({ type: 'error', title: 'Error', message: res.error || 'Failed to save attendance.' });
    }
  };
  return (
    <div className={`attendance-table__wrapper ${className} w-full`}>
      {/* Toasts */}
      <div style={{ position: 'fixed', top: 16, right: 16, zIndex: 9999 }}>
        {toasts.map(t => (
          <Toast key={t.id} toast={t} onClose={handleToastClose} />
        ))}
      </div>
      {/* Odoo-style Attendance Form */}
      <form onSubmit={handleSubmit} className="mb-6 p-4 bg-white rounded-lg shadow border flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block mb-1 font-medium">Employee</label>
          <CommonSelect
            fieldKey="employee_id"
            value={form.employee_id ? [form.employee_id, employees.find(e => e.id === form.employee_id)?.name || ''] : null}
            options={employees}
            onChange={handleChange}
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block mb-1 font-medium">Check In</label>
          <input
            type="datetime-local"
            className="border p-2 rounded w-full"
            value={form.check_in}
            onChange={e => handleChange('check_in', e.target.value)}
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block mb-1 font-medium">Check Out</label>
          <input
            type="datetime-local"
            className="border p-2 rounded w-full"
            value={form.check_out}
            onChange={e => handleChange('check_out', e.target.value)}
          />
        </div>
        <div className="flex items-end min-w-[150px]" style={{ position: 'sticky', right: 0, alignSelf: 'flex-end', zIndex: 10 }}>
          <button
            type="submit"
            className="bg-primary text-black px-6 py-2 rounded font-semibold hover:bg-primary-dark disabled:opacity-60 shadow-lg"
            disabled={submitting}
            style={{ minWidth: 120 }}
          >
            {submitting ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </form>
      {/* Attendance Table */}
      <Table
        columns={[
          { key: 'id', title: 'ID', width: 60, align: 'center' },
          { key: 'employee', title: 'Employee', render: (row: AttendanceRecord) => row.employee_id[1] },
          { key: 'check_in', title: 'Check In', render: (row: AttendanceRecord) => row.check_in ? new Date(row.check_in).toLocaleString() : '' },
          { key: 'check_out', title: 'Check Out', render: (row: AttendanceRecord) => row.check_out ? new Date(row.check_out).toLocaleString() : '' },
          { key: 'worked_hours', title: 'Worked Hours', align: 'center' ,render: (row:  AttendanceRecord) => row.worked_hours ? row.worked_hours.toFixed(2) : ''},
          { key: 'overtime_hours', title: 'Overtime Hours', align: 'center' ,render: (row: AttendanceRecord) => row.overtime_hours ? row.overtime_hours.toFixed(2) : ''},
        ]}
        data={data}
        rowKey={row => row.id}
        className="border rounded-lg shadow-sm text-sm"
      />
      {loading && (
        <div className="attendance-table__loading absolute inset-0 flex items-center justify-center bg-white bg-opacity-60 z-10">
          <span className="text-primary">Loading...</span>
        </div>
      )}
    </div>
  );
};

export default AttendanceTable;
