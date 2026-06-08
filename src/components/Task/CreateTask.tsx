import { useNavigate } from 'react-router-dom';
import useTaskStore from '../../store/useTaskStore';
import TaskForm from './TaskForm';
import type { Task } from '../../types/task';

export default function CreateTask() {
  const navigate = useNavigate();
  const addTask = useTaskStore((state) => state.addTask);

  const handleSave = (values: Omit<Task, 'id' | 'createdAt'>) => {
    addTask(values);
    navigate('/');
  };

  return (
    <TaskForm
      onSave={handleSave}
      onCancel={() => navigate('/')}
      saveLabel="Create"
    />
  );
}
