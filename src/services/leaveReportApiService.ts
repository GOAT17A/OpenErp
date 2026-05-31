import axiosInstance from './axiosInstance';

// ------------------ Types ------------------
export type Many2One = [number, string];

export interface LeaveReportRow {
  id?: number;
  employee_id?: Many2One | false;
  holiday_status_id?: Many2One | false; 
  number_of_days?: number;
  number_of_hours?: number;
  leave_type?: string; // ✅ correct field instead of request_type
  date_from?: string;
  date_to?: string;
  state?: string; // draft, confirm, validate, refuse, cancel...
  name?: string; // description
}

export interface AggregatedLeaveType {
  leaveType: string;
  totalDays: number;
  totalHours: number;
  requestCount: number;
  refusedCount: number;
}

// ------------------ Fields ------------------
const REPORT_FIELDS = [
  'employee_id',
  'holiday_status_id',
  'number_of_days',
  'number_of_hours',
  'leave_type',   // ✅ fixed
  'date_from',
  'date_to',
  'state',
  'name'
];

/** Fetch raw hr.leave.report rows */
export async function fetchLeaveReport(): Promise<LeaveReportRow[]> {
  try {
    const response = await axiosInstance.post('/web/dataset/call_kw', {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'hr.leave.report',
        method: 'search_read',
        args: [[]],
        kwargs: { 
          fields: REPORT_FIELDS
        }
      }
    });
    if (response.data.error) throw new Error(response.data.error.message);
    const rows = response.data.result as LeaveReportRow[];
    console.log('[leaveReportApi] hr.leave.report rows:', rows.length);
    return rows;
  } catch (e) {
    console.warn('[leaveReportApi] hr.leave.report fetch failed.', e);
    return [];
  }
}

// Aggregation moved to component(s). Keep only raw fetch & types here to maintain thin service layer.
