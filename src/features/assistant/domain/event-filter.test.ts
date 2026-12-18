import type { Task } from '@/features/tasks/domain/task';

import { filterEvents } from './event-filter';

const event = (id: string, values: Partial<Task> = {}): Task => ({
  id,
  title: id,
  description: '',
  dueDate: '2026-12-16',
  startTime: null,
  endTime: null,
  priority: 'medium',
  completed: false,
  ...values,
});
const ids = (tasks: Task[]) => tasks.map((task) => task.id);

describe('filterEvents', () => {
  it('finds events that overlap a time window on one day', () => {
    const tasks = [
      event('ends at start', { startTime: '09:00', endTime: '10:00' }),
      event('overlaps start', { startTime: '09:30', endTime: '10:30' }),
      event('inside', { startTime: '10:30', endTime: '11:00' }),
      event('no end', { startTime: '11:45' }),
      event('starts at end', { startTime: '12:00', endTime: '13:00' }),
      event('any time'),
      event('other day', { dueDate: '2026-12-17', startTime: '10:30', endTime: '11:00' }),
    ];

    const found = filterEvents(tasks, {
      dateFrom: '2026-12-16',
      dateTo: '2026-12-16',
      timeFrom: '10:00',
      timeTo: '12:00',
    });

    expect(ids(found)).toEqual(['overlaps start', 'inside', 'no end']);
  });

  it('includes events without a time when only dates are given', () => {
    expect(
      ids(filterEvents([event('any time')], { dateFrom: '2026-12-16', dateTo: '2026-12-16' })),
    ).toEqual(['any time']);
  });

  it('combines status, priority, and text', () => {
    const tasks = [
      event('a', { title: 'Parcel run', priority: 'high' }),
      event('b', { description: 'parcel at gate 4', priority: 'high', completed: true }),
      event('c', { title: 'Parcel run', priority: 'low' }),
    ];

    expect(ids(filterEvents(tasks, { text: 'PARCEL', priority: 'high', status: 'todo' }))).toEqual([
      'a',
    ]);
    expect(ids(filterEvents(tasks, { status: 'done' }))).toEqual(['b']);
  });
});
