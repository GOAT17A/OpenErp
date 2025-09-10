import React, { useState, useEffect } from 'react';
import {
  createTask,
  updateTaskStage,
  fetchProjects,
  fetchPartners,
  fetchAssignees,
  fetchProjectTags,
} from '../../../services/taskApiService';
import MultiSelect from '../MultiSelect/MultiSelect';

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  onCreated?: () => void;
  task?: any;
  projectId?: string | number | null;
  viewOnlyProjectField?: boolean;
}

const initialForm = {
  name: '',
  project_id: '',
  milestone: '',
  user_ids: '' as any,
  tag_ids: [] as (string | number)[],
  date_deadline: '',
  allocated_time: '',
  description: '',
  stage_id: '1',
};

const TASK_STAGES = [
  { id: 1, name: 'New' },
  { id: 2, name: 'In Progress' },
  { id: 3, name: 'Done' },
  { id: 4, name: 'Cancelled' },
];

const TaskForm: React.FC<TaskFormProps> = ({
  open,
  onClose,
  onCreated,
  task,
  projectId,
  viewOnlyProjectField,
}) => {
  const [form, setForm] = useState(initialForm);
  const isViewOnly = !!task;
  const isStageEditable = !!task;
  const [loading, setLoading] = useState(false);
  const [stageLoading, setStageLoading] = useState(false);

  const [projects, setProjects] = useState<any[]>([]);
  const [assignees, setAssignees] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [tagsOptions, setTagsOptions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (task) {
        // Prefer allocated_hours (number of hours) if present, else fallback to allocated_time (string)
        let allocatedTime = '';
        if (typeof task.allocated_hours === 'number') {
          // Convert to HH:MM format for display
          const hours = Math.floor(task.allocated_hours);
          const minutes = Math.round((task.allocated_hours - hours) * 60);
          allocatedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        } else if (task.allocated_time) {
          allocatedTime = task.allocated_time;
        }
        setForm({
          name: task.name || '',
          project_id: Array.isArray(task.project_id) ? String(task.project_id[0]) : '',
          milestone: task.milestone || '',
          user_ids: Array.isArray(task.user_ids) ? task.user_ids[0] : '',
          tag_ids: Array.isArray(task.tag_ids)
            ? task.tag_ids.map((t: any) =>
                Array.isArray(t) ? String(t[0]) : String(t)
              )
            : [],
          date_deadline: task.date_deadline || '',
          allocated_time: allocatedTime,
          description: task.description || '',
          stage_id: Array.isArray(task.stage_id) ? String(task.stage_id[0]) : '',
        });
      } else {
        setForm({
          ...initialForm,
          project_id: projectId ? String(projectId) : '',
          stage_id: '1',
        });
      }

      Promise.all([fetchProjects(), fetchAssignees(), fetchPartners(), fetchProjectTags()])
        .then(([p, a, c, t]) => {
          setProjects(p);
          setAssignees(a);
          setPartners(c);
          setTagsOptions(t);
        })
        .catch(() => {
          setProjects([]);
          setAssignees([]);
          setPartners([]);
          setTagsOptions([]);
        });
    }
  }, [open, task, projectId]);

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let formattedDeadline = '';
      if (form.date_deadline) {
        const d = new Date(form.date_deadline);
        formattedDeadline = `${d.getFullYear()}-${String(
          d.getMonth() + 1
        ).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(
          d.getHours()
        ).padStart(2, '0')}:${String(d.getMinutes()).padStart(
          2,
          '0'
        )}:${String(d.getSeconds()).padStart(2, '0')}`;
      }

      await createTask({
        name: form.name,
        project_id: Number(form.project_id),
        user_ids: form.user_ids ? [form.user_ids] : [],
        tag_ids: Array.isArray(form.tag_ids) ? form.tag_ids.map(Number) : [],
        date_deadline: formattedDeadline || undefined,
        description: form.description,
        stage_id: form.stage_id ? Number(form.stage_id) : 1,
      });

      setForm(initialForm);
      onCreated?.();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <div className="absolute inset-0 bg-white bg-opacity-25 flex items-center justify-center z-60">
        <div className="p-3 sm:p-7 border-b border-gray-200 relative bg-white rounded-lg shadow-lg w-full max-w-3xl mx-4 sm:mx-0">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {task ? 'View Task' : 'Create New Task'}
          </h2>

          {/* Stage buttons */}
          <div className="flex gap-2 mb-6">
            {TASK_STAGES.map((stage) => (
              <button
                key={stage.id}
                type="button"
                className={`px-4 py-2 rounded-full border text-sm font-medium
                  ${
                    Number(form.stage_id) === stage.id
                      ? stage.id === 1
                        ? 'bg-gray-300 text-gray-900'
                        : stage.id === 2
                        ? 'bg-blue-400 text-white'
                        : stage.id === 3
                        ? 'bg-green-400 text-white'
                        : 'bg-red-400 text-white'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                  }`}
                onClick={async () => {
                  if (form.stage_id !== String(stage.id)) {
                    if (isStageEditable) {
                      setStageLoading(true);
                      try {
                        await updateTaskStage(task.id, stage.id);
                        setForm((prev) => ({ ...prev, stage_id: String(stage.id) }));
                      } catch {
                        alert('Failed to update stage');
                      } finally {
                        setStageLoading(false);
                      }
                    } else {
                      handleChange('stage_id', String(stage.id));
                    }
                  }
                }}
                disabled={task && !task.id}
              >
                {stageLoading && Number(form.stage_id) !== stage.id && (
                  <span className="w-4 h-4 inline-block align-middle animate-spin border-2 border-t-transparent border-gray-400 rounded-full mr-1"></span>
                )}
                {stage.name}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div className="overflow-y-auto max-h-[70vh] pr-2">
              {/* Task Title */}
              <div className="mb-6">
                <input
                  type="text"
                  placeholder="Task Title..."
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  required
                  className="w-full text-2xl font-semibold border-b-2 border-gray-200 bg-transparent px-2 py-3 focus:outline-none focus:border-blue-400 placeholder-gray-400"
                  style={{ backgroundColor: '#fafbfc' }}
                  disabled={isViewOnly}
                />
              </div>

              <div className="grid grid-cols-2 gap-6 mb-3">
                <div className="space-y-4">
                  {/* Project */}
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project
                  </label>
                  <select
                    value={form.project_id}
                    onChange={(e) => handleChange('project_id', e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    disabled={isViewOnly || viewOnlyProjectField}
                  >
                    <option value="">Select Project</option>
                    {projects.map((p: any) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  {/* Assignee */}
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assignee
                  </label>
                  <select
                    value={form.user_ids}
                    onChange={(e) => handleChange('user_ids', Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    disabled={isViewOnly}
                  >
                    <option value="">Select Assignee</option>
                    {assignees.map((a: any) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>

                  {/* Tags */}
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags
                  </label>
                  {isViewOnly ? (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {Array.isArray(form.tag_ids) && form.tag_ids.length > 0 ? (
                        tagsOptions
                          .filter((tag: any) =>
                            form.tag_ids.map(String).includes(String(tag.id))
                          )
                          .map((tag: any) => (
                            <span
                              key={tag.id}
                              className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                            >
                              {tag.display_name}
                            </span>
                          ))
                      ) : (
                        <span className="text-gray-400 text-xs">No tags selected</span>
                      )}
                    </div>
                  ) : (
                    <MultiSelect
                      options={tagsOptions.map((tag: any) => ({
                        value: tag.id,
                        label: tag.display_name,
                      }))}
                      value={Array.isArray(form.tag_ids) ? form.tag_ids : []}
                      onChange={(selected) => handleChange('tag_ids', selected)}
                      disabled={isViewOnly}
                      className="w-full"
                      placeholder="Select tags"
                    />
                  )}
                </div>

                <div className="space-y-4">
                  {/* Customer */}
                  {!isViewOnly && (
                    <>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer
                      </label>
                      <select
                        value={(form as any).customer || ''}
                        onChange={(e) => handleChange('customer', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="">Select Customer</option>
                        {partners.map((p: any) => (
                          <option key={p.id} value={p.id}>
                            {p.complete_name}
                          </option>
                        ))}
                      </select>
                    </>
                  )}

                  {/* Deadline */}
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deadline
                  </label>
                  {isViewOnly ? (
                    <input
                      type="text"
                      value={
                        form.date_deadline
                          ? form.date_deadline.replace('T', ' ').slice(0, 16)
                          : ''
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 text-gray-700"
                      disabled
                    />
                  ) : (
                    <input
                      type="datetime-local"
                      value={form.date_deadline}
                      onChange={(e) => handleChange('date_deadline', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  )}

                  {/* Allocated Time */}
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Allocated Time
                  </label>
                  {isViewOnly ? (
                    <input
                      type="text"
                      value={form.allocated_time || ''}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 text-gray-700"
                      disabled
                    />
                  ) : (
                    <input
                      type="text"
                      placeholder="02:30 (HH:MM)"
                      value={form.allocated_time}
                      onChange={(e) => {
                        let val = e.target.value.replace(/[^0-9:]/g, '').slice(0, 5);
                        if (val.length === 2 && !val.includes(':')) val = val + ':';
                        handleChange('allocated_time', val);
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  )}

                  {/* Percentage Progress */}
                  <div className="mt-1 text-sm text-gray-600">
                    {(() => {
                      // Parse allocated_time as hours (e.g., '2:30' => 2.5)
                      let allocated = 0;
                      if (form.allocated_time && typeof form.allocated_time === 'string') {
                        const parts = form.allocated_time.split(':');
                        if (parts.length === 2) {
                          allocated = parseInt(parts[0], 10) + (parseInt(parts[1], 10) || 0) / 60;
                        } else if (!isNaN(Number(form.allocated_time))) {
                          allocated = Number(form.allocated_time);
                        }
                      }
                      // Use effective_hours from task if present, fallback to 0
                      const eff = (task && typeof task.effective_hours === 'number') ? task.effective_hours : 0;
                      let percent = allocated > 0 ? ((eff / allocated) * 100) : 0;
                      percent = isFinite(percent) ? percent : 0;
                      return (
                        <span>
                          Progress: <span className={percent > 100 ? 'text-red-600' : 'text-green-700'}>{percent.toFixed(2)}%</span>
                        </span>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2 mt-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              {!isViewOnly && (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating...' : 'Create Task'}
                </button>
              )}
            </div>

            {error && <div className="text-red-600 mt-2">{error}</div>}
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskForm;
