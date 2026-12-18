import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { PaperProvider } from 'react-native-paper';
import { enGB, registerTranslation } from 'react-native-paper-dates';

import { lightTheme } from '@/core/theme/theme';

import type { Task } from '../domain/task';
import { EditTaskScreen } from './edit-task-screen';

registerTranslation('en-GB', enGB);

const sampleTask: Task = {
  id: 't1',
  title: 'Pick up groceries',
  description: 'Aisle 3',
  dueDate: '2026-12-20',
  priority: 'medium',
  completed: false,
  startTime: null,
  endTime: null,
};

describe('EditTaskScreen', () => {
  it('shows missing task fallback when task is unavailable', async () => {
    const onBackToTasks = jest.fn();
    await render(
      <PaperProvider theme={lightTheme}>
        <EditTaskScreen
          task={undefined}
          onUpdate={jest.fn()}
          onToggleCompleted={jest.fn()}
          onDelete={jest.fn()}
          onBackToTasks={onBackToTasks}
          onError={jest.fn()}
        />
      </PaperProvider>,
    );

    expect(screen.getByText('This task is no longer available.')).toBeTruthy();
    await fireEvent.press(screen.getByText('Back to tasks'));
    expect(onBackToTasks).toHaveBeenCalledTimes(1);
  });

  it('opens the delete confirmation dialog and deletes only on confirm', async () => {
    const onDelete = jest.fn().mockResolvedValue(undefined);
    await render(
      <PaperProvider theme={lightTheme}>
        <EditTaskScreen
          task={sampleTask}
          onUpdate={jest.fn()}
          onToggleCompleted={jest.fn()}
          onDelete={onDelete}
          onBackToTasks={jest.fn()}
          onError={jest.fn()}
        />
      </PaperProvider>,
    );

    await fireEvent.press(screen.getByText('Delete task'));
    expect(await screen.findByText('Delete this task?')).toBeTruthy();
    expect(screen.getByText("You can't undo this.")).toBeTruthy();

    await fireEvent.press(screen.getByText('Cancel'));
    expect(onDelete).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText('Delete task'));
    await fireEvent.press(await screen.findByText('Delete'));
    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledTimes(1);
    });
  });
});
