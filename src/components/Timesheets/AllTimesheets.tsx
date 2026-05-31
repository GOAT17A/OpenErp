
import React, { useEffect, useState } from 'react';
import { fetchAllTimesheets, fetchUserProjects, createTimesheetEntry, updateTimesheetEntry } from '../../services/timesheetsApiServices';
import { fetchProjectById } from '../../services/projectApiService';
import { authService } from '../../services/authService';
import { fetchEmployees } from '../../services/employeeApiService';
import Table, { TableColumn } from '../common/Table/Table';
import { fetchTasks } from '../../services/taskApiService';
  


interface AllTimesheetRow {
  date: string;
  employee: string;
  project: string;
  projectId?: number;
  task: string;
  taskId?: number;
  description: string;
  time_spent: string;
  id?: number;
}

const AllTimesheets: React.FC = () => {
  const [timesheets, setTimesheets] = useState<AllTimesheetRow[]>([]);
  const [addingNew, setAddingNew] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 80;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [employeeDropdownIdx, setEmployeeDropdownIdx] = useState<number | null>(null);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [employees, setEmployees] = useState<Array<{id: number; name: string}>>([]);
  const [taskDropdownIdx, setTaskDropdownIdx] = useState<number | null>(null);
  const [taskSearch, setTaskSearch] = useState('');
  const [tasks, setTasks] = useState<Array<{
    id: number;
    name: string;
    project_id?: [number, string] | false;
    allocated_hours?: number;
    effective_hours?: number;
    remaining?: number;
    remaining_hours?: number;
  }>>([]);

  // Fetch all tasks on mount
  useEffect(() => {
    const fetchAllTasks = async () => {
      try {
        const data = await fetchTasks();
        setTasks(data);
      } catch (err) {
        // ignore
      }
    };
    fetchAllTasks();
  }, []);

  useEffect(() => {
    fetchTimesheetList();
    fetchAllEmployees();
  }, []);

  const fetchAllEmployees = async () => {
    try {
      const data = await fetchEmployees();
      setEmployees(data.map((e: any) => ({ id: e.id, name: e.name })));
    } catch (err) {
      // ignore
    }
  };

  const [saving, setSaving] = useState(false);

  const fetchTimesheetList = async () => {
    setLoading(true);
    try {
      const rawData = await fetchAllTimesheets();
      const transformed: AllTimesheetRow[] = (rawData || []).map((item: any) => ({
        date: item.date,
        employee: Array.isArray(item.employee_id) ? item.employee_id[1] : '',
        project: Array.isArray(item.project_id) ? item.project_id[1] : '',
        projectId: Array.isArray(item.project_id) ? item.project_id[0] : undefined,
        task: Array.isArray(item.task_id) ? item.task_id[1] : '',
        taskId: Array.isArray(item.task_id) ? item.task_id[0] : undefined,
        description: item.name,
        time_spent: item.unit_amount ? item.unit_amount.toFixed(2) : '0.00',
        id: item.id,
      }));
      setTimesheets(transformed);
    } catch (err) {
      setError('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  };

  // Handler for Save (create/edit)
  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      const user = authService.getCurrentUser();
      if (!user || !user.id) {
        setError('User not logged in');
        setSaving(false);
        return;
      }
      const userId = parseInt(user.id, 10);
      // Separate new and existing rows
      const newRows = timesheets.filter(row => !row.id && (row.projectId || row.taskId || row.time_spent));
      const existingRows = timesheets.filter(row => row.id);

      // Save new rows
      for (const row of newRows) {
        if (!row.projectId || !row.taskId || !row.time_spent) {
          setError('Please fill Project, Task, and Time Spent for new timesheet rows.');
          setSaving(false);
          return;
        }
        // Fetch account_id for the selected project
        const project = await fetchProjectById(row.projectId);
        const analyticAccountId = project && project.account_id && Array.isArray(project.account_id)
          ? project.account_id[0]
          : undefined;
        if (!analyticAccountId) {
          setError('Selected project does not have an analytic account.');
          setSaving(false);
          return;
        }
        await createTimesheetEntry({
          date: row.date,
          projectId: row.projectId,
          taskId: row.taskId,
          description: row.description || '',
          timeSpent: row.time_spent,
          userId,
          accountId: analyticAccountId,
        });
      }

      // Update existing rows
      for (const row of existingRows) {
        if (!row.id || !row.projectId || !row.taskId || !row.time_spent) continue;
        // Fetch account_id for the selected project
        const project = await fetchProjectById(row.projectId);
        const analyticAccountId = project && project.account_id && Array.isArray(project.account_id)
          ? project.account_id[0]
          : undefined;
        if (!analyticAccountId) {
          setError('Selected project does not have an analytic account.');
          setSaving(false);
          return;
        }
        await updateTimesheetEntry({
          id: row.id,
          date: row.date,
          projectId: row.projectId,
          taskId: row.taskId,
          description: row.description || '',
          timeSpent: row.time_spent,
          userId,
          accountId: analyticAccountId,
        });
      }

      setError(null);
      // Always refresh after save
      await fetchTimesheetList();
      setSaving(false); // Move here so button resets immediately after refresh
    } catch (err: any) {
      setError(err.message || 'Failed to save timesheet.');
      setSaving(false);
    }
  };

  // Handler for New row
  const handleNew = () => {
    setTimesheets((prev) => [
      {
        date: new Date().toISOString().slice(0, 10),
        employee: '',
        project: '',
        projectId: undefined,
        task: '',
        taskId: undefined,
        description: '',
        time_spent: '00:00',
      },
      ...prev,
    ]);
    setAddingNew(true);
  };

  const [projectDropdownIdx, setProjectDropdownIdx] = useState<number | null>(null);
  const [projectSearch, setProjectSearch] = useState('');
  const [projects, setProjects] = useState<Array<{id: number; name: string}>>([]);

  const columns: TableColumn<AllTimesheetRow>[] = [
    { key: 'date', title: 'Date', sortable: true },
    {
      key: 'employee',
      title: 'Employee',
      sortable: true,
      render: (row, idx) => (
        <div style={{ position: 'relative' }}>
          <span
            className="cursor-pointer text-black-600 hover:underline"
            onClick={() => setEmployeeDropdownIdx(idx)}
          >
            {row.employee || <span className="text-gray-400">Select Employee</span>}
          </span>
          {employeeDropdownIdx === idx && (
            <div className="absolute z-10 bg-white border rounded shadow p-2 mt-1" style={{ minWidth: 240 }}>
              <input
                type="text"
                className="w-full px-2 py-1 mb-2 border rounded text-sm"
                placeholder="Search employees..."
                value={employeeSearch}
                onChange={e => setEmployeeSearch(e.target.value)}
                autoFocus
              />
              <ul className="max-h-48 overflow-y-auto">
                {(() => {
                  const filteredEmployees = employees.filter(emp =>
                    emp.name.toLowerCase().includes(employeeSearch.toLowerCase())
                  );
                  if (filteredEmployees.length === 0) {
                    return <li className="px-2 py-1 text-gray-400 italic">No employees found</li>;
                  }
                  return filteredEmployees.map((emp) => (
                    <li
                      key={emp.id}
                      className="px-2 py-1 hover:bg-black-100 cursor-pointer"
                      onClick={() => {
                        setTimesheets(prev => prev.map((r, i) => i === idx ? { ...r, employee: emp.name } : r));
                        setEmployeeDropdownIdx(null);
                        setEmployeeSearch('');
                      }}
                    >
                      {emp.name}
                    </li>
                  ));
                })()}
              </ul>
              <button
                className="mt-1 text-xs text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setEmployeeDropdownIdx(null);
                  setEmployeeSearch('');
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'project',
      title: 'Project',
      sortable: true,
      render: (row, idx) => (
        <div style={{ position: 'relative' }}>
          <span
            className="cursor-pointer text-black-600 hover:underline"
            onClick={async () => {
              setProjectDropdownIdx(idx);
              // Fetch all projects (no userId)
              const data = await fetchUserProjects();
              setProjects(data);
              setEmployeeDropdownIdx(null);
            }}
          >
            {row.project || <span className="text-gray-400">Select Project</span>}
          </span>
          {projectDropdownIdx === idx && (
            <div className="absolute z-10 bg-white border rounded shadow p-2 mt-1" style={{ minWidth: 240 }}>
              <input
                type="text"
                className="w-full px-2 py-1 mb-2 border rounded text-sm"
                placeholder="Search projects..."
                value={projectSearch}
                onChange={e => setProjectSearch(e.target.value)}
                autoFocus
              />
              <ul className="max-h-48 overflow-y-auto">
                {(() => {
                  const filteredProjects = projects.filter(proj =>
                    proj.name.toLowerCase().includes(projectSearch.toLowerCase())
                  );
                  if (filteredProjects.length === 0) {
                    return <li className="px-2 py-1 text-gray-400 italic">No projects found</li>;
                  }
                  return filteredProjects.map((proj) => (
                    <li
                      key={proj.id}
                      className="px-2 py-1 hover:bg-black-100 cursor-pointer"
                      onClick={() => {
                        setTimesheets(prev => prev.map((r, i) => i === idx ? { ...r, project: proj.name, projectId: proj.id, task: '', taskId: undefined } : r));
                        setProjectDropdownIdx(null);
                        setProjectSearch('');
                      }}
                    >
                      {proj.name}
                    </li>
                  ));
                })()}
              </ul>
              <button
                className="mt-1 text-xs text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setProjectDropdownIdx(null);
                  setProjectSearch('');
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'task',
      title: 'Task',
      sortable: true,
      render: (row, idx) => (
        <div style={{ position: 'relative' }}>
          <span
            className="cursor-pointer text-black-600 hover:underline"
            onClick={() => {
              setTaskDropdownIdx(idx);
              setProjectDropdownIdx(null);
              setEmployeeDropdownIdx(null);
            }}
          >
            {row.task || <span className="text-gray-400">Select Task</span>}
          </span>
          {taskDropdownIdx === idx && (
            <div className="absolute z-10 bg-white border rounded shadow p-2 mt-1" style={{ minWidth: 280 }}>
              <input
                type="text"
                className="w-full px-2 py-1 mb-2 border rounded text-sm"
                placeholder="Search tasks..."
                value={taskSearch}
                onChange={e => setTaskSearch(e.target.value)}
                autoFocus
              />
              <ul className="max-h-48 overflow-y-auto">
                {(() => {
                  const filteredTasks = tasks
                    .filter((task) => {
                      if (!row.project) return false;
                      if (!task.project_id || !Array.isArray(task.project_id)) return false;
                      return task.project_id[1] === row.project && task.name.toLowerCase().includes(taskSearch.toLowerCase());
                    });
                  if (filteredTasks.length === 0) {
                    return <li className="px-2 py-1 text-gray-400 italic">No tasks found</li>;
                  }
                  return filteredTasks.map((task) => {
                    let timeRemaining = null;
                    if (
                      typeof task.allocated_hours === 'number' &&
                      typeof task.effective_hours === 'number'
                    ) {
                      const remaining = task.allocated_hours - task.effective_hours;
                      const sign = remaining < 0 ? '-' : '';
                      const abs = Math.abs(remaining);
                      const hours = Math.floor(abs);
                      const minutes = Math.round((abs - hours) * 60)
                        .toString()
                        .padStart(2, '0');
                      timeRemaining = `${sign}${hours}:${minutes} remaining`;
                    }
                    return (
                      <li
                        key={task.id}
                        className="px-2 py-1 hover:bg-black-100 cursor-pointer"
                        onClick={() => {
                          setTimesheets(prev => prev.map((r, i) => {
                            if (i === idx) {
                              let newTimeSpent = r.time_spent;
                              if (typeof task.allocated_hours === 'number') {
                                const hours = Math.floor(task.allocated_hours);
                                const minutes = Math.round((task.allocated_hours - hours) * 60).toString().padStart(2, '0');
                                newTimeSpent = `${hours}:${minutes}`;
                              } else {
                                newTimeSpent = '00:00';
                              }
                              return { ...r, task: task.name, taskId: task.id, time_spent: newTimeSpent };
                            }
                            return r;
                          }));
                          setTaskDropdownIdx(null);
                          setTaskSearch('');
                        }}
                      >
                        {task.name}
                        {timeRemaining && (
                          <span className="ml-2 text-xs text-gray-500">({timeRemaining})</span>
                        )}
                      </li>
                    );
                  });
                })()}
              </ul>
              <button
                className="mt-1 text-xs text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setTaskDropdownIdx(null);
                  setTaskSearch('');
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      ),
    },
    { key: 'description', title: 'Description' },
    { key: 'time_spent', title: 'Time Spent', sortable: true },
  ];

  if (loading) {
    return (
      <div className="timesheet-loading">
        <div className="spinner" />
        <span>Loading All Timesheets...</span>
      </div>
    );
  }

  // Pagination logic
  const totalPages = Math.ceil(timesheets.length / pageSize);
  const paginatedData = timesheets.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="p-4">
      <div className="flex items-center mb-4">
        {!addingNew && (
          <button
            className="bg-sky-600 hover:bg-sky-700 text-white font-semibold py-1 px-4 rounded mr-2"
            onClick={handleNew}
          >
            New
          </button>
        )}
        {addingNew && (
          <>
            <button
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-1 px-4 rounded mr-2 disabled:opacity-50"
              onClick={async () => {
                await handleSave();
                setAddingNew(false);
              }}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              className="bg-gray-400 hover:bg-gray-500 text-white font-semibold py-1 px-4 rounded mr-2"
              onClick={() => {
                setTimesheets((prev) => prev.slice(1));
                setAddingNew(false);
              }}
            >
              Discard
            </button>
          </>
        )}
        <h2 className="text-xl font-bold ml-2">All Timesheets</h2>
      </div>
      {error ? (
        <div className="text-red-500">{error}</div>
      ) : null}
      <Table
        columns={columns}
        data={paginatedData}
        rowKey={(row) => `${row.date}-${row.employee}-${row.project}-${row.task}-${row.description}-${row.time_spent}-${row.id || ''}`}
      />
      <div className="flex justify-end items-center mt-6 gap-3">
        <button
          className="w-14 h-7 flex items-center justify-center rounded-full border border-sky-400 bg-white text-sky-700 text-xs font-semibold shadow-sm hover:bg-sky-50 hover:border-sky-600 transition disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={currentPage === 1}
          aria-label="Previous Page"
        >
          Prev
        </button>
        <span className="mx-1 px-2 py-1 bg-white rounded-full text-sky-800 font-semibold border border-sky-200 text-xs shadow-sm">
          {currentPage} / {totalPages}
        </span>
        <button
          className="w-14 h-7 flex items-center justify-center rounded-full border border-sky-400 bg-white text-sky-700 text-xs font-semibold shadow-sm hover:bg-sky-50 hover:border-sky-600 transition disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={currentPage === totalPages}
          aria-label="Next Page"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AllTimesheets;
