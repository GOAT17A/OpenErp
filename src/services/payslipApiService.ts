import axiosInstance from './axiosInstance';

// Update this URL to your Odoo backend endpoint
// const ODOO_BASE_URL = '/odoo-api';

export interface Payslip {
  id: number;
  name: string;
  employee_id: [number, string];
  date_from: string;
  date_to: string;
  state: string;
  struct_id?: [number, string];
  number?: string;
  credit_note?: boolean;
  payslip_run_id?: [number, string];
}

export async function fetchPayslips(): Promise<Payslip[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'employee_id', 'date_from', 'date_to', 'state', 'struct_id', 'number', 'credit_note', 'payslip_run_id'],
        order: 'create_date desc'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchEmployees(): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name'],
        domain: [['active', '=', true]],
        order: 'name'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchEmployeesData(): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: [],
        domain: [['active', '=', true]],
        order: 'name'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchSalaryStructures(): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payroll.structure',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'code'],
        order: 'name'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchPayslipRuns(): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.run',
      method: 'search_read',
      args: [],
      kwargs: {
        fields: ['id', 'name', 'date_start', 'date_end'],
        order: 'create_date desc'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function createPayslip(payload: any): Promise<any> {
  // Process payload to ensure correct format for Odoo
  const processedPayload = { ...payload };
  
  // For Many2one fields, Odoo expects just the ID, not [id, name]
  if (processedPayload.contract_id && Array.isArray(processedPayload.contract_id)) {
    processedPayload.contract_id = processedPayload.contract_id[0];
  }
  
  if (processedPayload.struct_id && Array.isArray(processedPayload.struct_id)) {
    processedPayload.struct_id = processedPayload.struct_id[0];
  }
  
  console.log('Creating payslip with payload:', processedPayload);
  
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'create',
      args: [processedPayload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function updatePayslip(id: number, payload: any): Promise<any> {
  // Process payload to ensure correct format for Odoo
  const processedPayload = { ...payload };
  
  // For Many2one fields, Odoo expects just the ID, not [id, name]
  if (processedPayload.contract_id && Array.isArray(processedPayload.contract_id)) {
    processedPayload.contract_id = processedPayload.contract_id[0];
  }
  
  if (processedPayload.struct_id && Array.isArray(processedPayload.struct_id)) {
    processedPayload.struct_id = processedPayload.struct_id[0];
  }
  
  console.log('Updating payslip with payload:', processedPayload);
  
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'write',
      args: [[id], processedPayload],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function fetchPayslipById(id: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'read',
      args: [[id], ['id', 'name', 'employee_id', 'date_from', 'date_to', 'state', 'struct_id', 'number', 'credit_note', 'payslip_run_id', 'contract_id']],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}

export async function computePayslip(payslipId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'compute_sheet',
      args: [[payslipId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function getPayslipDetails(payslipId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'read',
      args: [[payslipId], ['id', 'name', 'employee_id', 'date_from', 'date_to', 'state', 'struct_id', 'number', 'credit_note', 'payslip_run_id', 'contract_id']],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}

export async function getEmployeeSalaryStructure(employeeId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.employee',
      method: 'read',
      args: [[employeeId], ['id', 'name', 'contract_id']],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}

export async function getEmployeeContract(employeeId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.contract',
      method: 'search_read',
      args: [[['employee_id', '=', employeeId], ['state', '=', 'open']]],
      kwargs: {
        fields: ['id', 'name', 'employee_id', 'struct_id', 'wage', 'date_start', 'date_end'],
        order: 'date_start desc',
        limit: 1
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0] || null;
}

export async function getSalaryStructureRules(structureId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payroll.structure',
      method: 'get_all_rules',
      args: [[structureId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function getPayslipSalaryRules(payslipId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'get_salary_rules',
      args: [[payslipId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function getContractSalaryRules(contractId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.contract',
      method: 'read',
      args: [[contractId], ['id', 'struct_id']],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  
  const contract = response.data.result[0];
  if (!contract.struct_id) {
    return [];
  }
  
  // Get rules from contract's salary structure
  const structureId = Array.isArray(contract.struct_id) ? contract.struct_id[0] : contract.struct_id;
  return getSalaryStructureRules(structureId);
}

export async function getPayslipLines(payslipId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.line',
      method: 'search_read',
      args: [[['slip_id', '=', payslipId]]],
      kwargs: {
        fields: ['id', 'name', 'code', 'category_id', 'sequence', 'amount', 'quantity', 'rate', 'salary_rule_id'],
        order: 'sequence'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function getPayslipWorkedDays(payslipId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.worked_days',
      method: 'search_read',
      args: [[['payslip_id', '=', payslipId]]],
      kwargs: {
        fields: ['id', 'name', 'code', 'number_of_days', 'number_of_hours', 'contract_id', 'sequence', 'payslip_id'],
        order: 'sequence'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  console.log('API Response for worked days:', response.data);
  return response.data.result;
}

export async function getPayslipInputs(payslipId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.input',
      method: 'search_read',
      args: [[['payslip_id', '=', payslipId]]],
      kwargs: {
        fields: ['id', 'name', 'code', 'amount', 'contract_id', 'sequence', 'payslip_id'],
        order: 'sequence'
      }
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  console.log('API Response for inputs:', response.data);
  return response.data.result;
}

export async function createWorkedDay(payslipId: number, payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.worked_days',
      method: 'create',
      args: [{ ...payload, payslip_id: payslipId }],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function createPayslipInput(payslipId: number, payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.input',
      method: 'create',
      args: [{ ...payload, payslip_id: payslipId }],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function deleteWorkedDay(workedDayId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.worked_days',
      method: 'unlink',
      args: [[workedDayId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function deletePayslipInput(inputId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip.input',
      method: 'unlink',
      args: [[inputId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function triggerPayslipOnchange(payslipId: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'onchange_employee',
      args: [[payslipId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function generateWorkedDaysForPayslip(payslipId: number, employeeId: number, dateFrom: string, dateTo: string): Promise<any[]> {
  // First trigger the onchange to populate worked days and inputs
  await triggerPayslipOnchange(payslipId);
  
  // Then compute the sheet
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'compute_sheet',
      args: [[payslipId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function generateInputsForPayslip(payslipId: number, employeeId: number, dateFrom: string, dateTo: string): Promise<any[]> {
  // Use compute_sheet to generate worked days and inputs
  const response = await axiosInstance.post('/web/dataset/call_kw', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.payslip',
      method: 'compute_sheet',
      args: [[payslipId]],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}
