import { Link } from 'react-router-dom';
import type { Task, TaskStatus } from '../types';

interface TaskListProps {
  tasks: Task[];
  busyId: number | null;
  onToggleStatus: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const statusLabels: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
};

export function TaskList({ tasks, busyId, onToggleStatus, onDelete }: TaskListProps) {
  return (
    <ul className="space-y-4">
      {tasks.map((task) => (
        <li key={task.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{task.title}</h2>
              {task.description !== '' ? (
                <p className="mt-1 whitespace-pre-wrap text-slate-700">{task.description}</p>
              ) : null}
              <p className="mt-2 text-sm font-medium text-slate-600">
                Status: {statusLabels[task.status]}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busyId === task.id}
                onClick={() => onToggleStatus(task)}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {task.status === 'completed' ? 'Mark pending' : 'Mark completed'}
              </button>
              <Link
                to={`/tasks/${task.id}/edit`}
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                Edit
              </Link>
              <button
                type="button"
                disabled={busyId === task.id}
                onClick={() => onDelete(task)}
                aria-label={`Delete ${task.title}`}
                className="rounded-md bg-red-700 px-3 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Delete
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
