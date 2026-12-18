import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { TaskInput } from '../types';
import { TaskForm } from './TaskForm';

describe('TaskForm', () => {
  it('shows validation errors and does not submit an empty title', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(values: TaskInput) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TaskForm onSubmit={onSubmit} submitLabel="Create task" />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Create task' }));

    expect(await screen.findByText('Title is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits validated task values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(values: TaskInput) => Promise<void>>().mockResolvedValue(undefined);
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <TaskForm onSubmit={onSubmit} submitLabel="Create task" />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Title'), 'Buy milk');
    await user.selectOptions(screen.getByLabelText('Status'), 'in_progress');
    await user.click(screen.getByRole('button', { name: 'Create task' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Buy milk',
        description: '',
        status: 'in_progress',
      });
    });
  });
});
