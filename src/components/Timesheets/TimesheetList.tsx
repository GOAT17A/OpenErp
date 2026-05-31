import React, { useEffect, useState } from 'react';
import { fetchMyTimesheets, TimesheetEntry, createTimesheetEntry, updateTimesheetEntry } from '../../services/timesheetsApiServices';
import { fetchProjects, fetchTasks } from '../../services/taskApiService';
import { fetchProjectById } from '../../services/projectApiService';
import { authService } from '../../services/authService';
import Table, { TableColumn } from '../common/Table/Table';
 

// Extend TimesheetEntry for local state to support projectId and taskId
interface TimesheetRow extends TimesheetEntry {
  projectId?: number;
  taskId?: number;
  id?: number;
}

const TimesheetList: React.FC = () => {
  const [timesheets, setTimesheets] = useState<TimesheetRow[]>([]);
  const [addingNew, setAddingNew] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [projects, setProjects] = useState<Array<{id: number; name: string}>>([]);
  const [dropdownRowIdx, setDropdownRowIdx] = useState<number | null>(null);
  const [projectSearch, setProjectSearch] = useState('');
  const [taskDropdownRowIdx, setTaskDropdownRowIdx] = useState<number | null>(null);
  const [taskSearch, setTaskSearch] = useState('');
  const [tasks, setTasks] = useState<Array<{id: number; name: string; effective_hours?: number; allocated_hours?: number; project_id?: [number, string] | false}>>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTimesheetList();
    fetchProjectsList();
    fetchTasksList();
  }, []);
  const fetchTasksList = async () => {
    try {
      const data = await fetchTasks();
      // Keep id, name, effective_hours, allocated_hours, project_id for dropdown
      setTasks(
        data.map((t: any) => ({
          id: t.id,
          name: t.name,
          effective_hours: t.effective_hours,
          allocated_hours: t.allocated_hours,
          project_id: t.project_id,
        }))
      );
    } catch (err) {
      // ignore for now
    }
  };
  // Handler for selecting a task from dropdown
  const handleTaskSelect = (rowIdx: number, taskId: number) => {
    const task = tasks.find((t) => t.id === taskId);
    setTimesheets((prev) =>
      prev.map((row, idx) => {
        if (idx === rowIdx && task) {
          // If the row is new and time_spent is empty or '00:00', auto-fill from task's allocated_hours if available
          let newTimeSpent = row.time_spent;
          if ((!row.time_spent || row.time_spent === '00:00') && typeof task.allocated_hours === 'number') {
            // Use allocated_hours as default, format as H:MM
            const hours = Math.floor(task.allocated_hours);
            const minutes = Math.round((task.allocated_hours - hours) * 60)
              .toString()
              .padStart(2, '0');
            newTimeSpent = `${hours}:${minutes}`;
          }
          return { ...row, task: task.name, taskId: task.id, time_spent: newTimeSpent || '00:00' };
        }
        return row;
      })
    );
    setTaskDropdownRowIdx(null);
  };

  const fetchTimesheetList = async () => {
    setLoading(true);
    try {
      const user = authService.getCurrentUser();
      if (!user || !user.id) {
        setError('User not logged in');
        setLoading(false);
        return;
      }
      const userId = parseInt(user.id, 10);
      const rawData = await fetchMyTimesheets(userId);
      // Transform Odoo response to match TimesheetEntry for table display, including id
      const transformed: TimesheetRow[] = (rawData || []).map((item: any) => ({
        id: item.id,
        date: item.date,
        project: Array.isArray(item.project_id) ? item.project_id[1] : '',
        projectId: Array.isArray(item.project_id) ? item.project_id[0] : null,
        task: Array.isArray(item.task_id) ? item.task_id[1] : '',
        taskId: Array.isArray(item.task_id) ? item.task_id[0] : null,
        description: item.name,
        time_spent: item.unit_amount ? item.unit_amount.toFixed(2) : '0.00',
      }));
      setTimesheets(transformed);
    } catch (err) {
      setError('Failed to load timesheets');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectsList = async () => {
    try {
      const user = authService.getCurrentUser();
      let data = await fetchProjects(user && user.id ? parseInt(user.id, 10) : undefined);
      setProjects(data);
    } catch (err) {
      // ignore for now
    }
  };

  // Handler for selecting a project from dropdown
  const handleProjectSelect = (rowIdx: number, projectId: number) => {
    const project = projects.find((p) => p.id === projectId);
    setTimesheets((prev) =>
      prev.map((row, idx) =>
        idx === rowIdx && project
          ? {
              ...row,
              project: project.name,
              projectId: project.id,
              // Reset task and taskId when project changes
              task: '',
              taskId: undefined,
            }
          : row
      )
    );
    setDropdownRowIdx(null);
  };

  const handleSave = async () => {
    setError(null); // Clear error before starting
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
        // Only update if any editable field has changed (optional: for now, always update)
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

      await fetchTimesheetList(); // Refresh list from backend
      setError(null); // Clear error after successful save
    } catch (err: any) {
      setError(err.message || 'Failed to save timesheet.');
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<any>[] = [
    { key: 'date', title: 'Date', sortable: true },
    {
      key: 'project',
      title: 'Project',
      sortable: true,
      render: (row, idx) => (
        <div style={{ position: 'relative' }}>
          <span
            className="cursor-pointer text-black-600 hover:underline"
            onClick={() => {
              setDropdownRowIdx(idx);
              setTaskDropdownRowIdx(null);
            }}
          >
            {row.project || <span className="text-gray-400">Select Project</span>}
          </span>
          {dropdownRowIdx === idx && (
            <div
              className="absolute z-10 bg-white border rounded shadow p-2 mt-1"
              style={{ minWidth: 240 }}
            >
              <input
                type="text"
                className="w-full px-2 py-1 mb-2 border rounded text-sm"
                placeholder="Search projects..."
                value={projectSearch}
                onChange={e => setProjectSearch(e.target.value)}
                autoFocus
              />
              <ul className="max-h-48 overflow-y-auto">
                {projects.filter(proj =>
                  proj.name.toLowerCase().includes(projectSearch.toLowerCase())
                ).map((proj) => (
                  <li
                    key={proj.id}
                    className="px-2 py-1 hover:bg-black-100 cursor-pointer"
                    onClick={() => {
                      handleProjectSelect(idx, proj.id);
                      setProjectSearch('');
                    }}
                  >
                    {proj.name}
                  </li>
                ))}
                {projects.filter(proj =>
                  proj.name.toLowerCase().includes(projectSearch.toLowerCase())
                ).length === 0 && (
                  <li className="px-2 py-1 text-gray-400 italic">No projects found</li>
                )}
              </ul>
              <button
                className="mt-1 text-xs text-gray-500 hover:text-gray-700"
                onClick={() => {
                  setDropdownRowIdx(null);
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
              setTaskDropdownRowIdx(idx);
              setDropdownRowIdx(null);
            }}
          >
            {row.task || <span className="text-gray-400">Select Task</span>}
          </span>
          {taskDropdownRowIdx === idx && (
            <div
              className="absolute z-10 bg-white border rounded shadow p-2 mt-1"
              style={{ minWidth: 240 }}
            >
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
                  const projectId = row.projectId;
                  const filteredTasks = tasks.filter(
                    (task) => task.project_id && task.project_id[0] === projectId && task.name.toLowerCase().includes(taskSearch.toLowerCase())
                  );
                  if (filteredTasks.length === 0) {
                    return <li className="px-2 py-1 text-gray-400 italic">No tasks for this project</li>;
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
                          handleTaskSelect(idx, task.id);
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
                  setTaskDropdownRowIdx(null);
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
        <span>Loading Timesheets...</span>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center mb-4">
        {!addingNew && (
          <button
            className="bg-sky-600 hover:bg-sky-700 text-white font-semibold py-1 px-4 rounded mr-2"
            onClick={() => {
              setTimesheets((prev) => [
                {
                  date: new Date().toISOString().slice(0, 10),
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
            }}
          >
            New
          </button>
        )}
        {addingNew && (
          <>
            <button
              className="bg-sky-600 hover:bg-sky-700 text-white font-semibold py-1 px-4 rounded mr-2 disabled:opacity-50"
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
        <h2 className="text-xl font-bold ml-2">My Timesheets</h2>
      </div>
      <Table
        columns={columns}
        data={timesheets}
        rowKey={(row) => `${row.date}-${row.project}-${row.task}-${row.description}-${row.time_spent}-${Math.random()}`}
      />
    </div>
  );
};

export default TimesheetList;
