import axios from './axiosInstance';

export interface TimesheetEntry {
  date: string;
  project_id: string;
  employee_id: string
  task_id: string;
  name: string;
  unit_amount: string;
}

// Fetch timesheets for the logged-in user
export async function fetchMyTimesheets(userId: number, params?: Record<string, any>): Promise<TimesheetEntry[]> {
  const response = await axios.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'account.analytic.line',
      method: 'search_read',
      args: [],
      kwargs: {
      
        domain: [['user_id', '=', userId]],
        fields: ['date', 'project_id', 'task_id', 'name', 'unit_amount'],
        ...params,
      },
    },
  });
  return response.data.result || [];
}


// Fetch all timesheets for admin or manager view
export async function fetchAllTimesheets(params?: Record<string, any>): Promise<TimesheetEntry[]> {
  const response = await axios.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'account.analytic.line',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: [
          'date',
          'employee_id',
          'project_id',
          'task_id',
          'name',
          'unit_amount',
        ],
        domain: [],
        ...params,
      },
    },
    id: 1,
  });
  return response.data.result || [];
}

// Fetch timesheets analysis report by employee
export async function fetchTimesheetsAnalysisReport(params?: Record<string, any>): Promise<TimesheetEntry[]> {
  const response = await axios.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'timesheets.analysis.report',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: [
          'date',
          'employee_id',
          'project_id',
          'task_id',
          'unit_amount',
        ],
        domain: [],
        order: 'employee_id, date desc',
        ...params,
      },
    },
    id: 1,
  });
  return response.data.result || [];
}

// Fetch timesheets analysis report by task
export async function fetchTimesheetsAnalysisByTask(params?: Record<string, any>): Promise<TimesheetEntry[]> {
  const response = await axios.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'timesheets.analysis.report',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: [
          'date',
          'employee_id',
          'project_id',
          'task_id',
          'unit_amount',
        ],
        domain: [],
        order: 'task_id, date desc',
        ...params,
      },
    },
    id: 1,
  });
  return response.data.result || [];
}

// Create a new timesheet entry in Odoo
export async function createTimesheetEntry({
  date,
  projectId,
  taskId,
  description,
  timeSpent,
  userId,
  accountId,
}: {
  date: string;
  projectId: number | undefined;
  taskId: number | undefined;
  description: string;
  timeSpent: string;
  userId: number;
  accountId: number;
}) {
  const response = await axios.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'account.analytic.line',
      method: 'create',
      args: [
        {
          date,
          project_id: projectId,
          task_id: taskId,
          name: description,
          unit_amount: parseFloat(timeSpent),
          user_id: userId,
          account_id: accountId,
        },
      ],
      kwargs: {},
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

// Update an existing timesheet entry in Odoo
export async function updateTimesheetEntry({
  id,
  date,
  projectId,
  taskId,
  description,
  timeSpent,
  userId,
  accountId,
}: {
  id: number;
  date?: string;
  projectId?: number;
  taskId?: number;
  description?: string;
  timeSpent?: string;
  userId?: number;
  accountId?: number;
}) {
  const response = await axios.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'account.analytic.line',
      method: 'write',
      args: [
        [id],
        {
          ...(date && { date }),
          ...(projectId && { project_id: projectId }),
          ...(taskId && { task_id: taskId }),
          ...(description && { name: description }),
          ...(timeSpent && { unit_amount: parseFloat(timeSpent) }),
          ...(userId && { user_id: userId }),
          ...(accountId && { account_id: accountId }),
        },
      ],
      kwargs: {},
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

// Fetch projects for dropdown in timesheetList (id, name, user_id), optionally filtered by userId
export async function fetchUserProjects(userId?: number): Promise<Array<{id: number; name: string; user_id?: [number, string] | number}>> {
  const domain = userId ? [['user_id', '=', userId]] : [];
  const response = await axios.post('/web/dataset/call_kw/project.project', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.project',
      method: 'search_read',
      args: [domain, ['id', 'name', 'user_id']],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

