import React, { useState } from 'react';
import Header from '../common/Header/Header';
import Sidebar from '../common/Sidebar/Sidebar';
import CPFReporting from '../cpf/CPFReporting/CPFReporting';
import CPFConfiguration from '../cpf/CPFConfiguration/CPFConfiguration';
import { useBreadcrumb } from '../../hooks/useBreadcrumb';
import './Dashboard.scss';
import Department from '../employee/Department/Department';
import Employee from '../employee/employees/Employee';
import PayslipTable from '../common/PayslipTable/PayslipTable';
import { fetchPayslips, Payslip } from '../../services/payslipApiService';
import SalaryRuleCategoryTable from '../common/SalaryRuleCategoryTable/SalaryRuleCategoryTable';
import { fetchSalaryRuleCategories, SalaryRuleCategory } from '../../services/salaryRuleCategoryApiService';
import SalaryRuleTable from '../common/SalaryRuleTable/SalaryRuleTable';
import { fetchSalaryRules, SalaryRule } from '../../services/salaryRuleApiService';
import WorkLocation from '../WorkLocation/WorkLocation';
import Contract from '../Contracts/Contract';
import SalaryStructureTable from '../common/SalaryStructureTable/SalaryStructureTable';
import { fetchSalaryStructures, SalaryStructure } from '../../services/salaryStructureApiService';
import DashboardHome from './DashboardHome';
import AttendanceTable from '../attendance/AttendanceTable';
import { fetchAttendance, Attendance } from '../../services/attendanceApiService';
import OdooApiTest from '../debug/OdooApiTest';
import BatchPayslip from '../common/BatchPayslip/BatchPayslip';
import ExpenseList from '../expense/expense_dashboard/ExpenseList';
import ExpenseReportPage from '../expense/Expense_report/ExpenseReportPage';
import ExpenseCategories from '../expense/expenseCategories/expenseCategories';
import PendingExpenseApprovals from '../common/ExpenseReport/PendingExpenseApprovals';
import ProjectList from '../project/ProjectList';
import TaskList from '../task/TaskList';
import AllTaskList from '../alltask/allTaskList';
import TimesheetList from '../Timesheets/TimesheetList';
import AllTimesheets from '../Timesheets/AllTimesheets';
import ByEmployeeList from '../Timesheets/Reporting/ByEmployeeList';
import ByTaskList from '../Timesheets/Reporting/ByTaskList';
import Pipeline from '../crm/crmdashboard';
import MyPipeline from '../crm/myPipelineDashboard';
import MyActivities from '../crm/myActivities';
import ActivitiesDashboard from '../crm/ActivitiesDashboard';
import Teams from '../crm/Teams';
import ForecastReport from '../crm/CrmReportingDashboard';
import Contacts from '../contacts/ContactsDashboard';
import MyTimeOffDashboard from '../Time_off/time_off/MyTimeOffDashboard';
import AllTimeOff from '../Time_off/time_off/time_off_dashboard';
import MyCalendar from '../Time_off/time_off/TimeOffCalendarDashboard';
import ManagerialCalendar from '../Time_off/time_off/ManagerialCalendarDashboard';
import TimeOffReportingByEmployee from '../Time_off/time_off/TimeOffReportingByEmployee';
import TimeOffReportingByLeaveType from '../Time_off/time_off/TimeOffReportingByLeaveType';
import AllAllocations from '../Time_off/time_off/AllAllocationsDashboard';
import MyAllocations from '../Time_off/time_off/MyAllocationsDashboard';





const Dashboard: React.FC = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loadingPayslips, setLoadingPayslips] = useState(false);
  const [salaryRuleCategories, setSalaryRuleCategories] = useState<SalaryRuleCategory[]>([]);
  const [loadingSalaryRuleCategories, setLoadingSalaryRuleCategories] = useState(false);
  const [salaryRules, setSalaryRules] = useState<SalaryRule[]>([]);
  const [loadingSalaryRules, setLoadingSalaryRules] = useState(false);
  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>([]);
  const [loadingSalaryStructures, setLoadingSalaryStructures] = useState(false);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const breadcrumbItems = useBreadcrumb(activeSection);
  const [loadingExpenseDashboard, setLoadingExpenseDashboard] = useState(false);
  const [loadingProject, setLoadingProject] = useState(false);



  React.useEffect(() => {
    if (activeSection === 'pay-slip') {
      setLoadingPayslips(true);
      fetchPayslips()
        .then(data => setPayslips(data))
        .finally(() => setLoadingPayslips(false));
    } else if (activeSection === 'salary-rule-categories') {
      setLoadingSalaryRuleCategories(true);
      fetchSalaryRuleCategories()
        .then(data => setSalaryRuleCategories(data))
        .finally(() => setLoadingSalaryRuleCategories(false));
    } else if (activeSection === 'salary-rules') {
      setLoadingSalaryRules(true);
      fetchSalaryRules()
        .then(data => setSalaryRules(data))
        .finally(() => setLoadingSalaryRules(false));
    } else if (activeSection === 'salary-structures') {
      setLoadingSalaryStructures(true);
      fetchSalaryStructures()
        .then(data => setSalaryStructures(data))
        .finally(() => setLoadingSalaryStructures(false));
    } else if (activeSection === 'attendance') {
      setLoadingAttendance(true);
      fetchAttendance()
        .then(data => setAttendance(data))
        .finally(() => setLoadingAttendance(false));
    } 
    else if (activeSection == 'expense') {
      setLoadingExpenseDashboard(true)
    }
    else if (activeSection =='project'){
      setLoadingProject(true)
    }
    else if(activeSection == 'task'){
      setLoadingProject(true)
    }
    else if(activeSection == 'timesheets'){
      setLoadingProject(true)
    }
       
  }, [activeSection]);

  const handleToggleSidebar = () => {
    setSidebarOpen(!isSidebarOpen);
  };

  const handleSectionChange = (section: string) => {
    setActiveSection(section);
    if (window.innerWidth < 960) {
      setSidebarOpen(false);
    }
  };

  // Handle window resize for responsive behavior
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 960 && isSidebarOpen) {
        setSidebarOpen(false); // Only close sidebar when switching to mobile view if it was open
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isSidebarOpen]);

  // Adjust content margin based on sidebar state for tablet/desktop
  React.useEffect(() => {
    const content = document.querySelector('.dashboard__content') as HTMLElement;
    if (content && window.innerWidth >= 960) {
      if (isSidebarOpen) {
        content.style.marginLeft = '300px';
      } else {
        content.style.marginLeft = '0px';
      }
    }
  }, [isSidebarOpen]);

  const handleEmployeeNavigate = (id: number) => {
    console.log(`Navigating to employee with ID: ${id}`);
    // You can implement navigation to a detail page here, e.g.:
    // setActiveSection(`employee/${id}`);
  };

  const getSectionTitle = () => {
    // This can be improved by fetching the title from a shared menuItems array
    return activeSection.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <div><DashboardHome onModuleSelect={handleSectionChange} /></div>;
      case '/':
        return <div><DashboardHome onModuleSelect={handleSectionChange} /></div>;
      case 'reporting':
        return <CPFReporting />;
      case 'attendance':
        return <AttendanceTable data={attendance} loading={loadingAttendance} />;
      case 'configuration':
        return <CPFConfiguration />;
      case 'employee-list':
        return <Employee onNavigate={handleEmployeeNavigate} />;
      case 'department':
        return <Department />;
      case 'employee-list':
        return <Employee onNavigate={handleEmployeeNavigate} />;
      case 'department':
        return <Department />;
        case 'expense-dashboard':
          return <ExpenseList/>;
        case 'expense-report':
          return <ExpenseReportPage/>
        case 'expense-category':
        return <ExpenseCategories />
      case 'expense-approvals': 
        return <PendingExpenseApprovals />
      case 'projects':
        return <ProjectList />;
      case 'my-tasks':
        return <TaskList />
      case 'all-task':
        return <AllTaskList />
      case 'my-timesheets':
        return <TimesheetList />
      case 'all-timesheets':
        return <AllTimesheets />
      case 'by-employee':
        return <ByEmployeeList />
      case 'by-project':
        return <ByTaskList />
      
  
      case 'pay-slip':

        return (
          <div>
            <PayslipTable
              data={payslips}
              loading={loadingPayslips}
              onPayslipCreated={() => {
                setLoadingPayslips(true);
                fetchPayslips()
                  .then(data => setPayslips(data))
                  .finally(() => setLoadingPayslips(false));
              }}
              onPayslipUpdated={() => {
                setLoadingPayslips(true);
                fetchPayslips()
                  .then(data => setPayslips(data))
                  .finally(() => setLoadingPayslips(false));
              }}
            />
          </div>
        );
      case 'salary-rule-categories':
        return (
          <div>
            <SalaryRuleCategoryTable
              data={salaryRuleCategories}
              loading={loadingSalaryRuleCategories}
              onCategoryCreated={() => {
                setLoadingSalaryRuleCategories(true);
                fetchSalaryRuleCategories()
                  .then(data => setSalaryRuleCategories(data))
                  .finally(() => setLoadingSalaryRuleCategories(false));
              }}
              onCategoryUpdated={() => {
                setLoadingSalaryRuleCategories(true);
                fetchSalaryRuleCategories()
                  .then(data => setSalaryRuleCategories(data))
                  .finally(() => setLoadingSalaryRuleCategories(false));
              }}
            />
          </div>
        );
      case 'salary-rules':
        return (
          <div>
            <SalaryRuleTable
              data={salaryRules}
              loading={loadingSalaryRules}
              onSalaryRuleCreated={() => {
                setLoadingSalaryRules(true);
                fetchSalaryRules()
                  .then(data => setSalaryRules(data))
                  .finally(() => setLoadingSalaryRules(false));
              }}
              onSalaryRuleUpdated={() => {
                setLoadingSalaryRules(true);
                fetchSalaryRules()
                  .then(data => setSalaryRules(data))
                  .finally(() => setLoadingSalaryRules(false));
              }}
            />
          </div>
        );
      case 'work-location':
        return <WorkLocation />;
      case 'contracts':
        return <Contract />;
      case 'salary-structures':
        return (
          <div>
            <SalaryStructureTable
              data={salaryStructures}
              loading={loadingSalaryStructures}
              onStructureCreated={() => {
                setLoadingSalaryStructures(true);
                fetchSalaryStructures()
                  .then(data => setSalaryStructures(data))
                  .finally(() => setLoadingSalaryStructures(false));
              }}
              onStructureUpdated={() => {
                setLoadingSalaryStructures(true);
                fetchSalaryStructures()
                  .then(data => setSalaryStructures(data))
                  .finally(() => setLoadingSalaryStructures(false));
              }}
            />
          </div>
        );
      case 'batch-payslip':
        return <BatchPayslip />;
      case 'my-timeoff':
        return <MyTimeOffDashboard />;
      case 'all-timeoff':
        return <AllTimeOff />;
      case 'my-calendar':
        return <MyCalendar />;
      case 'all-allocations':
        return <AllAllocations />;
      case 'my-allocations':
        return <MyAllocations />;
      case 'managerial-calendar':
        return <ManagerialCalendar />;
      case 'by-leavetypereport':
        return <TimeOffReportingByLeaveType />;
      case 'by-employeereport':
        return <TimeOffReportingByEmployee />;
      case 'pipeline':
        return <Pipeline />;
      case 'my-pipeline':
        return <MyPipeline />;
      case 'activities':
        return <ActivitiesDashboard />;
      case 'myactivities':
        return <MyActivities />;
      case 'teams':
        return <Teams />;
      case 'forecast-report':
        return <ForecastReport />;
      case 'contacts':
        return <Contacts />;
      case 'api-test':
        return <OdooApiTest />;
      default:
        return (
          <div className="dashboard__placeholder">
            <h3>{getSectionTitle()}</h3>
            <p>This section is under construction.</p>
          </div>
        );
    }
  };


  return (
    <div className="dashboard">
      {/* Header - Always visible at the top */}
      <Header
        title={getSectionTitle()}
        isSidebarOpen={isSidebarOpen}
        onMenuToggle={handleToggleSidebar}
        breadcrumbItems={breadcrumbItems}
        onBreadcrumbNavigate={handleSectionChange}
      />

      {/* Main content area with sidebar and content */}
      <div className="dashboard__main-container">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setSidebarOpen(false)}
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
        />
        <main className="dashboard__content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
