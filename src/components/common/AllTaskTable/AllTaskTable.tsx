import React, { useState, useEffect } from 'react';
import Table from '../Table/Table';
import { AllTask } from '../../../services/allTaskApiService';
import TaskForm from '../TaskForm/TaskForm';
import { fetchAssignees, updateTaskStage, fetchProjectTags } from '../../../services/taskApiService';
// Task stages for buttons
const TASK_STAGES = [
  { id: 1, name: 'New' },
  { id: 2, name: 'In Progress' },
  { id: 3, name: 'Done' },
  { id: 4, name: 'Cancelled' },
];

interface AllTaskTableProps {
  data: AllTask[];
  loading?: boolean;
  className?: string;
  onTaskCreated?: () => void;
  onTaskUpdated?: (id: number) => void;
  onRowClick?: (row: AllTask) => void;
}

const AllTaskTable: React.FC<AllTaskTableProps> = ({
  data = [],
  loading = false,
  className = '',
  onTaskCreated,
  onTaskUpdated,
  onRowClick
}) => {
  // State for assignees lookup
  const [assignees, setAssignees] = useState<{[id: number]: string}>({});

  useEffect(() => {
    fetchAssignees().then(list => {
      const lookup: {[id: number]: string} = {};
      list.forEach(a => { lookup[a.id] = a.name; });
      setAssignees(lookup);
    });
  }, []);
  // State for per-row stage loading
  const [stageLoading, setStageLoading] = useState<{[taskId: number]: boolean}>({});

  // Tag lookup for mapping tag_ids to names/colors
  const [tagLookup, setTagLookup] = useState<{[id: number]: {display_name: string; color: string}} | null>(null);

  useEffect(() => {
    fetchProjectTags().then(tags => {
      const lookup: {[id: number]: {display_name: string; color: string}} = {};
      tags.forEach((t: any) => { lookup[t.id] = t; });
      setTagLookup(lookup);
    });
  }, []);

  // Define columns for Table
  const columns = [
    { key: 'name', title: 'Title', sortable: true },
    {
      key: 'project_id',
      title: 'Project',
      render: (row: AllTask) => Array.isArray(row.project_id) ? row.project_id[1] : '',
      sortable: false,
    },
    {
      key: 'user_ids',
      title: 'Assignees',
      render: (row: AllTask) => {
        if (Array.isArray(row.user_ids) && row.user_ids.length > 0) {
          // user_ids is array of numbers, map to names
          return row.user_ids.map(id => assignees[id] || `ID ${id}`).join(', ');
        }
        return '';
      },
      sortable: false,
    },
    {
      key: 'company_id',
      title: 'Company',
      render: (row: AllTask) => Array.isArray(row.company_id) ? row.company_id[1] : '',
      sortable: false,
    },
    {
      key: 'effective_hours',
      title: 'Time Spent',
      render: (row: AllTask) => row.effective_hours ?? '',
      sortable: false,
    },
    {
      key: 'progress',
      title: 'Progress',
      render: (row: AllTask) => {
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
      sortable: false,
    },
    
    {
      key: 'tag_ids',
      title: 'Tags',
      render: (row: AllTask) => {
        if (!Array.isArray(row.tag_ids) || row.tag_ids.length === 0) return '';
        if (!tagLookup) return '';
        return (
          <div className="flex flex-wrap gap-1">
            {row.tag_ids.map((t: [number, string]) => {
              const tag = tagLookup[t[0]];
              return tag ? (
                <span key={t[0]} className="inline-block rounded px-2 py-0.5 text-xs font-semibold" style={{ backgroundColor: tag.color || '#fce4ec', color: '#4a148c' }}>
                  {tag.display_name}
                </span>
              ) : null;
            })}
          </div>
        );
      },
      sortable: false,
    },
    {
      key: 'stage_id',
      title: 'Stage',
      render: (row: AllTask) => {
        if (!Array.isArray(row.stage_id)) return '';
        const name = row.stage_id[1];
        return <span className="text-s ">{name}</span>;
      },
      sortable: false,
    },
    
  ];

  // State for TaskForm modal and selected task
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<AllTask | null>(null);


  const handleAddTask = () => {
    setSelectedTask(null);
    setTaskFormOpen(true);
  };


  const handleTaskFormClose = () => {
    setTaskFormOpen(false);
    setSelectedTask(null);
  };


  const handleTaskCreated = () => {
    setTaskFormOpen(false);
    setSelectedTask(null);
    if (onTaskCreated) onTaskCreated();
  };

  return (
    <div className={`all-task-table ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">All Task List</h3>
        <button
          className="px-4 py-2 bg-sky-800 text-white rounded-md"
          onClick={handleAddTask}
        >
          + Add Task
        </button>
      </div>
      <Table
        columns={columns}
        data={data}
        rowKey={(row: AllTask) => row.id}
        className="min-w-full divide-y divide-gray-200"
        onRowClick={(row: AllTask) => {
          setSelectedTask(row);
          setTaskFormOpen(true);
        }}
      />
      {loading && <div className="all-task-table">Loading...</div>}
      <TaskForm
        open={taskFormOpen}
        onClose={handleTaskFormClose}
        onCreated={handleTaskCreated}
        task={selectedTask}
      />
    </div>
  );
};

export default AllTaskTable;
