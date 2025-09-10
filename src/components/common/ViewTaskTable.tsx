import React, { useEffect, useState } from 'react';
import Table from './Table/Table';
import { fetchTasks, fetchAssignees, fetchProjects } from '../../services/taskApiService';
import TaskForm from './TaskForm/TaskForm';

interface ViewTaskTableProps {
  projectId: number | string;
  onClose: (openTaskForm?: boolean) => void;
}

const ViewTaskTable: React.FC<ViewTaskTableProps> = ({ projectId, onClose }) => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [assignees, setAssignees] = useState<{ [id: number]: string }>({});
  const [projectName, setProjectName] = useState<string>('');
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [newTaskProjectId, setNewTaskProjectId] = useState<string | number | null>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetchTasks(),
      fetchAssignees(),
      fetchProjects()
    ]).then(([allTasks, assigneeList, projects]) => {
      setTasks(Array.isArray(allTasks) ? allTasks.filter((t: any) => {
        if (Array.isArray(t.project_id)) return String(t.project_id[0]) === String(projectId);
        return false;
      }) : []);
      const lookup: { [id: number]: string } = {};
      assigneeList.forEach((a: any) => { lookup[a.id] = a.name; });
      setAssignees(lookup);
      const proj = Array.isArray(projects) ? projects.find((p: any) => String(p.id) === String(projectId)) : null;
      setProjectName(proj ? proj.name : '');
    }).finally(() => setLoading(false));
  }, [projectId]);

  // Define columns similar to AllTaskTable
  const columns = [
    { key: 'name', title: 'Title', sortable: true },
    {
      key: 'user_ids',
      title: 'Assignees',
      render: (row: any) => {
        if (Array.isArray(row.user_ids) && row.user_ids.length > 0) {
          return row.user_ids.map((id: number) => assignees[id] || `ID ${id}`).join(', ');
        }
        return '';
      },
      sortable: false,
    },
    {
      key: 'effective_hours',
      title: 'Time Spent',
      render: (row: any) => row.effective_hours ?? '',
      sortable: false,
    },
    {
      key: 'progress',
      title: 'Progress',
      render: (row: any) => {
        const percent = typeof row.progress === 'number' ? row.progress : 0;
        const barColor = percent > 100 ? 'bg-red-500' : percent > 0 ? 'bg-green-500' : 'bg-gray-300';
        return (
          <div className="flex items-center gap-2 min-w-[100px]">
            <div className="w-full h-4 bg-gray-200 rounded overflow-hidden" style={{ maxWidth: 80 }}>
              <div
                className={`h-4 ${barColor}`}
                style={{ width: `${Math.min(percent, 100)}%`, transition: 'width 0.3s' }}
              />
            </div>
            <span className={`text-sm font-medium ${percent > 100 ? 'text-red-600' : percent > 0 ? 'text-green-700' : 'text-gray-500'}`}>{percent}%</span>
          </div>
        );
      },
      sortable: false,
    },
    {
      key: 'tag_ids',
      title: 'Tags',
      render: (row: any) => Array.isArray(row.tag_ids)
        ? row.tag_ids.map((t: [number, string]) => t[1]).join(', ')
        : '',
      sortable: false,
    },
    {
      key: 'stage_id',
      title: 'Stage',
      render: (row: any) => {
        if (!Array.isArray(row.stage_id)) return '';
        const name = row.stage_id[1];
        return <span className="text-s ">{name}</span>;
      },
      sortable: false,
    },
  ];

  const [expandedStages, setExpandedStages] = useState<{ [stage: string]: boolean }>({});

  const toggleStage = (stage: string) => {
    setExpandedStages(prev => ({ ...prev, [stage]: !prev[stage] }));
  };

  return (
    <>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-30">
        <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-4xl relative">
          <button
            className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
            onClick={() => onClose(false)}
          >
            ✕
          </button>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Tasks for {projectName ? projectName : `Project #${projectId}`}</h2>
            <button
              className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
              onClick={() => {
                setTaskFormOpen(true);
                setNewTaskProjectId(projectId);
              }}
            >
              New
            </button>
          </div>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div style={{ maxHeight: '60vh', overflowY: 'auto', minWidth: 700 }}>
              {/* Group tasks by stage with expand/collapse */}
              {(() => {
                const stageOrder = ['New', 'In Progress', 'Done', 'Cancelled'];
                const grouped: { [stage: string]: any[] } = {};
                tasks.forEach(task => {
                  const stageName = Array.isArray(task.stage_id) ? task.stage_id[1] : (task.stage_id || '');
                  if (!grouped[stageName]) grouped[stageName] = [];
                  grouped[stageName].push(task);
                });
                return stageOrder.map(stage =>
                  grouped[stage] && grouped[stage].length > 0 ? (
                    <div key={stage} className="mb-6">
                      <div
                        className="bg-gray-50 px-2 py-1 font-semibold text-gray-700 border-b flex items-center cursor-pointer select-none"
                        onClick={() => toggleStage(stage)}
                      >
                        <span className="mr-2">{expandedStages[stage] ? '▼' : '▶'}</span>
                        <span>{stage}</span>
                        <span className="ml-2 text-xs text-gray-500">({grouped[stage].length})</span>
                      </div>
                      {expandedStages[stage] && (
                        <Table
                          columns={columns}
                          data={grouped[stage]}
                          rowKey={(row: any) => row.id}
                          className="min-w-full divide-y divide-gray-100"
                        />
                      )}
                    </div>
                  ) : null
                );
              })()}
            </div>
          )}
        </div>
      </div>
      {taskFormOpen && (
        <TaskForm
          open={taskFormOpen}
          onClose={() => {
            setTaskFormOpen(false);
            setNewTaskProjectId(null);
          }}
          onCreated={() => {
            setTaskFormOpen(false);
            setNewTaskProjectId(null);
            // Refresh tasks after creation
            setLoading(true);
            Promise.all([
              fetchTasks(),
              fetchAssignees(),
              fetchProjects()
            ]).then(([allTasks, assigneeList, projects]) => {
              setTasks(Array.isArray(allTasks) ? allTasks.filter((t: any) => {
                if (Array.isArray(t.project_id)) return String(t.project_id[0]) === String(projectId);
                return false;
              }) : []);
              const lookup: { [id: number]: string } = {};
              assigneeList.forEach((a: any) => { lookup[a.id] = a.name; });
              setAssignees(lookup);
              const proj = Array.isArray(projects) ? projects.find((p: any) => String(p.id) === String(projectId)) : null;
              setProjectName(proj ? proj.name : '');
            }).finally(() => setLoading(false));
          }}
          task={undefined}
          projectId={newTaskProjectId}
          viewOnlyProjectField={true}
        />
      )}
    </>
  );
};

export default ViewTaskTable;
