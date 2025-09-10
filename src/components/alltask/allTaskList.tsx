import React, { useEffect, useState } from 'react';
import { fetchAllTasks, AllTask } from '../../services/allTaskApiService';
import AllTaskTable from '../common/AllTaskTable/AllTaskTable';
import TaskForm from '../common/TaskForm/TaskForm';

const AllTaskList: React.FC = () => {
  const [taskData, setTaskData] = useState<AllTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedTask, setSelectedTask] = useState<AllTask | null>(null);

  const handleOnCreate = () => {
    fetchTaskList();
  };

  const handleOnUpdate = () => {
    fetchTaskList();
  };

  useEffect(() => {
    fetchTaskList();
  }, []);

  const fetchTaskList = async () => {
    setLoading(true);
    try {
      const taskListResponse = await fetchAllTasks();
      setTaskData(taskListResponse);
    } catch (error) {
      // handle error as needed
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="task-loading">
        <div className="spinner" />
        <span>Loading All Tasks...</span>
      </div>
    );
  }

  return (
    <>
      <AllTaskTable
        data={taskData}
        onTaskCreated={handleOnCreate}
        onTaskUpdated={handleOnUpdate}
        className="all-task-table"
        onRowClick={(row: AllTask) => {
          setSelectedTask(row);
          setShowTaskForm(true);
        }}
      />
      {/* Reuse TaskForm for view-only modal, or create a separate view component if needed */}
      {showTaskForm && (
        <TaskForm
          open={showTaskForm}
          onClose={() => {
            setShowTaskForm(false);
            setSelectedTask(null);
          }}
          task={selectedTask}
        />
      )}
    </>
  );
};

export default AllTaskList;
