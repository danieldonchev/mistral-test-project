import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { TaskForm } from '../components/TaskForm';
import { apiFetch } from '../lib/api';
import type { Task, TaskInput } from '../types';

export function TaskFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = id !== undefined;
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit || id === undefined) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const loadTask = async (): Promise<void> => {
      try {
        const response = await apiFetch<{ task: Task }>(`/tasks/${id}`);
        if (!cancelled) {
          setTask(response.task);
        }
      } catch (loadError: unknown) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load the task');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadTask();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  const handleSubmit = async (values: TaskInput): Promise<void> => {
    if (id !== undefined) {
      await apiFetch<{ task: Task }>(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify(values),
      });
    } else {
      await apiFetch<{ task: Task }>('/tasks', {
        method: 'POST',
        body: JSON.stringify(values),
      });
    }
    navigate('/tasks');
  };

  if (loading) {
    return <p role="status">Loading task…</p>;
  }

  if (error !== null) {
    return (
      <div>
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-800">
          {error}
        </p>
        <Link to="/tasks" className="mt-4 inline-block font-medium text-blue-700 underline">
          Back to tasks
        </Link>
      </div>
    );
  }

  return (
    <TaskForm
      initialTask={task ?? undefined}
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Save changes' : 'Create task'}
    />
  );
}
