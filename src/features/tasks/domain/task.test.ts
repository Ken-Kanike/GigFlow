import {
  formatLocalDate,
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
  it('formats local calendar dates without UTC shifting', () => {
    expect(formatLocalDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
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

  it('groups tasks into overdue, today, tomorrow, upcoming, and earlier sections', () => {
    const list = [
      task({ id: 'over', dueDate: '2026-12-19', completed: false }),
      task({ id: 'past-done', dueDate: '2026-12-18', completed: true }),
      task({ id: 'today', dueDate: '2026-12-20' }),
      task({ id: 'tomorrow', dueDate: '2026-12-21' }),
      task({ id: 'later', dueDate: '2026-12-25' }),
    ];
    expect(groupByDueDate(list, '2026-12-20').map((s) => [s.key, s.data.map((t) => t.id)])).toEqual(
      [
        ['overdue', ['over']],
        ['today', ['today']],
        ['tomorrow', ['tomorrow']],
        ['upcoming', ['later']],
        ['earlier', ['past-done']],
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
