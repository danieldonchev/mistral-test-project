import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiFetch } from '../lib/api';
import type { Task, TaskListResponse } from '../types';
import { TasksPage } from './TasksPage';

vi.mock('../lib/api', () => ({ apiFetch: vi.fn() }));

const mockedApiFetch = vi.mocked(apiFetch);
const task: Task = {
  id: 1,
  title: 'Write tests',
  description: 'Cover the main flows',
  status: 'pending',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
const response: TaskListResponse = {
  data: [task],
  pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
};

describe('TasksPage', () => {
  beforeEach(() => {
    mockedApiFetch.mockResolvedValue(response);
  });

  it('loads and displays the current user tasks', async () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TasksPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Write tests')).toBeInTheDocument();
    expect(mockedApiFetch).toHaveBeenCalledWith('/tasks?page=1&limit=20');
  });

  it('shows an error state when loading fails', async () => {
    mockedApiFetch.mockRejectedValue(new Error('Network down'));
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TasksPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');
  });
});
