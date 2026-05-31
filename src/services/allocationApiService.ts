// Allocation API service for fetching allocation data
import axiosInstance from './axiosInstance';

// --------------------
// Type Definitions
// --------------------

/** Generic Odoo many2one tuple: [id, display_name] */
export type Many2One = [number, string];

/** Allocation record returned by hr.leave.allocation search_read */
export interface AllocationRecord {
  id?: number; // Odoo usually returns id even if not explicitly requested
  employee_id?: Many2One | false;
  holiday_status_id?: Many2One | false;
  number_of_days?: number;
  allocation_type?: string;
  accrual_plan_id?: Many2One | false;
  state?: string; // e.g. 'draft','validate','refuse'
  date_from?: string; // server datetime string
  date_to?: string;   // server datetime string
}

/** Payload required to create a new allocation */
export interface CreateAllocationPayload {
  employee_id?: number; // optional depending on allocation_type
  holiday_status_id: number;
  number_of_days?: number; // for 'regular' allocations
  allocation_type?: string; // e.g. 'regular','accrual'
  accrual_plan_id?: number; // if allocation_type requires accrual plan
  name?: string; // description / reason
  date_from?: string;
  date_to?: string;
}

/** Odoo create returns new record id */
type OdooId = number;

/** Fetch all allocation records (no filtering). */
export const fetchAllAllocations = async (): Promise<AllocationRecord[]> => {
  // Odoo JSON-RPC API for all allocations
  const payload = {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave.allocation",
      method: "search_read",
      args: [],
      kwargs: {
        fields: [
          "employee_id",
          "holiday_status_id",
          "number_of_days",
          "allocation_type",
          "accrual_plan_id",
          "state",
          "date_from",
          "date_to"
        ]
      }
    }
  };
  const response = await axiosInstance.post("/web/dataset/call_kw", payload);
  // Odoo returns data in response.data.result
  return (response.data.result || []) as AllocationRecord[];
};

/** Fetch allocations belonging to the currently logged-in user (matched by employee name). */
export const fetchMyAllocations = async (): Promise<AllocationRecord[]> => {
  // Get user from localStorage
  const userStr = localStorage.getItem('user');
  let userName = null;
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      userName = user.name;
    } catch (e) {}
  }
  if (!userName) throw new Error('User not logged in or missing user name');

  // Fetch all allocations
  const allocationPayload = {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave.allocation",
      method: "search_read",
      args: [],
      kwargs: {
        fields: [
          "holiday_status_id",
          "number_of_days",
          "allocation_type",
          "accrual_plan_id",
          "state",
          "employee_id"
        ]
      }
    }
  };
  try {
    const response = await axiosInstance.post("/web/dataset/call_kw", allocationPayload);
    const allAllocations = response.data.result;
    // Filter allocations to only those belonging to the current user (by employee name)
    const filtered = allAllocations.filter((alloc: any) => alloc.employee_id && alloc.employee_id[1] === userName);
  return filtered as AllocationRecord[];
  } catch (error) {
    console.error('fetchMyAllocations error:', error);
    throw error;
  }
};

/** Create a new allocation request; returns new allocation id. */
export const createAllocationRequest = async (payload: CreateAllocationPayload): Promise<OdooId> => {
  // Use Odoo JSON-RPC API to create allocation
  const rpcPayload = {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave.allocation",
      method: "create",
      args: [payload],
      kwargs: {}
    }
  };
  console.log('Allocation create payload:', rpcPayload);
  const response = await axiosInstance.post("/web/dataset/call_kw", rpcPayload);
  console.log('Allocation create response:', response);
  // Odoo returns new record ID in response.data.result
  return response.data.result as OdooId;
};

// Approve allocation request by ID
/** Approve an allocation by id. */
export const approveAllocationRequest = async (id: number): Promise<boolean> => {
  const rpcPayload = {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave.allocation",
      method: "action_approve",
      args: [[id]],
      kwargs: {}
    }
  };
  const response = await axiosInstance.post("/web/dataset/call_kw", rpcPayload);
  return response.data.result as boolean;
};

// Refuse allocation request by ID
/** Refuse an allocation by id. */
export const refuseAllocationRequest = async (id: number): Promise<boolean> => {
  const rpcPayload = {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.leave.allocation",
      method: "action_refuse",
      args: [[id]],
      kwargs: {}
    }
  };
  const response = await axiosInstance.post("/web/dataset/call_kw", rpcPayload);
  return response.data.result as boolean;
};
