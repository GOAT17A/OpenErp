import { Routes, Route, Navigate } from 'react-router-dom';
// import Home from '../components/dashboard/Home';
// import Menu from '../components/dashboard/Menu';
// import Layout from '../components/common/Layout'; 
// import EmployeePage from '../components/employee/EmployeePage/EmployeePage';
// import LoginPage from '../components/auth/LoginPage';
// import EmployeeDetails from '../components/Employee/EmployeeDetails';
// import EmployeeConfiguration from '../components/employee/EmployeeConfiguration/EmployeeConfiguration';
import Department from '../components/employee/Department/Department';
import CPFReporting from '../components/cpf/CPFReporting/CPFReporting';
import CPFConfiguration from '../components/cpf/CPFConfiguration/CPFConfiguration';
import Dashboard from '../components/dashboard/Dashboard';
// import EmployeeContracts from '../components/employee/Contracts';
// import ContractDetailsPage from '../components/employee/ContractDetailsPage';
// import Payslip from '../components/employee/Payslip';
// import PayslipDetailsPage from '../components/employee/PayslipDetailsPage';
// import EmployeePayslip from '../components/employee/EmployeePayslip';
// import WorkLocationPage from '../components/employee/WorkLocationPage';

const AppRoutes = () => {
  // Handle navbar button clicks
  // const handleActionButtonClick = (action:any) => {
  //   console.log('Action button clicked:', action);
  //   if (action === 'addEmployee') {
  //     // Dispatch a custom event that the Employee component can listen to
  //     window.dispatchEvent(new CustomEvent('navbarAction', { 
  //       detail: { action: 'addEmployee' } 
  //     }));
  //   } else if (action === 'addContract') {
  //     console.log('Dispatching addContract event...');
  //     // Dispatch a custom event that the Contracts component can listen to
  //     window.dispatchEvent(new CustomEvent('navbarAction', {
  //       detail: { action: 'addContract' }
  //     }));
  //   }
  // };

  return (
    <Routes>
      {/* Login Route - standalone */}
      {/* <Route path="/" element={<LoginPage/>} /> */}

        {/* Protected Routes - wrapped with Layout */}
        {/* <Route
          path="/home"
          element={
            <Layout>
              <Home />
            </Layout>
          }
        />
        <Route
          path='/employees'
          element={
            <Layout>
              <EmployeePage/>
            </Layout>
          }
        />
        <Route
          path="/employees/configuration"
          element={
            <Layout>
              <EmployeeConfiguration />
            </Layout>
          }
        />
        <Route
          path="/employees/configuration/work-location"
          element={
            <Layout>
              <WorkLocationPage />
            </Layout>
          }
        /> */}

<Route path="/" element={<Navigate to="/dashboard/reporting" />} />
<Route path="/dashboard/*" element={<Dashboard />} /> 
        <Route
          path="/employees/department"
          element={
              <Department />
          }/> 


 
          {/* // <Route path="/department" element={<Department />} /> */}
          {/* <Route path="/employee-list" element={<EmployeeList />} />
          <Route path="/payroll/salary-structure" element={<SalaryStructure />} />
          <Route path="/payroll/pay-slip" element={<PaySlip />} /> */}
          <Route path="/cpf/configuration" element={<CPFConfiguration />} />
          <Route path="/dashboard/reporting" element={<CPFReporting />} />

        



        
        {/* <Route
          path="/employees/contracts"
          element={
            <Layout>
              <EmployeeContracts />
            </Layout>
          }
        />
        employee-payslip
        <Route
          path="/payroll/employee-payslip"
          element={
            <Layout>
              <EmployeePayslip /> 
            </Layout>
          }
        />
        <Route
          path="/employees/contracts/:id"
          element={
            <Layout>
              <ContractDetailsPage />
            </Layout>
          }
        />
        <Route
          path="/menu"
          element={
            <Layout>
              <Menu />
            </Layout>
          }
        />
        <Route
          path="/employee-details/:employeeId"
          element={
            <Layout>
              <EmployeeDetails />
            </Layout>
          }
        />
        <Route
          path="/payroll/payslip"
          element={
            <Layout>
              <Payslip />
            </Layout>
          }
        />
        <Route
          path="/payroll/payslip/:payslipId"
          element={
            <Layout>
              <PayslipDetailsPage />
            </Layout>
          }
        />
     */}
      </Routes> 
  );
};

export default AppRoutes;





