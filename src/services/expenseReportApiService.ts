import axiosInstance from './axiosInstance';

export interface ExpenseReport {
  id: number;
  employee_id: [number, string];  
  name: string;
  total_amount: number;
  state: string;
  payment_state: string;
}
export async function fetchExpenseReport(): Promise<ExpenseReport[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense.sheet', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.sheet",
      method: "search_read",
      args: [[]],  
      kwargs: {
        fields: [
          "id",
          "employee_id",
          "name",
          "total_amount",
          "state",
          "payment_state"          
        ]
      }
    }
  });

  if (response.data.error) {
    throw new Error(response.data.error.message);
  }

  return response.data.result;
}

export async function submitExpenseReport(id: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense.sheet', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.sheet",
      method: "action_submit_sheet",
      args: [[id]],   
      kwargs: {}
    }
  });

  if (response.data.error) {
    throw new Error(response.data.error.message);
  }

  return response.data.result;
}

// export async function fetchExpenseReportById(id: number): Promise<any> {
//   const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense.sheet', {
//     jsonrpc: "2.0",
//     method: "call",
//     params: {
//       model: "hr.expense.sheet",
//       method: "search_read",
//       args: [[["id", "=", id]]], // filter by id
//       kwargs: {
//         fields: [
//           "id",
//           "employee_id",
//           "name",
//           "total_amount",
//           "state",
//           "payment_state",
//           "company_id",
//           "expense_line_ids",
//           "untaxed_amount",
//           "total_tax_amount",
//           "total_amount"
//         ]
//       }
//     }
//   });

//   if (response.data.error) {
//     throw new Error(response.data.error.message);
//   }

//   // Return the first (and only) result
//   return response.data.result[0];
// }



export async function fetchExpenseReportById(id: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense.sheet', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.sheet",
      method: "search_read",
      args: [[["id", "=", id]]],
      kwargs: {
        fields: [
          "id",
          "employee_id",
          "name",
          "total_amount",
          "state",
          "payment_state",
          "company_id",
          "expense_line_ids",
          "untaxed_amount",
          "total_tax_amount",
          "total_amount"
        ]
      }
    }
  });

  if (response.data.error) {
    throw new Error(response.data.error.message);
  }

  const sheet = response.data.result[0];
  if (!sheet) return null;

  // 🔎 Fetch manager info from employee
  if (sheet.employee_id) {
    const employeeId = sheet.employee_id[0];
    const empRes = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "hr.employee",
        method: "search_read",
        args: [[["id", "=", employeeId]]],
        kwargs: {
          fields: ["id", "name", "parent_id", "parent_id", "parent_id", "work_email", "parent_id"] // safe redundancy
        }
      }
    });

    if (empRes.data.error) {
      throw new Error(empRes.data.error.message);
    }

    const employee = empRes.data.result[0];
    if (employee && employee.parent_id) {
      sheet.manager_id = employee.parent_id; // will look like [id, "Manager Name"]
    } else {
      sheet.manager_id = null;
    }
  }

  // ⬇️ Your existing expense line + tax fetching logic continues…
  const lineIds = sheet.expense_line_ids;
  if (lineIds.length > 0) {
    const expenseLineRes = await axiosInstance.post('/web/dataset/call_kw/hr.expense', {
      jsonrpc: "2.0",
      method: "call",
      params: {
        model: "hr.expense",
        method: "search_read",
        args: [[["id", "in", lineIds]]],
        kwargs: {
          fields: [
            "id",
            "date",
            "product_id",
            "name",
            "tax_ids",
            "total_amount_currency",
            "total_amount",
            "price_unit",
            "currency_id",
            "quantity",
            "description",
            "employee_id"
          ]
        }
      }
    });

    if (expenseLineRes.data.error) {
      throw new Error(expenseLineRes.data.error.message);
    }

    const expenseLines = expenseLineRes.data.result;

    // Collect all unique tax_ids
    const allTaxIds = [...new Set(expenseLines.flatMap((l: any) => l.tax_ids))];

    let taxes: any[] = [];
    if (allTaxIds.length > 0) {
      const taxRes = await axiosInstance.post('/web/dataset/call_kw/account.tax', {
        jsonrpc: "2.0",
        method: "call",
        params: {
          model: "account.tax",
          method: "search_read",
          args: [[["id", "in", allTaxIds]]],
          kwargs: {
            fields: ["id", "name", "amount", "amount_type"]
          }
        }
      });

      if (taxRes.data.error) {
        throw new Error(taxRes.data.error.message);
      }

      taxes = taxRes.data.result;
    }

    const taxMap = Object.fromEntries(taxes.map((t: any) => [t.id, t]));
    sheet.expense_line_ids = expenseLines.map((line: any) => ({
      ...line,
      tax_details: line.tax_ids.map((id: number) => taxMap[id]).filter(Boolean)
    }));
  } else {
    sheet.expense_line_ids = [];
  }

  return sheet;
}



export async function approveExpenseReport(id: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense.sheet', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.sheet",
      method: "action_approve_expense_sheets",
      args: [[id]],
      kwargs: {}
    }
  });

  if (response.data.error) {
    throw new Error(response.data.error.message);
  }

  return response.data.result;
}

// Fetch only reports that are "submitted"
export const fetchSubmittedExpenseReports = async () => {
  const response = await axiosInstance.post("/web/dataset/call_kw/hr.expense.sheet", {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.sheet",
      method: "search_read",
      args: [[["state", "=", "submitted"]]], // only submitted
      kwargs: {
        fields: ["id", "name", "employee_id", "total_amount", "state"],
      },
    },
  });

  return response.data.result;
};

export async function fetchPendingApprovalActivities(userId: number): Promise<any[]> {
  const response = await axiosInstance.post('/web/dataset/call_kw/mail.activity', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "mail.activity",
      method: "search_read",
      args: [],
      kwargs: {
        domain: [
          ["user_id", "=", userId],
          ["res_model", "=", "hr.expense.sheet"]
        ],
        fields: [
          "id",
          "summary",
          "date_deadline",
          "activity_type_id",
          "res_model",
          "res_name",
          "res_id",
          "user_id"
        ]
      }
    },
    id: 1
  });
  if (response.data.error) {
    throw new Error(response.data.error.message);
  }
  return response.data.result;
}

export async function postJournalEntriesExpenseReport(id: number): Promise<any> {
  const response = await axiosInstance.post('/web/dataset/call_kw/hr.expense.sheet', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.sheet",
      method: "action_sheet_move_post",
      args: [[id]],
      kwargs: {}
    }
  });
  if (response.data.error) {
    throw new Error(response.data.error.message);
  }
  return response.data.result;
}

export async function refuseExpenseReport(sheetId: number | number[], reason: string, context: any = {}): Promise<any> {
  // Always use a single integer for sheetId
  let id: number;
  if (Array.isArray(sheetId)) {
    id = Number(sheetId[0]);
  } else {
    id = Number(sheetId);
  }

  // Step 1: Create wizard
  const createRes = await axiosInstance.post('/web/dataset/call_kw/hr.expense.refuse.wizard', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.refuse.wizard",
      method: "create",
      args: [[{
        reason,
        sheet_ids: [[6, 0, [id]]], // always an integer array
      }]],
      kwargs: { context },
    }
  });

  if (createRes.data.error) {
    throw new Error(createRes.data.error.message);
  }
  const wizardId = createRes.data.result;

  // Step 2: Confirm refuse
  const refuseRes = await axiosInstance.post('/web/dataset/call_kw/hr.expense.refuse.wizard', {
    jsonrpc: "2.0",
    method: "call",
    params: {
      model: "hr.expense.refuse.wizard",
      method: "action_refuse",
      args: [wizardId],
      kwargs: { context },
    },
  });

  if (refuseRes.data.error) {
    throw new Error(refuseRes.data.error.message);
  }
  return refuseRes.data.result;
}







