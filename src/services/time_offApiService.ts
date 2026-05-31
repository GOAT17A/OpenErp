
import axiosInstance from './axiosInstance';

// Generic Odoo action/write response is usually boolean; create returns number (new id)
export type OdooBooleanResult = boolean;
export type OdooId = number;
export type WizardId = number;

export interface TimeOffType {
  id: number;
  name: string;
  color: number;
  active: boolean;
  allocation_type: string;
  requires_allocation: string;
  employee_requests: string;
  leave_validation_type: string;
}

export interface TimeOff {
  id: number;
  name: string;
  employee_id: [number, string];
  holiday_status_id: [number, string]; 
  date_from: string;
  date_to: string;
  state: string; 
  number_of_days: number;
  request_date_from?: string;
  request_date_to?: string;
  duration_display?: string;
}

// Approve a time off request
export async function approveTimeOffRequest(id: number): Promise<OdooBooleanResult> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'action_approve',
      args: [[id]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function confirmTimeOffRequest(id: number): Promise<OdooBooleanResult> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'action_confirm',
      args: [[id]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function validateTimeOffRequest(id: number): Promise<OdooBooleanResult> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'action_validate',
      args: [[id]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


// Refuse a time off request
export async function refuseTimeOffRequest(id: number): Promise<OdooBooleanResult> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'action_refuse',
      args: [[id]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}
// Create multiple time off requests via hr.leave.generate.multi.wizard
// export interface TimeOffGenerateAction {
//   // Typical Odoo action dict subset (we keep only commonly used keys; extend as needed)
//   type?: string;
//   name?: string;
//   res_model?: string;
//   res_id?: number;
//   domain?: any;
//   views?: any;
//   target?: string;
// }

// export type TimeOffGenerateResult = TimeOff[] | TimeOffGenerateAction | boolean | null;

// export async function createMultipleTimeOffRequests(data: {
//   holiday_status_id: number;
//   allocation_mode: string;
//   employee_ids?: number[];
//   company_id?: number;
//   department_id?: number;
//   category_id?: number;
//   date_from: string;
//   date_to: string;
//   description?: string;
// }): Promise<TimeOffGenerateResult> {
//   // Prepare payload for wizard
//   const payload: any = {
//     holiday_status_id: data.holiday_status_id,
//     allocation_mode: data.allocation_mode,
//     employee_ids: data.employee_ids || [],
//     company_id: data.company_id,
//     department_id: data.department_id,
//     category_id: data.category_id,
//     date_from: data.date_from,
//     date_to: data.date_to,
//     name: data.description || '',
//   };
//   // Create wizard record
//   const wizardRes = await axiosInstance.post('/web/dataset/call_kw/hr.leave.generate.multi.wizard', {
//     jsonrpc: '2.0',
//     method: 'call',
//     params: {
//       model: 'hr.leave.generate.multi.wizard',
//       method: 'create',
//       args: [payload],
//       kwargs: {}
//     }
//   });
//   if (wizardRes.data.error) throw new Error(wizardRes.data.error.message);
//   const wizardId: WizardId = wizardRes.data.result;
//   // Call action_generate_time_off to actually create the leaves
//   const actionRes = await axiosInstance.post('/web/dataset/call_kw/hr.leave.generate.multi.wizard', {
//     jsonrpc: '2.0',
//     method: 'call',
//     params: {
//       model: 'hr.leave.generate.multi.wizard',
//       method: 'action_generate_time_off',
//       args: [[wizardId]],
//       kwargs: {}
//     }
//   });
//   if (actionRes.data.error) throw new Error(actionRes.data.error.message);
//   return actionRes.data.result as TimeOffGenerateResult;
// }
// // Fetch allocation modes for multiple requests (By Employee, By Company, By Department, By Employee Tag)
// export async function fetchAllocationModes(): Promise<{ key: string; label: string }[]> {
//   const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave.generate.multi.wizard', {
//     jsonrpc: '2.0',
//     method: 'call',
//     params: {
//       model: 'hr.leave.generate.multi.wizard',
//       method: 'fields_get',
//       args: [],
//       kwargs: { attributes: ['selection'] }
//     }
//   });
//   if (response.data.error) throw new Error(response.data.error.message);
//   const selection = response.data.result.allocation_mode.selection;
//   return selection.map(([key, label]: [string, string]) => ({ key, label }));
// }
// // Fetch all employees for multi-request form
// export interface EmployeeListItem { id: number; name: string; avatar?: string }
// export async function fetchEmployeeList(): Promise<EmployeeListItem[]> {
//   const response = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
//     jsonrpc: '2.0',
//     method: 'call',
//     params: {
//       model: 'hr.employee',
//       method: 'search_read',
//       args: [[]],
//       kwargs: { fields: ['id', 'name', 'image_128'] }
//     }
//   });
//   if (response.data.error) throw new Error(response.data.error.message);
//   return response.data.result.map((emp: any) => ({ id: emp.id, name: emp.name, avatar: emp.image_128 }));
// }
// // (moved import to top)



export async function fetchTimeOffRequests(): Promise<TimeOff[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave",
      method: "search_read",
      args: [],
      kwargs: {
        fields: [
          "name",
          "employee_id",
          "holiday_status_id",
          "date_from",
          "date_to",
          "state",
          "number_of_days",
          "request_date_from",
          "request_date_to",
          "duration_display"
        ],
        order: "id desc"
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}
// Utility: fetch employee_id for current user
export async function fetchEmployeeIdByUserId(userId: number): Promise<number | null> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'search_read',
      args: [[['user_id', '=', userId]]],
      kwargs: { fields: ['id'] }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  const result = response.data.result;
  return result.length > 0 ? result[0].id : null;
}

// Simpler create: callers must provide numeric employee_id & holiday_status_id
export async function createTimeOffRequest(data: {
  employee_id: number;
  holiday_status_id: number;
  request_date_from: string;
  request_date_to: string;
  name: string;
}): Promise<OdooId> {
  if (!data.employee_id) throw new Error('employee_id required');
  if (!data.holiday_status_id) throw new Error('holiday_status_id required');
  const payload = {
    employee_id: data.employee_id,
    holiday_status_id: data.holiday_status_id,
    request_date_from: data.request_date_from,
    request_date_to: data.request_date_to,
    name: data.name || ''
  };
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'create',
      args: [payload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result as OdooId;
}

export async function updateTimeOffRequest(id: number, data: Partial<TimeOff>): Promise<OdooBooleanResult> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'write',
      args: [[id], data],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result as OdooBooleanResult;
}

export async function fetchTimeOffRequestById(id: number): Promise<TimeOff> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.leave',
      method: 'read',
      args: [[id], [
        'id', 
        'name', 
        'employee_id', 
        'holiday_status_id',
        'date_from',
        'date_to',
        'state',
        'number_of_days',
        'request_date_from',
        'request_date_to',
        'duration_display'
      ]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}


export async function fetchTimeOffTypes(): Promise<{ id: number; name: string }[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.leave.type', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave.type",
      method: "search_read",
      args: [],
      kwargs: {
        fields: ["id", "name"]
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}
