import { addMonths, monthWeeks, startOfWeek, tasksByDate, weekDates } from './calendar';
import type { Task } from './task';

const task = (over: Partial<Task>): Task => ({
  id: '1',
  title: 'A',
  description: '',
  dueDate: '2026-12-16',
  priority: 'low',
  completed: false,
  startTime: null,
  endTime: null,
  ...over,
});

it('starts weeks on Monday, also for a Sunday and across a year end', () => {
  expect(startOfWeek('2026-12-20')).toBe('2026-12-14');
  expect(startOfWeek('2026-12-14')).toBe('2026-12-14');
  expect(weekDates('2027-01-01')).toEqual([
    '2026-12-28',
    '2026-12-29',
    '2026-12-30',
    '2026-12-31',
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ]);
});

it('covers a month with full weeks', () => {
  const december = monthWeeks('2026-12-19');
  expect(december).toHaveLength(5);
  expect(december[0]?.[0]).toBe('2026-11-30');
  expect(december[4]?.[6]).toBe('2027-01-03');
  // February 2027 starts on a Monday and has exactly four weeks.
  expect(monthWeeks('2027-02-10')).toHaveLength(4);
});

it('keeps the day when moving by months, or uses the last day', () => {
  expect(addMonths('2026-12-19', 1)).toBe('2027-01-19');
  expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
  expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
});

it('groups tasks by date with timed tasks first', () => {
  const grouped = tasksByDate([
    task({ id: 'any', priority: 'high' }),
    task({ id: 'noon', startTime: '12:00' }),
    task({ id: 'nine', startTime: '09:00' }),
    task({ id: 'other', dueDate: '2026-12-17' }),
  ]);
  expect(grouped.get('2026-12-16')?.map((item) => item.id)).toEqual(['nine', 'noon', 'any']);
  expect(grouped.get('2026-12-17')).toHaveLength(1);
});
