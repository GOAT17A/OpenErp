import axiosInstance from './axiosInstance';

export interface ExpenseCategory {
  id : number;
  name: string;
  default_code:string ;
  description: string;
  lst_price: number;
  standard_price: number;
  supplier_taxes_id: number;
  can_be_expensed: boolean;
}

export async function fetchExpenseCategory(): Promise<ExpenseCategory[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/product.product',{
  "jsonrpc": "2.0",
  "method": "call",
  "params": {
    "model": "product.product",
    "method": "search_read",
    "args": [
      [["can_be_expensed", "=", true]]
    ],
    "kwargs": {
      "fields": [
        "id",
        "name",
        "default_code",
        "description",
        "list_price",
        "standard_price",
        "supplier_taxes_id",
        
      ],
      "limit": 100
    }
  }
});
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}



export async function createexpenseCategory(data: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/product.product',{
  "jsonrpc": "2.0",
  "method": "call",
  "params": {
    "model": "product.product",
    "method": "create",
    "args": [data],
    "kwargs": {}
  }
}
 
 );
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}

export async function updateExpenseCategory(id: number, data: any): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/product.product', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'product.product',
      method: 'write',
      args: [[id], data],
      kwargs: {}
    }
  });
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result;
}


export async function fetchExpenseCategoryId(id: number): Promise<any> {
  console.log('Fetching category by ID:', id);
  const response = await axiosInstance.post('/web/dataset/call_kw/product.product', {
    jsonrpc: '2.0',
    method: 'call',
    params: {
      model: 'product.product',
      method: 'read',
      args: [[id], ['id', 'name', 'standard_price', 'default_code','categ_id','company_id','description','supplier_taxes_id']],
      kwargs: {}
    }
  });
  console.log('API Response:', response.data);
  if (response.data.error) throw new Error(response.data.error.message);
  return response.data.result[0];
}

// Dropdown API services for CategoryForm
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


export async function fetchCategory(): Promise<{ id: number; complete_name: string }[]> {
  const response = await axiosInstance.post("/web/dataset/call_kw/product.category", {
  "jsonrpc": "2.0",
  "method": "call",
  "params": {
    "model": "product.category",
    "method": "search_read",
    "args": [[]],
    "kwargs": {
      "fields": ["id", "complete_name"]
    }
  }
}
);
  const records = response.data.result || [];

  // ensure we always return { id, name }
  return records.map((rec: any) => ({
    id: rec.id,
    name: rec.complete_name,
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
        ["active", "=", true]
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