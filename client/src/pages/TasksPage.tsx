import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TaskList } from '../components/TaskList';
import { apiFetch } from '../lib/api';
import { statusFilterSchema, type StatusFilter } from '../lib/validation';
import type { Task, TaskListResponse, TaskStatus } from '../types';

const emptyResult: TaskListResponse = {
  data: [],
  pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
};

export function TasksPage() {
  const [result, setResult] = useState<TaskListResponse>(emptyResult);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadTasks = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    const query = new URLSearchParams({ page: String(page), limit: '20' });
    if (statusFilter !== 'all') {
      query.set('status', statusFilter);
    }

    try {
      const response = await apiFetch<TaskListResponse>(`/tasks?${query.toString()}`);
      setResult(response);
    } catch (loadError: unknown) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const toggleStatus = async (task: Task): Promise<void> => {
    const nextStatus: TaskStatus = task.status === 'completed' ? 'pending' : 'completed';
    const previousResult = result;
    setBusyId(task.id);
    setError(null);
    setResult({
      ...result,
      data: result.data.map((item) =>
        item.id === task.id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item,
      ),
    });

    try {
      await apiFetch<{ task: Task }>(`/tasks/${task.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          status: nextStatus,
        }),
      });
      await loadTasks();
    } catch (updateError: unknown) {
      setResult(previousResult);
      setError(updateError instanceof Error ? updateError.message : 'Unable to update the task');
    } finally {
      setBusyId(null);
    }
  };

  const deleteTask = async (task: Task): Promise<void> => {
    if (!window.confirm(`Delete “${task.title}”?`)) {
      return;
    }

    const previousResult = result;
    setBusyId(task.id);
    setError(null);
    setResult({
      ...result,
      data: result.data.filter((item) => item.id !== task.id),
    });

    try {
      await apiFetch<void>(`/tasks/${task.id}`, { method: 'DELETE' });
      if (result.data.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await loadTasks();
      }
    } catch (deleteError: unknown) {
      setResult(previousResult);
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete the task');
    } finally {
      setBusyId(null);
    }
  };

  const handleFilterChange = (value: string): void => {
    const parsed = statusFilterSchema.safeParse(value);
    if (parsed.success) {
      setStatusFilter(parsed.data);
      setPage(1);
    }
  };

  const totalPages = Math.max(1, result.pagination.totalPages);

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Your tasks</h1>
          <p className="mt-1 text-slate-600">Only tasks belonging to your account are shown.</p>
        </div>
        <Link
          to="/tasks/new"
          className="rounded-md bg-blue-700 px-4 py-2 text-center font-medium text-white hover:bg-blue-800"
        >
          Create task
        </Link>
      </div>
      <div className="mt-6">
        <label htmlFor="status-filter" className="block text-sm font-medium text-slate-800">
          Filter by status
        </label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(event) => handleFilterChange(event.target.value)}
          className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 sm:max-w-xs"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In progress</option>
          <option value="completed">Completed</option>
        </select>
      </div>
      {error !== null ? (
        <p role="alert" className="mt-4 rounded-md bg-red-50 p-3 text-red-800">
          {error}
        </p>
      ) : null}
      {loading ? <p role="status" className="mt-4 text-slate-600">Loading tasks…</p> : null}
      <div className="mt-6" aria-busy={loading}>
        {result.data.length > 0 ? (
          <TaskList
            tasks={result.data}
            busyId={busyId}
            onToggleStatus={(task) => void toggleStatus(task)}
            onDelete={(task) => void deleteTask(task)}
          />
        ) : !loading ? (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-slate-600">
            No tasks found.
          </p>
        ) : null}
      </div>
      <nav aria-label="Task pages" className="mt-6 flex items-center gap-3">
        <button
          type="button"
          disabled={loading || page <= 1}
          onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
          className="rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Previous
        </button>
        <span className="text-sm text-slate-600">
          Page {result.pagination.page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={loading || page >= totalPages}
          onClick={() => setPage((currentPage) => currentPage + 1)}
          className="rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Next
        </button>
      </nav>
    </section>
  );
}
