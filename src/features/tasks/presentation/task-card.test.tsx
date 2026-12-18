import { fireEvent, render, screen } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import type { Task } from '../domain/task';
import { TaskCard } from './task-card';

const baseTask: Task = {
  id: 't1',
  title: 'Deliver parcel',
  description: 'Gate 4 entrance',
  dueDate: '2026-12-20',
  priority: 'high',
  completed: false,
};

describe('TaskCard', () => {
  it('shows title, description, formatted date, priority label, and toggles checkbox', async () => {
    const onPress = jest.fn();
    const onToggleCompleted = jest.fn();
    await render(
      <PaperProvider theme={lightTheme}>
        <TaskCard
          task={baseTask}
          today="2026-12-20"
          onPress={onPress}
          onToggleCompleted={onToggleCompleted}
        />
      </PaperProvider>,
    );

    expect(screen.getByText('Deliver parcel')).toBeTruthy();
    expect(screen.getByText('Gate 4 entrance')).toBeTruthy();
    expect(screen.getByText('Today')).toBeTruthy();
    expect(screen.getByText('High')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Mark Deliver parcel as done'));
    expect(onToggleCompleted).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Deliver parcel. Today. High priority' }),
    );
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('shows Overdue only when incomplete and past due date', async () => {
    await render(
      <PaperProvider theme={lightTheme}>
        <TaskCard
          task={{ ...baseTask, dueDate: '2026-12-19', completed: false }}
          today="2026-12-20"
          onPress={jest.fn()}
          onToggleCompleted={jest.fn()}
        />
      </PaperProvider>,
    );
    expect(screen.getByText('Overdue · Yesterday')).toBeTruthy();

    await render(
      <PaperProvider theme={lightTheme}>
        <TaskCard
          task={{ ...baseTask, dueDate: '2026-12-19', completed: true }}
          today="2026-12-20"
          onPress={jest.fn()}
          onToggleCompleted={jest.fn()}
        />
      </PaperProvider>,
    );
    expect(screen.queryByText(/Overdue/)).toBeNull();
  });
});
