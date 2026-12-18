import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import type { Task } from '../domain/task';
import { TaskListScreen } from './task-list-screen';

const tasks: Task[] = [
  {
    id: 't1',
    title: 'Deliver parcel',
    description: '',
    dueDate: '2026-12-19',
    priority: 'high',
    completed: false,
    startTime: null,
    endTime: null,
  },
  {
    id: 't2',
    title: 'Send invoice',
    description: '',
    dueDate: '2026-12-20',
    priority: 'low',
    completed: true,
    startTime: null,
    endTime: null,
  },
];

async function renderList(over: Partial<ComponentProps<typeof TaskListScreen>> = {}) {
  const props = {
    tasks,
    status: 'ready' as const,
    filter: { status: 'all' as const, priority: 'all' as const },
    today: '2026-12-20',
    onChangeFilter: jest.fn(),
    onClearFilter: jest.fn(),
    onRetry: jest.fn(),
    onCreateTask: jest.fn(),
    onOpenTask: jest.fn(),
    onToggleCompleted: jest.fn().mockResolvedValue(undefined),
    onError: jest.fn(),
    ...over,
  };
  await render(
    <PaperProvider theme={lightTheme}>
      <TaskListScreen {...props} />
    </PaperProvider>,
  );
  return props;
}

describe('TaskListScreen', () => {
  it('summarizes progress and groups tasks by date', async () => {
    await renderList();
    expect(screen.getByLabelText('1 to do, 1 overdue, 1 of 2 done')).toBeTruthy();
    expect(screen.getByText('Earlier')).toBeTruthy();
    expect(screen.getByText('Deliver parcel')).toBeTruthy();
    expect(screen.getByText('Send invoice')).toBeTruthy();
  });

  it('offers to clear filters when nothing matches', async () => {
    const { onClearFilter } = await renderList({
      filter: { status: 'completed', priority: 'high' },
    });
    await fireEvent.press(screen.getByText('Clear filters'));
    expect(onClearFilter).toHaveBeenCalledTimes(1);
  });

  it('shows the loading, empty, and error states', async () => {
    await renderList({ tasks: [], status: 'loading' });
    expect(screen.getByLabelText('Loading tasks')).toBeTruthy();

    const { onCreateTask } = await renderList({ tasks: [] });
    await fireEvent.press(screen.getByText('Add a task'));
    expect(onCreateTask).toHaveBeenCalledTimes(1);

    const { onRetry } = await renderList({ tasks: [], status: 'error' });
    await fireEvent.press(screen.getByText('Try again'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
