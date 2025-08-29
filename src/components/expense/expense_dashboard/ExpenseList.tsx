import React, { useEffect, useState } from 'react'
import { fetchExpense } from '../../../services/expenseApiService'
import ExpenseTable from '../../common/ExpenseTable/ExpenseTable';

interface Expense {
  id: number;
  date: string;
  name: string;
  employee_id: [number, string];
  //company_id: [number, string];
  payment_mode: string;
  total_amount: number;
  // state: 'draft' | 'submitted' | 'approved' | 'reported' | 'done';
  state: string;
}



const ExpenseList: React.FC = () => {

  const [expenseData, setExpenseData] = useState<Expense[]>([]);
   const [loading, setLoading] = useState(false);

  const handleOnCreate = () => {
  // console.log("Expense Created - Refresh the list");
  fetchExpenseList()
  }
  
  const handleOnUpdate = () => {
    // console.log("Expense Created - Refresh the list");
    fetchExpenseList();
  }

  useEffect(() => {
    fetchExpenseList();
    const userId = localStorage.getItem('userId');
    console.log("this is user id --->>> ", userId);
  }, []);

  const fetchExpenseList = async () => {
    setLoading(true)
    try {
      const expenseListResponse = await fetchExpense();
      console.log("this is expense response --->>> ", expenseListResponse)
      setExpenseData(expenseListResponse);
    } catch (error) {
      console.log("error in EmployeeList --->>> ", error);
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    { key: 'id', title: 'ID', sortable: true },
    { key: 'date', title: 'Date', sortable: true },
    { key: 'name', title: 'Expense Name', sortable: true },
    {
      key: 'employee_name',
      title: 'Employee',
      render: (row: Expense) => row.employee_id ? row.employee_id[1] : '',
      sortable: false
    },
    // {
    //   key: 'company_name',
    //   title: 'company',
    //   render: (row: Expense) => row.company_id ? row.company_id[1] : '',
    //   sortable: false
    // },
    { key: 'payment_mode', title: 'Payment Mode', sortable: true },
    { key: 'total_amount', title: 'Total Amount', sortable: true },
    
    { key: 'state', title: 'Status', sortable: true },
  ];


  if (loading) {
        return (
            <div className="employee-loading">
                <div className="spinner" />
                <span>Loading Employees...</span>
            </div>
        );
    }

  return (
    <>
    <ExpenseTable
        // columns={columns}
        data={expenseData}
        // rowKey={(row: Expense) => row.id}
        // loading={loading}
        onExpenseCreated={handleOnCreate}
        onExpenseUpdated={handleOnUpdate}
        className="expense-table"
      />
    </>
  )
}

export default ExpenseList;
