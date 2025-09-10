import React, { useState } from 'react';
import ViewTaskTable from '../ViewTaskTable';
import TaskForm from '../TaskForm/TaskForm';
import ProjectStatusForm from '../ProjectStatusForm/ProjectStatusForm';
import Table from '../Table/Table';
import { Project } from '../../../services/projectApiService';

interface ProjectStatusTableProps {
	data: Project[];
	loading?: boolean;
	className?: string;
	onProjectCreated?: () => void;
	onProjectUpdated?: (id: number) => void;
	hideHeader?: boolean;
}

const getStageName = (stage: [number, string] | false) =>
	Array.isArray(stage) ? stage[1] : '';

const ProjectStatusTable: React.FC<ProjectStatusTableProps> = ({
	data,
	loading = false,
	className = '',
	onProjectCreated,
	onProjectUpdated,
	hideHeader = false,
}) => {
	const [editProject, setEditProject] = useState<Project | null>(null);
	const [viewTasksProjectId, setViewTasksProjectId] = useState<number | string | null>(null);
	const [showTaskForm, setShowTaskForm] = useState(false);
	const [taskFormProjectId, setTaskFormProjectId] = useState<number | string | null>(null);
	const [expandedStages, setExpandedStages] = useState<{ [stage: string]: boolean }>({});

	const toggleStage = (stage: string) => {
		setExpandedStages(prev => ({ ...prev, [stage]: !prev[stage] }));
	};

	const columns = [
		{ key: 'name', title: 'Project Name', sortable: true },
		{
			key: 'partner_id',
			title: 'Customer',
			render: (row: Project) =>
				Array.isArray(row.partner_id) ? row.partner_id[1] : '',
			sortable: false,
		},
		{
			key: 'company_id',
			title: 'Company',
			render: (row: Project) =>
				Array.isArray(row.company_id) ? row.company_id[1] : '',
			sortable: false,
		},
		{
			key: 'user_id',
			title: 'Project Manager',
			render: (row: Project) =>
				Array.isArray(row.user_id) ? row.user_id[1] : '',
			sortable: false,
		},
		{
			key: 'stage_id',
			title: 'Stage',
			render: (row: Project) => getStageName(row.stage_id),
			sortable: true,
		},
		{
			key: 'actions',
			title: 'Actions',
			sortable: false,
			render: (row: Project) => (
				<button
					type="button"
					className="text-blue-600 hover:text-blue-800 text-sm font-medium underline"
					onClick={e => {
						e.stopPropagation();
						setViewTasksProjectId(row.id);
					}}
				>
					View Tasks
				</button>
			),
		},
	];

	// Group projects by stage name
	const grouped: { [stage: string]: Project[] } = {};
	data.forEach(project => {
		const stageName = Array.isArray(project.stage_id)
			? project.stage_id[1]
			: project.stage_id || '';
		if (!grouped[stageName]) grouped[stageName] = [];
		grouped[stageName].push(project);
	});
	const stageOrder = ['To Do', 'In Progress', 'Done', 'Cancelled', ...Object.keys(grouped).filter(s => !['To Do', 'In Progress', 'Done', 'Cancelled'].includes(s))];

	return (
		<div className={`project-status-table ${className}`}>
			{/* Grouped by stage with expand/collapse */}
			{stageOrder.map(stage => (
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
								rowKey={(row: Project) => row.id}
								className="min-w-full divide-y divide-gray-100"
								onRowClick={row => setEditProject(row)}
							/>
						)}
					</div>
				) : null
			))}

			{loading && <div className="project-status-table">Loading...</div>}

					{editProject && (
						<ProjectStatusForm
							isOpen={true}
							onClose={() => setEditProject(null)}
							project={editProject}
							viewOnly={false}
							onProjectCreated={onProjectCreated}
							onProjectUpdated={onProjectUpdated}
						/>
					)}

			{viewTasksProjectId && (
				<ViewTaskTable
					projectId={viewTasksProjectId}
					onClose={(openTaskForm = false) => {
						setViewTasksProjectId(null);
						if (openTaskForm) {
							setShowTaskForm(true);
							setTaskFormProjectId(viewTasksProjectId);
						} else {
							setShowTaskForm(false);
							setTaskFormProjectId(null);
						}
					}}
				/>
			)}

			{showTaskForm && (
				<TaskForm
					open={showTaskForm}
					onClose={() => {
						setShowTaskForm(false);
						setTaskFormProjectId(null);
					}}
					onCreated={() => {
						setShowTaskForm(false);
						setTaskFormProjectId(null);
						// Optionally refresh project/task list here
					}}
					task={null}
					// Optionally pass projectId as prop if TaskForm supports it
				/>
			)}
		</div>
	);
};

export default ProjectStatusTable;
