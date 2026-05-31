
import axiosInstance from './axiosInstance';

export interface Project {
  id: number;
  name: string;
  partner_id: [number, string] | false;
  company_id: [number, string] | false;
  user_id: [number, string] | false;
  stage_id: [number, string] | false;
  allocated_hours?: number;
  description?: string;
  privacy_visibility?: string;
}

export async function fetchProjectStatus(): Promise<Project[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.project', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "project.project",
      method: "search_read",
      args: [
        [],
        [
          "name",
          "partner_id",
          "company_id",
          "user_id",
          "stage_id",
          "description",
          "privacy_visibility",
          "allocated_hours",
          "allow_timesheets"
        ]
      ],
      kwargs: {}
    },
    id: 1
  });

  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function createProject(payload: Record<string, any>): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.project', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "project.project",
      method: "create",
      args: [payload],
      kwargs: {}
    },
    id: Date.now() 
  });

  if (response.data.error) {
    throw new Error(response.data.error.message);
  }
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


// Fetch companies for dropdown (id, name)
export async function fetchCompanies(): Promise<Array<{id: number; name: string}>> {
  const response = await axiosInstance.post('/web/dataset/call_kw/res.company', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.company',
      method: 'search_read',
      args: [[], ['id', 'name']],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

// Fetch project managers for dropdown (id, name)
export async function fetchProjectManagers(): Promise<Array<{id: number; name: string}>> {
  const response = await axiosInstance.post('/web/dataset/call_kw/res.users', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.users',
      method: 'search_read',
      args: [
        [['share', '=', false]],
        ['id', 'name']
      ],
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

// Update project stage
export async function updateProjectStage(projectId: number, stageId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.project', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.project',
      method: 'write',
      args: [[projectId], { stage_id: stageId }],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


// Update an existing project
export async function updateProject(projectId: number, payload: Record<string, any>): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.project', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.project',
      method: 'write',
      args: [[projectId], payload],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

// Fetch a single project by ID, including account_id
export async function fetchProjectById(projectId: number) {
  const response = await axiosInstance.post('/web/dataset/call_kw/project.project', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'project.project',
      method: 'search_read',
      args: [[['id', '=', projectId]], ['id', 'name', 'account_id']],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result && response.data.result[0];
}

// Create an analytic account and return its ID
export async function createAnalyticAccount(name: string, planId: number): Promise<number> {
  const response = await axiosInstance.post('/web/dataset/call_kw/account.analytic.account', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'account.analytic.account',
      method: 'create',
      args: [{ name, plan_id: planId }],
      kwargs: {}
    },
    id: Date.now()
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}




