import axiosInstance from './axiosInstance';

export interface Attendance {
  id: number;
  employee_id: [number, string];
  check_in: string;
  check_out: string;
  worked_hours: number;
  overtime_hours: number;
}

export async function fetchAttendance(): Promise<Attendance[]> {
  const response = await axiosInstance.post(
    '/web/dataset/call_kw',
    {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        model: 'hr.attendance',
        method: 'search_read',
        args: [
          [],
          [
            'id',
            'employee_id',
            'check_in',
            'check_out',
            'worked_hours',
            'overtime_hours',
          ],
        ],
        kwargs: {},
      },
    },
    { withCredentials: true }
  );
  return response.data.result;
}

export interface SaveAttendancePayload {
  employee_id: number;
  check_in: string;
  check_out: string;
}

export async function saveAttendance(payload: SaveAttendancePayload) {
  try {
    const response = await axiosInstance.post(
      '/web/dataset/call_kw/hr.attendance/web_save',
      {
        id: 92,
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.attendance',
          method: 'web_save',
          args: [
            [],
            {
              employee_id: payload.employee_id,
              check_in: payload.check_in,
              check_out: payload.check_out,
            },
          ],
          kwargs: {
            context: {
              lang: 'en_US',
              tz: 'Asia/Calcutta',
              uid: 2,
              allowed_company_ids: [1],
            },
            specification: {
              employee_id: { fields: { display_name: {} } },
              check_in: {},
              check_out: {},
              worked_hours: {},
              overtime_hours: {},
              in_mode: {},
              in_ip_address: {},
              in_browser: {},
              in_country_name: {},
              in_city: {},
              in_latitude: {},
              in_longitude: {},
              out_mode: {},
              out_ip_address: {},
              out_browser: {},
              out_country_name: {},
              out_city: {},
              out_latitude: {},
              out_longitude: {},
              display_name: {},
            },
          },
        },
      },
      { withCredentials: true }
    );
    if (response.data.error) {
      throw response.data.error;
    }
    return { success: true, data: response.data.result };
  } catch (error: any) {
    // Odoo error format or network error
    let message = 'Unknown error';
    if (error?.message) message = error.message;
    if (error?.data?.message) message = error.data.message;
    return { success: false, error: message };
  }
}
