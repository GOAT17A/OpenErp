import axiosInstance from './axiosInstance';

export interface Expense {
  id : number;
  date: string;
  name: string;
  employee_id:string ;
  payment_mode: string;
  // company_id:[number, string];
  total_amount:number;
  state: string;
}

export async function fetchExpense(): Promise<Expense[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense', {
    "jsonrpc": "2.0",
    "method": "call",
    "params": {
        "model": "hr.expense",
        "method": "search_read",
        "args": [],
        "kwargs": {
            "fields": [
                "date",
                "name",
                "employee_id",
                "payment_mode",
                "total_amount",
                "state",
            ]
        }
    }
});
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


export async function createexpenseForm(payload: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense',{
  "jsonrpc": "2.0",
  "method": "call",
  "params": {
    "model": "hr.expense",
    "method": "create",
    "args": [payload],
    "kwargs": {}
  }
}
 
 );
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function updateExpenseForm(id: number, data: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'hr.expense',
      method: 'write',
      args: [[id], data],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


export const fetchExpenseFormId = async (expenseId: number) => {
  try {
    const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense', {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "hr.expense",
        method: "read",
        args: [[expenseId]],
        kwargs: {
          fields: ["id","name","product_id","total_amount_currency","tax_ids","employee_id","date","company_id"]
        },
      },
    });
    console.log('API Response:', response.data);
    return response.data.result?.[0];
  } catch (error) {
    console.error('Fetching category by ID:', expenseId);
    console.error('API Response:', error.response?.data);
    throw error;
  }
};



export async function fetchCompanies(): Promise<{ id: number; name: string }[]> {
  const response = await axiosInstance.post("/web/dataset/call_kw/res.company", {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "res.company",
      method: "search_read",
      args: [],
      kwargs: {
        fields: ["id", "name"],
      },
    },
  });

  const records = response.data.result || [];

  // ensure we always return { id, name }
  return records.map((rec: any) => ({
    id: rec.id,
    name: rec.name,
  }));
}


export async function fetchEmployee(): Promise<{ id: number; name: string }[]> {
  const response = await axiosInstance.post("/web/dataset/call_kw/hr.employee", {
  jsonrpc: "2.0",
  method: "call",
  params: {
    model: "hr.employee",
    method: "search_read",
    args: [],
    kwargs: {
      fields: ["id","name"]
    }
  }
});

  const records = response.data.result || [];

  // ensure we always return { id, name }
  return records.map((rec: any) => ({
    id: rec.id,
    name: rec.name,
  }));
}

export async function fetchCateg(): Promise<{ id: number; name: string }[]> {
  const response = await axiosInstance.post("/web/dataset/call_kw/product.product", {
  "jsonrpc": "2.0",
  "method": "call",
  "params": {
    "model": "product.product",
    "method": "search_read",
    "args": [],
    "kwargs": {
      "domain": [["can_be_expensed", "=", true]],
      "fields": ["id",  "name"],
      "limit": 100
    }
  }
}
);

  const records = response.data.result || [];

  // ensure we always return { id, name }
  return records.map((rec: any) => ({
    id: rec.id,
    name: rec.name,
  }));
}


export async function fetchTax(): Promise<{ id: number; name: string }[]> {
  const response = await axiosInstance.post("/web/dataset/call_kw/account.tax", {
  "jsonrpc": "2.0",
  "method": "call",
  "params": {
    "model": "account.tax",
    "method": "search_read",
    "args": [],
    "kwargs": {
      "fields": ["id", "name"],
      "domain": [
        ["type_tax_use", "=", "purchase"],
        ["active", "=", true],
        ["company_id", "=", 1]
      ],
      "limit": 8,
      "order": "id asc"
    }
  }
}
);

  const records = response.data.result || [];

  // ensure we always return { id, name }
  return records.map((rec: any) => ({
    id: rec.id,
    name: rec.name,
  }));
}



export async function submitExpenseToReport(expenseId: number) {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense",
      method: "action_submit_expenses",
      args: [[expenseId]],
      kwargs: {}
    }
  });

  console.log("Submit API Response:", response.data); // 🔍 log full response

  if (response.data.error) {
    console.error("Odoo error payload:", response.data.error);
    throw new Error(response.data.error.message);
  }

  return response.data.result;
}












