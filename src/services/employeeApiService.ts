import axiosInstance from './axiosInstance';

// Fetch all employees (with optional domain/filter)
export const fetchEmployees = async (filter: string = 'all') => {
  let domain: any[] = [];
  if (filter === 'management') {
    domain = [["category_ids.name", "=", "Management"]];
  }
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'work_email', 'work_phone', 'job_id', 'category_ids', 'image_1920', 'user_id'],
        domain,
      },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

// Fetch employee categories
export const fetchEmployeeCategories = async () => {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee.category',
      method: 'search_read',
      args: [],
      kwargs: { fields: ['id', 'name'] },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

// Fetch job titles
export const fetchJobTitles = async () => {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.job', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.job',
      method: 'search_read',
      args: [],
      kwargs: { fields: ['id', 'name'] },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

// Fetch user status for a list of user IDs
export const fetchUserStatuses = async (userIds: number[]) => {
  if (!userIds.length) return {};
  const response = await axiosInstance.post('/web/dataset/call_kw/res.users', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.users',
      method: 'search_read',
      args: [[['id', 'in', userIds]]],
      kwargs: { fields: ['id', 'im_status'] },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  const users = response.data.result;
  const userStatusMap: Record<number, string> = {};
  for (const user of users) {
    userStatusMap[user.id] = user.im_status;
  }
  return userStatusMap;
};

// Create employee
export const createEmployee = async (data: any) => {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'create',
      args: [data],
      kwargs: {},
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

// Update employee
export const updateEmployee = async (id: number, data: any) => {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'write',
      args: [[id], data],
      kwargs: {},
    },
  });
  console.log("response.data",response.data);
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

// Fetch employee by ID
export const fetchEmployeeById = async (id: number) => {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'read',
      args: [[id]],
      kwargs: { fields: ['id', 'name', 'job_id', 'work_email', 'work_phone', 'department_id', 'parent_id', 'coach_id', 'mobile_phone', 'work_location_id', 'address_id', 'resource_calendar_id', 'company_id', 'gender', 'marital', 'country_id', 'birthday', 'private_street', 'private_street2', 'private_city', 'private_zip', 'private_email', 'private_phone', 'bank_account_id', 'lang', 'km_home_work', 'resume_line_ids'] },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result?.[0] || {};
};

// Dropdown API services for EmployeeForm
export const fetchDepartments = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/hr.department', {
    jsonrpc: '2.0', method: 'call', params: { model: 'hr.department', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchJobs = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/hr.job', {
    jsonrpc: '2.0', method: 'call', params: { model: 'hr.job', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchManagers = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
    jsonrpc: '2.0', method: 'call', params: { model: 'hr.employee', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchWorkLocations = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/hr.work.location', {
    jsonrpc: '2.0', method: 'call', params: { model: 'hr.work.location', method: 'search_read', args: [], kwargs: { fields: ['id', 'name', 'address_id'] } }
  });
  return res.data.result || [];
};

export const fetchAddresses = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/res.partner', {
    jsonrpc: '2.0', method: 'call', params: { model: 'res.partner', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchCalendars = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/resource.calendar', {
    jsonrpc: '2.0', method: 'call', params: { model: 'resource.calendar', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchCompanies = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/res.company', {
    jsonrpc: '2.0', method: 'call', params: { model: 'res.company', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchUsers = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/res.users', {
    jsonrpc: '2.0', method: 'call', params: { model: 'res.users', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

// Fetch countries
export const fetchCountries = async () => {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.country',
      method: 'search_read',
      args: [],
      kwargs: { fields: ['id', 'name'] },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

// Fetch states
export const fetchStates = async () => {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'res.country.state',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'code', 'country_id'],
        order: 'name asc'
      },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

export const fetchResumeLines = async (lineIds: number[]) => {
  if (!lineIds.length) return [];
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.resume.line', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.resume.line',
      method: 'read',
      args: [lineIds],
      kwargs: { fields: ['id', 'name', 'date_start', 'date_end', 'line_type_id'] },
    },
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
};

export const fetchResumeLineTypes = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/hr.resume.line.type', {
    jsonrpc: '2.0', method: 'call', params: { model: 'hr.resume.line.type', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};

export const fetchEmployeeTags = async () => {
  const res = await axiosInstance.post('/web/dataset/call_kw/hr.employee.category', {
    jsonrpc: '2.0', method: 'call', params: { model: 'hr.employee.category', method: 'search_read', args: [], kwargs: { fields: ['id', 'name'] } }
  });
  return res.data.result || [];
};
