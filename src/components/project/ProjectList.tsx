import React, { useEffect, useState } from 'react';
import ProjectStatusTable from '../common/ProjectStatusTable/ProjectStatusTable';
import ProjectStatusForm from '../common/ProjectStatusForm/ProjectStatusForm';
import { fetchProjectStatus, Project } from '../../services/projectApiService';


const ProjectList: React.FC = () => {
  const [projectData, setProjectData] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  useEffect(() => {
    fetchProjectList();
  }, []);

  const fetchProjectList = async () => {
    setLoading(true);
    try {
      const data = await fetchProjectStatus();
      setProjectData(data);
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOnCreate = () => {
    fetchProjectList();
  };

  const handleOnUpdate = () => {
    fetchProjectList();
  };

  if (loading) {
    return (
      <div className="project-loading">
        <div className="spinner" />
        <span>Loading Projects...</span>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Projects</h2>
        <button
          onClick={() => setIsFormOpen(true)}
          className="px-4 py-2 bg-sky-800 text-white rounded-md"
        >
          New
        </button>
      </div>

      <ProjectStatusTable
        data={projectData}
        loading={loading}
        onProjectCreated={handleOnCreate}
        onProjectUpdated={handleOnUpdate}
        className="project-status-table"
      />

      {isFormOpen && (
        <ProjectStatusForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onProjectCreated={handleOnCreate}
        />
      )}
    </>
  );
};

export default ProjectList;
