import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { taskFormSchema } from '../lib/validation';
import { TASK_STATUSES, type Task, type TaskInput, type TaskStatus } from '../types';

interface TaskFormProps {
  initialTask?: Task;
  onSubmit: (values: TaskInput) => Promise<void>;
  submitLabel: string;
}

interface FormErrors {
  title?: string;
  description?: string;
  status?: string;
  form?: string;
}

const statusLabels: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
};

export function TaskForm({ initialTask, onSubmit, submitLabel }: TaskFormProps) {
  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(initialTask?.status ?? 'pending');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const result = taskFormSchema.safeParse({ title, description, status });

    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({
        title: fieldErrors.title?.[0],
        description: fieldErrors.description?.[0],
        status: fieldErrors.status?.[0],
      });
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      await onSubmit(result.data);
    } catch (error: unknown) {
      setErrors({
        form: error instanceof Error ? error.message : 'Unable to save the task',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">
        {initialTask === undefined ? 'Create a task' : 'Edit task'}
      </h1>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        {errors.form !== undefined ? (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-800">
            {errors.form}
          </p>
        ) : null}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-800">
            Title
          </label>
          <input
            id="title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={errors.title !== undefined}
            aria-describedby={errors.title !== undefined ? 'title-error' : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          />
          {errors.title !== undefined ? (
            <p id="title-error" className="mt-1 text-sm text-red-700">
              {errors.title}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-800">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            aria-invalid={errors.description !== undefined}
            aria-describedby={errors.description !== undefined ? 'description-error' : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          />
          {errors.description !== undefined ? (
            <p id="description-error" className="mt-1 text-sm text-red-700">
              {errors.description}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-slate-800">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as TaskStatus)}
            aria-invalid={errors.status !== undefined}
            aria-describedby={errors.status !== undefined ? 'status-error' : undefined}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          >
            {TASK_STATUSES.map((taskStatus) => (
              <option key={taskStatus} value={taskStatus}>
                {statusLabels[taskStatus]}
              </option>
            ))}
          </select>
          {errors.status !== undefined ? (
            <p id="status-error" className="mt-1 text-sm text-red-700">
              {errors.status}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Saving…' : submitLabel}
          </button>
          <Link
            to="/tasks"
            className="rounded-md border border-slate-300 px-4 py-2 font-medium text-slate-800 hover:bg-slate-100"
          >
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}
