import {
  formatDueDate,
  formatLocalDate,
  formatTime,
  formatTaskSummary,
  groupByDueDate,
  isOverdue,
  selectVisibleTasks,
  summarize,
  type Task,
} from './task';

const task = (over: Partial<Task>): Task => ({
  id: '1',
  title: 'A',
  description: '',
  dueDate: '2026-12-20',
  priority: 'low',
  completed: false,
  startTime: null,
  endTime: null,
  ...over,
});

it('sorts by due date, then priority, and applies both filters', () => {
  const tasks = [
    task({ id: 'late', dueDate: '2027-01-02' }),
    task({ id: 'low' }),
    task({ id: 'high', priority: 'high' }),
    task({ id: 'done', completed: true, dueDate: '2026-01-01' }),
  ];
  expect(selectVisibleTasks(tasks, { priority: 'all', status: 'all' }).map((t) => t.id)).toEqual([
    'done',
    'high',
    'low',
    'late',
  ]);
  expect(
    selectVisibleTasks(tasks, { priority: 'low', status: 'incomplete' }).map((t) => t.id),
  ).toEqual(['low', 'late']);
});

describe('date helpers', () => {
  it('formats calendar dates and summary lines cleanly', () => {
    expect(formatLocalDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(
      formatTaskSummary({ total: 4, completed: 1, incomplete: 3, overdue: 1, dueToday: 1 }),
    ).toBe('3 to do, 1 overdue');
    expect(
      formatTaskSummary({ total: 2, completed: 0, incomplete: 2, overdue: 0, dueToday: 1 }),
    ).toBe('2 to do');
  });

  it('names nearby due dates and adds the year only when it differs', () => {
    expect(formatDueDate('2026-12-20', '2026-12-20')).toBe('Today');
    expect(formatDueDate('2026-12-21', '2026-12-20')).toBe('Tomorrow');
    expect(formatDueDate('2026-12-19', '2026-12-20')).toBe('Yesterday');
    expect(formatDueDate('2026-12-25', '2026-12-20')).toBe('Fri, 25 Dec');
    expect(formatDueDate('2027-01-02', '2026-12-20')).toBe('Sat, 2 Jan 2027');
    expect(formatDueDate('2027-01-01', '2026-12-31')).toBe('Tomorrow');
  });

  it('marks only incomplete past tasks as overdue', () => {
    expect(isOverdue(task({ dueDate: '2026-12-19', completed: false }), '2026-12-20')).toBe(true);
    expect(isOverdue(task({ dueDate: '2026-12-19', completed: true }), '2026-12-20')).toBe(false);
    expect(isOverdue(task({ dueDate: '2026-12-20', completed: false }), '2026-12-20')).toBe(false);
    expect(isOverdue(task({ dueDate: '2026-12-21', completed: false }), '2026-12-20')).toBe(false);
  });

  it('summarizes totals, completed, incomplete, overdue, and due today', () => {
    const list = [
      task({ id: '1', dueDate: '2026-12-19', completed: false }),
      task({ id: '2', dueDate: '2026-12-19', completed: true }),
      task({ id: '3', dueDate: '2026-12-20', completed: false }),
      task({ id: '4', dueDate: '2026-12-22', completed: false }),
    ];
    expect(summarize(list, '2026-12-20')).toEqual({
      total: 4,
      completed: 1,
      incomplete: 3,
      overdue: 1,
      dueToday: 1,
    });
  });

  it('groups tasks into earlier, today, tomorrow, and later keeping completed tasks in date order', () => {
    const list = [
      task({ id: 'past-done', dueDate: '2026-12-18', completed: true }),
      task({ id: 'over', dueDate: '2026-12-19', completed: false }),
      task({ id: 'today', dueDate: '2026-12-20' }),
      task({ id: 'tomorrow', dueDate: '2026-12-21' }),
      task({ id: 'later', dueDate: '2026-12-25' }),
    ];
    expect(groupByDueDate(list, '2026-12-20').map((s) => [s.key, s.data.map((t) => t.id)])).toEqual(
      [
        ['earlier', ['past-done', 'over']],
        ['today', ['today']],
        ['tomorrow', ['tomorrow']],
        ['later', ['later']],
      ],
    );
  });

  it('handles month-end, non-leap February, and year-end rollovers for tomorrow', () => {
    expect(
      groupByDueDate([task({ id: 'feb1', dueDate: '2026-02-01' })], '2026-01-31').map((s) => s.key),
    ).toEqual(['tomorrow']);
    expect(
      groupByDueDate([task({ id: 'mar1', dueDate: '2026-03-01' })], '2026-02-28').map((s) => s.key),
    ).toEqual(['tomorrow']);
    expect(
      groupByDueDate([task({ id: 'jan1', dueDate: '2027-01-01' })], '2026-12-31').map((s) => s.key),
    ).toEqual(['tomorrow']);
  });
});

it('formats 24-hour times as 12-hour clock text', () => {
  expect(formatTime('00:05')).toBe('12:05 AM');
  expect(formatTime('12:00')).toBe('12:00 PM');
  expect(formatTime('13:30')).toBe('1:30 PM');
});
