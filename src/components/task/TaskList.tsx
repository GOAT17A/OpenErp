import React, { useEffect, useState } from 'react';
import { fetchTasks, Task } from '../../services/taskApiService';
import TaskTable from '../common/TaskTable/TaskTable';

const TaskList: React.FC = () => {
  const [taskData, setTaskData] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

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
      const taskListResponse = await fetchTasks();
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
        <span>Loading Tasks...</span>
      </div>
    );
  }

  return (
    <TaskTable
      data={taskData}
      onTaskCreated={handleOnCreate}
      onTaskUpdated={handleOnUpdate}
      className="task-table"
    />
  );
};

export default TaskList;