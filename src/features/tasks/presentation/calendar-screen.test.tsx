import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { PaperProvider } from 'react-native-paper';

import { lightTheme } from '@/core/theme/theme';

import type { Task } from '../domain/task';
import { CalendarScreen } from './calendar-screen';

const task = (over: Partial<Task>): Task => ({
  id: 't1',
  title: 'Deliver parcel',
  description: '',
  dueDate: '2026-12-19',
  priority: 'high',
  completed: false,
  startTime: null,
  endTime: null,
  ...over,
});

const tasks = [
  task({}),
  task({ id: 't2', title: 'Send invoice', dueDate: '2026-12-21', startTime: '09:00' }),
  task({ id: 't3', title: 'Pick up tyres', dueDate: '2026-12-23' }),
];

async function renderCalendar(over: Partial<ComponentProps<typeof CalendarScreen>> = {}) {
  const props = {
    tasks,
    today: '2026-12-19',
    wide: false,
    onOpenTask: jest.fn(),
    onToggleCompleted: jest.fn().mockResolvedValue(undefined),
    onCreateTask: jest.fn(),
    onError: jest.fn(),
    ...over,
  };
  await render(
    <PaperProvider theme={lightTheme}>
      <CalendarScreen {...props} />
    </PaperProvider>,
  );
  return props;
}

describe('CalendarScreen', () => {
  it('shows the selected day tasks and counts on the day cells', async () => {
    await renderCalendar();
    expect(screen.getByText('Today · Saturday 19 December')).toBeTruthy();
    expect(screen.getByText('Deliver parcel')).toBeTruthy();
    expect(screen.queryByText('Send invoice')).toBeNull();
    expect(screen.getByLabelText('Saturday 19 December, 1 task')).toBeTruthy();
    expect(screen.getByLabelText('Sunday 20 December, no tasks')).toBeTruthy();
  });

  it('changes the agenda when another day is selected', async () => {
    await renderCalendar();
    await fireEvent.press(screen.getByLabelText('Monday 21 December, 1 task'));
    expect(screen.getByText('Send invoice')).toBeTruthy();
    expect(screen.queryByText('Deliver parcel')).toBeNull();
  });

  it('shows a message for an empty day', async () => {
    await renderCalendar();
    await fireEvent.press(screen.getByLabelText('Sunday 20 December, no tasks'));
    expect(screen.getByText('Nothing scheduled')).toBeTruthy();
  });

  it('lists every day of the week in week view', async () => {
    await renderCalendar();
    await fireEvent.press(screen.getByText('Week'));
    expect(screen.getByText('Deliver parcel')).toBeTruthy();
    expect(screen.getByLabelText('Add task on Monday 14 December')).toBeTruthy();
    expect(screen.getAllByText('Nothing scheduled')).toHaveLength(6);
    expect(screen.queryByText('Send invoice')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Next week'));
    expect(screen.getByText('Send invoice')).toBeTruthy();
    expect(screen.getByText('Pick up tyres')).toBeTruthy();
    expect(screen.queryByText('Deliver parcel')).toBeNull();
  });

  it('passes the day to onCreateTask', async () => {
    const props = await renderCalendar();
    await fireEvent.press(screen.getByLabelText('Add task on Saturday 19 December'));
    expect(props.onCreateTask).toHaveBeenCalledWith('2026-12-19');
  });

  it('hides add buttons when read only', async () => {
    await renderCalendar({ readOnly: true });
    expect(screen.queryByLabelText('Add task on Saturday 19 December')).toBeNull();
  });
});
