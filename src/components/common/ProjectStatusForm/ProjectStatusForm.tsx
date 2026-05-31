import React, { useState, useEffect } from 'react';
import { DateRange, RangeKeyDict } from 'react-date-range';
import { addDays, format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import {
  createProject,
  updateProject,
  fetchPartners,
  fetchCompanies,
  fetchProjectManagers,
  fetchProjectTags,
  updateProjectStage,
  createAnalyticAccount,
} from '../../../services/projectApiService';

interface ProjectStatusFormProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated?: () => void;
  onProjectUpdated?: (id: number) => void;
  project?: any;
  viewOnly?: boolean;
}

const initialForm = {
  name: '',
  customer: '',
  tag_ids: [] as number[],
  company: '',
  manager: '',
  date_start: '',
  date: '',
  allocated_hours: '',
  description: '',
  privacy_visibility: '',
  allow_task_dependencies: false,
  allow_timesheets: false,
};

const tabs = [
  { id: 'description', label: 'Description' },
  { id: 'settings', label: 'Settings' },
];

const PROJECT_STAGES = [
  { id: 1, name: 'To Do', color: 'bg-gray-300' },
  { id: 2, name: 'In Progress', color: 'bg-blue-400' },
  { id: 3, name: 'Done', color: 'bg-green-400' },
  { id: 4, name: 'Cancelled', color: 'bg-red-400' },
];

const ProjectStatusForm: React.FC<ProjectStatusFormProps> = ({
  isOpen,
  onClose,
  onProjectCreated,
  onProjectUpdated,
  project,
  viewOnly = false,
}) => {
  const [tagOptions, setTagOptions] = useState<
    { id: number; display_name: string; color: string }[]
  >([]);
  const [form, setForm] = useState(initialForm);
  const [stageId, setStageId] = useState<number | null>(null);
  const [stageLoading, setStageLoading] = useState(false);

  // Load project data into form if provided
  useEffect(() => {
    if (project) {
      // Remove HTML tags from description using regex
      const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '');
      setForm({
        name: project.name || '',
        customer: Array.isArray(project.partner_id) ? project.partner_id[0] : '',
        tag_ids: Array.isArray(project.tag_ids) ? project.tag_ids.map((t: [number, string]) => t[0]) : [],
        company: Array.isArray(project.company_id) ? project.company_id[0] : '',
        manager: Array.isArray(project.user_id) ? project.user_id[0] : '',
        date_start: project.date_start || '',
        date: project.date || '',
        allocated_hours: project.allocated_hours ? String(project.allocated_hours) : '',
        description: project.description ? stripHtml(project.description) : '',
        privacy_visibility: project.privacy_visibility || '',
        allow_task_dependencies: !!project.allow_task_dependencies,
        allow_timesheets: !!project.allow_timesheets,
      });
      // Set current stage
      if (Array.isArray(project.stage_id)) {
        setStageId(project.stage_id[0]);
      } else {
        setStageId(null);
      }
    } else {
      setForm(initialForm);
      setStageId(null);
    }
  }, [project]);

  // Handle stage change and update backend
  const handleStageChange = async (newStageId: number) => {
    if (!project || !project.id || stageLoading ) return;
    setStageLoading(true);
    try {
      await updateProjectStage(project.id, newStageId);
      setStageId(newStageId);
    } catch (err) {
      alert('Failed to update stage');
    } finally {
      setStageLoading(false);
    }
  };
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [customerOptions, setCustomerOptions] = useState<
    { id: number; complete_name: string }[]
  >([]);
  const [companyOptions, setCompanyOptions] = useState<
    { id: number; name: string }[]
  >([]);
  const [managerOptions, setManagerOptions] = useState<
    { id: number; name: string }[]
  >([]);

  // fetch partners and tags when component mounts
  useEffect(() => {
    fetchProjectTags()
      .then(setTagOptions)
      .catch(() => setTagOptions([]));

    async function getDropdowns() {
      try {
        const [partners, companies, managers] = await Promise.all([
          fetchPartners(),
          fetchCompanies(),
          fetchProjectManagers(),
        ]);
        setCustomerOptions(partners);
        setCompanyOptions(companies);
        setManagerOptions(managers);
      } catch {
        setCustomerOptions([]);
        setCompanyOptions([]);
        setManagerOptions([]);
      }
    }
    getDropdowns();
  }, []);

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Date range picker state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(),
    endDate: addDays(new Date(), 1),
    key: 'selection',
  });

  // Store planned start and end date in form state
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      date_start: format(dateRange.startDate, 'yyyy-MM-dd'),
      date: format(dateRange.endDate, 'yyyy-MM-dd'),
    }));
  }, [dateRange]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Convert HH:MM -> float
      let allocatedHoursFloat: number | false = false;
      if (form.allocated_hours) {
        allocatedHoursFloat = parseFloat(form.allocated_hours);
      }

      // Pass description as HTML (simulate Odoo rich text)
      let descriptionHtml = form.description;
      // If not already HTML, wrap in <p>
      if (descriptionHtml && !/^<.+>/.test(descriptionHtml.trim())) {
        descriptionHtml = `<p data-oe-version=\"1.2\">${descriptionHtml}</p>`;
      }

      // Only send fields that are allowed by Odoo's write method
      const payload: Record<string, any> = {};
      if (form.name) payload.name = form.name;
      if (form.customer) payload.partner_id = Number(form.customer);
      if (form.company) payload.company_id = Number(form.company);
      if (form.manager) payload.user_id = Number(form.manager);
      if (form.date_start) payload.date_start = form.date_start;
      if (allocatedHoursFloat !== false) payload.allocated_hours = allocatedHoursFloat;
      if (Array.isArray(form.tag_ids) && form.tag_ids.length > 0) payload.tag_ids = [[6, 0, form.tag_ids]];
      if (form.privacy_visibility) payload.privacy_visibility = form.privacy_visibility;
      payload.allow_task_dependencies = form.allow_task_dependencies;
      payload.allow_timesheets = form.allow_timesheets;
      if (descriptionHtml) payload.description = descriptionHtml;

      if (project && project.id) {
        await updateProject(project.id, payload);
        if (typeof onProjectUpdated === 'function') onProjectUpdated(project.id);
      } else {
        // --- Create analytic account with default plan_id and assign to project ---
  const DEFAULT_PLAN_ID = 1; // <-- Set your default plan_id here
  const analyticAccountId = await createAnalyticAccount(form.name || 'Project Analytic Account', DEFAULT_PLAN_ID);
  payload.account_id = analyticAccountId;
  await createProject(payload);
  onProjectCreated?.();
      }
      onClose();
    } catch (err: any) {
      // Show more error info if available
      if (err && err.message) {
        alert((project ? "Failed to update project: " : "Failed to create project: ") + err.message);
      } else {
        alert(project ? "Failed to update project" : "Failed to create project");
      }
    } finally {
      setLoading(false);
    }
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <div className="absolute inset-0 bg-white bg-opacity-25 flex items-center justify-center z-60">
        <div className="p-3 sm:p-7 border-b border-gray-200 relative bg-white rounded-lg shadow-lg w-full max-w-3xl mx-4 sm:mx-0">
          <h2 className="text-xl font-semibold text-gray-800">
            {viewOnly ? 'View Project' : (project ? 'Update Project' : 'Create New Project')}
          </h2>



          {/* Project Stages Bar */}
          <div className="flex items-center gap-2 my-4">
            {PROJECT_STAGES.map(stage => (
              <button
                key={stage.id}
                type="button"
                disabled={!project || stageLoading}
                onClick={() => handleStageChange(stage.id)}
                className={`px-4 py-2 rounded-full font-semibold text-sm focus:outline-none transition-colors duration-200 border 
                  ${stageId === stage.id ? `${stage.color} border-blue-600 text-white` : 'bg-gray-100 border-gray-300 text-gray-600'}
                  ${!project && !stageLoading ? 'hover:border-blue-400 hover:bg-blue-50 cursor-pointer' : 'cursor-default'}
                  ${stageLoading ? 'opacity-50' : ''}`}
              >
                {stage.name}
                {stageLoading && stageId === stage.id && (
                  <span className="ml-2 animate-spin">⏳</span>
                )}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="overflow-y-auto max-h-[70vh] pr-2">
              {/* Top fields above tabs */}
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="e.g. Office Party"
                    value={form.name}
                    onChange={e => handleChange('name', e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={viewOnly}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Customer
                      </label>
                      <select
                        value={form.customer}
                        onChange={(e) =>
                          handleChange('customer', e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        disabled={viewOnly}
                      >
                        <option value="">Select Customer</option>
                        {customerOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.complete_name}
                          </option>
                        ))}
                      </select>
                    </div>

                   {/* <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tags
                      </label>
                      <select
                        value={form.tag_ids[0] || ''}
                        onChange={(e) => {
                          const selected = Number(e.target.value);
                          handleChange('tag_ids', selected ? [selected] : []);
                        }}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      >
                        <option value="">Select Tag</option>
                        {tagOptions.map((tag) => (
                          <option key={tag.id} value={tag.id}>
                            {tag.display_name}
                          </option>
                        ))}
                      </select>
                    </div>*/}
                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company
                    </label>
                    <select
                      value={form.company}
                      onChange={(e) => handleChange('company', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      disabled={viewOnly}
                    >
                      <option value="">Select Company</option>
                      {companyOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Allocated Time (hours)
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 100 or 2.5"
                      value={form.allocated_hours}
                      onChange={e => {
                        // Allow only numbers and decimal point
                        let val = e.target.value.replace(/[^0-9.]/g, '');
                        handleChange('allocated_hours', val);
                      }}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      min="0"
                      step="any"
                      disabled={viewOnly}
                    />
                  </div>
                  </div>
                  

                  
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Manager
                    </label>
                    <select
                      value={form.manager}
                      onChange={(e) => handleChange('manager', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      disabled={viewOnly}
                    >
                      <option value="">Select Manager</option>
                      {managerOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Planned Date <span className="text-xs text-gray-400">?</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="border px-3 py-2 rounded-md text-blue-600 border-blue-300 bg-white hover:bg-blue-50"
                        onClick={() => !viewOnly && setShowDatePicker(true)}
                        disabled={viewOnly}
                      >
                        {form.date_start && form.date
                          ? `${format(
                              new Date(form.date_start),
                              'MM/dd/yyyy'
                            )} → ${format(new Date(form.date), 'MM/dd/yyyy')}`
                          : 'Select Date Range'}
                      </button>
                    </div>
                    {showDatePicker && (
                      <div className="absolute z-50 bg-white shadow-lg p-4 rounded-md mt-2">
                        <DateRange
                          editableDateInputs={true}
                          onChange={(ranges: RangeKeyDict) => {
                            const selection = ranges.selection;
                            setDateRange({
                              startDate: selection.startDate ?? new Date(),
                              endDate: selection.endDate ?? addDays(new Date(), 1),
                              key: selection.key ?? 'selection',
                            });
                          }}
                          moveRangeOnFirstSelection={false}
                          ranges={[dateRange]}
                          months={2}
                          direction="horizontal"
                        />
                        <div className="flex justify-end gap-2 mt-2">
                          <button
                            type="button"
                            className="px-3 py-1 border rounded text-gray-600 border-gray-300 bg-white hover:bg-gray-100"
                            onClick={() => setShowDatePicker(false)}
                          >
                            Close
                          </button>
                          <button
                            type="button"
                            className="px-4 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                            onClick={() => setShowDatePicker(false)}
                          >
                            ✓ Apply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-3 sticky top-0 bg-white z-10">
                <nav className="flex space-x-4">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 px-4 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div>
                {activeTab === 'description' && (
                  <div className="py-3 text-gray-500">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) =>
                        handleChange('description', e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-md px-3 py-2 min-h-[100px] focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Type project description here..."
                      disabled={viewOnly}
                    />
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div>
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <label className="block font-medium mb-1">
                          Visibility
                        </label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="privacy_visibility"
                              value="followers"
                              checked={form.privacy_visibility === 'followers'}
                              onChange={(e) =>
                                handleChange('privacy_visibility', e.target.value)
                              }
                            />
                            Invited internal users (private)
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="privacy_visibility"
                              value="employees"
                              checked={form.privacy_visibility === 'employees'}
                              onChange={(e) =>
                                handleChange('privacy_visibility', e.target.value)
                              }
                            />
                            All internal users
                          </label>
                          <label className="flex items-center gap-2">
                            <input
                              type="radio"
                              name="privacy_visibility"
                              value="portal"
                              checked={form.privacy_visibility === 'portal'}
                              onChange={(e) =>
                                handleChange('privacy_visibility', e.target.value)
                              }
                            />
                            Invited portal users and all internal users (public)
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="col-span-2 mt-4 grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2">
                          TASKS MANAGEMENT
                        </h4>
                        <label className="flex items-center gap-2 mb-2">
                          <input
                            type="checkbox"
                            checked={form.allow_task_dependencies}
                            onChange={(e) =>
                              handleChange(
                                'allow_task_dependencies',
                                e.target.checked
                              )
                            }
                          />
                          Task Dependencies
                        </label>
                        <span className="text-xs text-gray-500 ml-6">
                          Determine the order in which to perform tasks
                        </span>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">TIME MANAGEMENT</h4>
                        <label className="flex items-center gap-2 mb-2">
                          <input
                            type="checkbox"
                            checked={form.allow_timesheets}
                            onChange={(e) =>
                              handleChange('allow_timesheets', e.target.checked)
                            }
                          />
                          Timesheets
                        </label>
                        <span className="text-xs text-gray-500 ml-6">
                          Log time on tasks
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 mt-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              {!viewOnly && (
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (project ? 'Updating...' : 'Creating...') : (project ? 'Update Project' : 'Create Project')}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProjectStatusForm;
