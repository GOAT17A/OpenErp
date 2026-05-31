
import axiosInstance from './axiosInstance';

export interface Task {
  id: number;
  name: string;
  project_id: [number, string] | false;
  user_ids: Array<[number, string]> | false;
  company_id: [number, string] | false;
  effective_hours: number;
  timesheet_ids: any[];
  progress: number;
  activity_type_id: [number, string] | false;
  activity_summary: string;
  tag_ids: Array<[number, string]> | false;
  stage_id: [number, string] | false;
  date_deadline?: string | null;
  allocated_hours?: number; // <-- Added for allocated time
}

//fetch api service for my task

export async function fetchTasks(userId?: number): Promise<Task[]> {
  // If userId is provided, filter tasks assigned to that user
  const domain = userId ? [["user_ids", "in", [userId]]] : [];
  const response = await axiosInstance.post('/web/dataset/call_kw/project.task', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "project.task",
      method: "search_read",
      args: [
        domain,
        [
          "name",
          "project_id",
          "user_ids",
          "company_id",
          "effective_hours",
          "timesheet_ids",
          "progress",
          "activity_type_id",
          "activity_summary",
          "tag_ids",
          "stage_id",
          "date_deadline",
          "allocated_hours"
        ]
      ],
      kwargs: {
        order: "create_date desc"
      }
    },
    id: 1
  });

  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}
// function to fetch task groups like Inbox, Today, This Week, This Month, Later, Done, Cancelled
export async function fetchTaskGroups(): Promise<any[]> {
  const today = new Date().toISOString().slice(0, 10);

  // Compute week range
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // Sunday
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);

  const startWeek = startOfWeek.toISOString().slice(0, 10);
  const endWeek = endOfWeek.toISOString().slice(0, 10);

  // Compute month range
  const startOfMonth = new Date(today.slice(0, 7) + "-01");
  const endOfMonth = new Date(startOfMonth);
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(endOfMonth.getDate() - 1);

  const startMonth = startOfMonth.toISOString().slice(0, 10);
  const endMonth = endOfMonth.toISOString().slice(0, 10);

  // Define buckets
  const buckets: { name: string; domain: any[] }[] = [
    { name: "Inbox", domain: [["date_deadline", "=", false]] },
    { name: "Today", domain: [["date_deadline", "=", today]] },
    {
      name: "This Week",
      domain: [["date_deadline", ">=", startWeek], ["date_deadline", "<=", endWeek]],
    },
    {
      name: "This Month",
      domain: [["date_deadline", ">=", startMonth], ["date_deadline", "<=", endMonth]],
    },
    { name: "Later", domain: [["date_deadline", ">", endMonth]] },
    { name: "Done", domain: [["stage_id", "in", [/* replace with your Done stage ID(s) */]]] },
    { name: "Cancelled", domain: [["stage_id", "in", [/* replace with your Cancelled stage ID(s) */]]] },
  ];

  const results: any[] = [];

  for (const bucket of buckets) {
    const response = await axiosInstance.post("/web/dataset/call_kw/project.task", {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "project.task",
        method: "search_read",
        args: [bucket.domain, ["id", "name", "project_id", "user_ids", "stage_id", "date_deadline"]],
        kwargs: { order: "date_deadline asc" },
      },
      id: Date.now(),
    });

    results.push({
      name: bucket.name,
      tasks: response.data.result || [],
    });
  }

  return results;
}



// Update task stage
export async function updateTaskStage(taskId: number, stageId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.task', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.task',
      method: 'write',
      args: [[taskId], { stage_id: stageId }],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


// API service to create a new task
export async function createTask(taskData: {
  name: string;
  project_id: number;
  user_ids?: any[];
  tag_ids?: any[];
  date_deadline?: string;
  description?: string;
  stage_id?: number;
}): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.task', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "project.task",
      method: "create",
      args: [taskData],
      kwargs: {}
    },
    id: 1
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


// Fetch assignees for dropdown (id, name)
export async function fetchAssignees(): Promise<Array<{id: number; name: string}>> {
  const response = await axiosInstance.post('/web/dataset/call_kw/res.users', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.users',
      method: 'search_read',
      args: [
        [['share', '=', false], ['active', '=', true]],
        ['id', 'name']
      ],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

// Fetch projects for dropdown (id, name)
export async function fetchProjects(): Promise<Array<{id: number; name: string}>> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.project', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.project',
      method: 'search_read',
      args: [[], ['id', 'name']],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

// Fetch partners for dropdown (id, complete_name)
export async function fetchPartners(): Promise<Array<{id: number; complete_name: string}>> {
  const response = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.partner',
      method: 'search_read',
      args: [[], ['id', 'complete_name']],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


// Fetch project tags for dropdown (id, name)
export async function fetchProjectTags(): Promise<Array<{id: number; display_name: string; color: string}>> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.tags', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.tags',
      method: 'search_read',
      args: [[], ['id', 'display_name', 'color']],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


