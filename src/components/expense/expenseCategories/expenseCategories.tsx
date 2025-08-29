import React, { useEffect, useState } from 'react';
import { fetchExpenseCategory } from '../../../services/expenseCategoriesApiService';
import ExpenseCategory from '../../common/ExpenseCategories/ExpenseCategories';
import ExpenseCategoriesTable from '../../common/ExpenseCategories/ExpenseCategories';

interface ExpenseCategory {
  id : number;
  name: string;
  default_code:string ;
  description: string;
  lst_price: number;
  standard_price: number;
  supplier_taxes_id: number;
}

const ExpenseCategories: React.FC = () => {
  const [expenseData, setExpenseData] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

const fetchData = async () => {
  try {
    setLoading(true);
    const expenseCategoriesResponse = await fetchExpenseCategory();

    const sanitizedData = expenseCategoriesResponse.map((item: any) => ({
      ...item,
      description: typeof item.description === "string"
        ? item.description.replace(/<\/?[^>]+(>|$)/g, "") // Strip HTML tags
        : "", // fallback if false or null
    }));

    setExpenseData(sanitizedData);
  } catch (error) {
    console.log("error in ExpenseCategories  ", error);
  } finally {
    setLoading(false);
  }
};
  
  const handleOnCreate = () => {
    fetchData();
  }


  const columns = [
    { key: 'id', title: 'ID', sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'default_code', title: 'Reference', sortable: true },
    { key: 'description', title: 'Description', sortable: true },
    { key: 'lst_price', title: 'Sales Price', sortable: true },
    { key: 'standard_price', title: 'Cost', sortable: true },
    { key: 'supplier_taxes_id', title: 'Purchase Taxes', sortable: true },
  ];

  return (
    <ExpenseCategoriesTable
      columns={columns}
      data={expenseData}
      rowKey={(row: ExpenseCategory) => row.id}
      loading={loading}
      className="expense-table"
      onCategoryCreated={handleOnCreate}
    />
  );
};

export default ExpenseCategories;
