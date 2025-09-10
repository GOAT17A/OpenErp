import React, { useEffect, useState } from 'react';
import Table from '../Table/Table';
import { Task, fetchTasks } from '../../../services/taskApiService';
import TaskForm from '../TaskForm/TaskForm';

interface TaskTableProps {
  data?: Task[];
  loading?: boolean;
  className?: string;
  onTaskCreated?: () => void;
  onTaskUpdated?: (id: number) => void;
}

const groupTaskByBucket = (tasks: Task[], stageMap: Record<string, number>) => {
  const today = new Date().toISOString().slice(0, 10);
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 6);
  const startWeek = startOfWeek.toISOString().slice(0, 10);
  const endWeek = endOfWeek.toISOString().slice(0, 10);
  const startOfMonth = new Date(today.slice(0, 7) + "-01");
  const endOfMonth = new Date(startOfMonth);
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(endOfMonth.getDate() - 1);
  const startMonth = startOfMonth.toISOString().slice(0, 10);
  const endMonth = endOfMonth.toISOString().slice(0, 10);

  // Odoo-style: assign each task to only one bucket, with Done/Cancelled taking precedence
  const grouped: { [key: string]: Task[] } = {
    Inbox: [],
    Today: [],
    'This Week': [],
    'This Month': [],
    Later: [],
    Done: [],
    Cancelled: [],
  };

  tasks.forEach(t => {
    if (Array.isArray(t.stage_id) && typeof stageMap["Done"] === "number" && t.stage_id[0] === stageMap["Done"]) {
      grouped.Done.push(t);
    } else if (Array.isArray(t.stage_id) && typeof stageMap["Cancelled"] === "number" && t.stage_id[0] === stageMap["Cancelled"]) {
      grouped.Cancelled.push(t);
    } else if (!t.date_deadline) {
      grouped.Inbox.push(t);
    } else if (t.date_deadline === today) {
      grouped.Today.push(t);
    } else if (typeof t.date_deadline === 'string' && t.date_deadline >= startWeek && t.date_deadline <= endWeek) {
      grouped['This Week'].push(t);
    } else if (typeof t.date_deadline === 'string' && t.date_deadline >= startMonth && t.date_deadline <= endMonth) {
      grouped['This Month'].push(t);
    } else if (typeof t.date_deadline === 'string' && t.date_deadline > endMonth) {
      grouped.Later.push(t);
    }
  });
  return grouped;
}

const TaskTable: React.FC<TaskTableProps> = ({
  data,
  loading: externalLoading = false,
  className = '',
}) => {
  const [tasks, setTasks] = useState<Task[]>(data || []);
  const [loading, setLoading] = useState(externalLoading);
  const [stageMap, setStageMap] = useState<Record<string, number>>({});
  const [selectedBucket, setSelectedBucket] = useState<string | null>(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [rowLoading, setRowLoading] = useState(false);

  useEffect(() => {
    if (!data) {
      loadTasks();
    } else {
      setTasks(data);
    }
    
    // eslint-disable-next-line no-console
    setTimeout(() => {
      console.log('Loaded tasks:', tasks);
      console.log('StageMap:', stageMap);
    }, 1000);
  // loadStages();
  }, [data]);

  // Set stageMap for Odoo-style grouping (replace with your actual stage IDs if different)
  useEffect(() => {
    setStageMap({ Done: 3, Cancelled: 4 });
  }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const result = await fetchTasks();
      setTasks(result);
    } catch (error) {
      console.error('Failed to load tasks', error);
    } finally {
      setLoading(false);
    }
  };



  const groupedTasks: { [key: string]: Task[] } = groupTaskByBucket(tasks, stageMap);
  const groupOrder = [
    'Inbox',
    'Today',
    'This Week',
    'This Month',
    'Later',
    'Done',
    'Cancelled',
  ];

  // Tag lookup for mapping tag_ids to names
  const [tagLookup, setTagLookup] = useState<{[id: number]: {display_name: string; color: string}} | null>(null);

  useEffect(() => {
    // Fetch tag lookup on mount
    import('../../../services/taskApiService').then(mod => {
      mod.fetchProjectTags().then(tags => {
        const lookup: {[id: number]: {display_name: string; color: string}} = {};
        tags.forEach((t: any) => { lookup[t.id] = t; });
        setTagLookup(lookup);
      });
    });
  }, []);

  const columns = [
    { key: 'name', title: 'Title' },
    {
      key: 'project_id',
      title: 'Project',
      render: (row: Task) => Array.isArray(row.project_id) ? row.project_id[1] : '',
    },
    
    {
      key: 'company_id',
      title: 'Company',
      render: (row: Task) => Array.isArray(row.company_id) ? row.company_id[1] : '',
    },
    {
      key: 'effective_hours',
      title: 'Time Spent',
      render: (row: Task) => row.effective_hours ? row.effective_hours.toFixed(2).padStart(5, '0') : '00:00',
    },
    {
      key: 'progress',
      title: 'Progress',
      render: (row: Task) => {
        // Odoo-style: percent = (effective_hours / allocated_hours) * 100
        let percent = 0;
        if (typeof row.effective_hours === 'number' && typeof row.allocated_hours === 'number' && row.allocated_hours > 0) {
          percent = (row.effective_hours / row.allocated_hours) * 100;
        }
        percent = isFinite(percent) ? percent : 0;
        const barColor = percent > 100 ? 'bg-red-500' : percent > 0 ? 'bg-green-500' : 'bg-gray-300';
        return (
          <div className="flex items-center gap-2 min-w-[100px]">
            <div className="relative h-4 bg-gray-200 rounded overflow-hidden" style={{ width: 80, minWidth: 80, maxWidth: 80 }}>
              <div
                className={`absolute left-0 top-0 h-4 ${barColor}`}
                style={{ width: `${Math.min(percent, 100)}%`, transition: 'width 0.3s' }}
              />
            </div>
            <span className={`text-sm font-medium ${percent > 100 ? 'text-red-600' : percent > 0 ? 'text-green-700' : 'text-gray-500'}`}>{Math.round(percent)}%</span>
          </div>
        );
      },
    },
    
    {
      key: 'tag_ids',
      title: 'Tags',
      render: (row: Task) => {
        if (!Array.isArray(row.tag_ids) || row.tag_ids.length === 0) return '';
        // If tag_ids are [id, name], use name; if just ids, map to name
        if (typeof row.tag_ids[0] === 'object' && Array.isArray(row.tag_ids[0]) && row.tag_ids[0].length === 2) {
          // Already [id, name]
          return (
            <div className="flex flex-wrap gap-1">
              {(row.tag_ids as [number, string][]).map((t) => (
                <span key={t[0]} className="inline-block rounded px-2 py-0.5 text-xs font-semibold bg-pink-100 text-pink-800">
                  {t[1]}
                </span>
              ))}
            </div>
          );
        } else if (tagLookup) {
          // tag_ids is array of ids, map to names
          return (
            <div className="flex flex-wrap gap-1">
              {(row.tag_ids as (number | [number, string])[]).map((idOrTuple) => {
                if (typeof idOrTuple === 'number') {
                  return tagLookup[idOrTuple] ? (
                    <span key={idOrTuple} className="inline-block rounded px-2 py-0.5 text-xs font-semibold bg-pink-100 text-pink-800">
                      {tagLookup[idOrTuple].display_name}
                    </span>
                  ) : null;
                }
                return null;
              })}
            </div>
          );
        }
        return '';
      },
    },
    {
      key: 'stage_id',
      title: 'Stage',
      render: (row: Task) => Array.isArray(row.stage_id) ? row.stage_id[1] : '',
    },
  ];

  return (
    <div className={`task-table ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">My Tasks</h3>
        <button
          onClick={() => {
            setSelectedTask(null);
            setShowTaskForm(true);
          }}
          className="px-4 py-2 bg-sky-800 text-white rounded-md"
        >
          + Add Task
        </button>
      </div>

      {/* Task Form */}
      <TaskForm
        open={showTaskForm}
        onClose={() => {
          setShowTaskForm(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onCreated={loadTasks}
      />

      {/* Status-style list with expand/collapse symbols */}
      <div className="space-y-2">
        {groupOrder.map(bucket => (
          <React.Fragment key={bucket}>
            <div
              className="flex justify-between items-center px-4 py-2 cursor-pointer hover:bg-gray-50 rounded"
              onClick={() => setSelectedBucket(bucket === selectedBucket ? null : bucket)}
            >
              <span className="flex items-center font-medium text-gray-700">
                <span className="mr-2">
                  {selectedBucket === bucket ? '▼' : '▶'}
                </span>
                {bucket}
              </span>
              <span className="text-sm text-gray-500">
                ({groupedTasks[bucket]?.length || 0})
              </span>
            </div>

            {/* Show tasks just below the clicked bucket */}
            {selectedBucket === bucket && (
              <div className="mt-2 border rounded-md p-3 bg-white shadow-sm">
                {groupedTasks[bucket]?.length === 0 ? (
                  <div className="text-gray-400 text-sm">No tasks in this bucket.</div>
                ) : (
                  <Table
                    columns={columns}
                    data={groupedTasks[bucket]}
                    rowKey={(row: Task) => row.id}
                    onRowClick={(row: Task) => {
                      setRowLoading(true);
                      setTimeout(() => {
                        setSelectedTask(row);
                        setShowTaskForm(true);
                        setRowLoading(false);
                      }, 300); // Simulate loading, adjust as needed
                    }}
                  />
                )}
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {loading && <div className="mt-4 text-gray-500">Loading...</div>}

      {/* Loader overlay when row is clicked */}
      {rowLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50">
          <div className="loading-spinner" />
        </div>
      )}
    </div>
  );
};

export default TaskTable;
