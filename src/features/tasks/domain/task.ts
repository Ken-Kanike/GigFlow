export const PRIORITIES = ['low', 'medium', 'high'] as const;
export type Priority = (typeof PRIORITIES)[number];

export interface Task {
  id: string;
  title: string;
  description: string;
  /** Calendar date as YYYY-MM-DD, with no time zone. */
  dueDate: string;
  priority: Priority;
  completed: boolean;
}

export type TaskInput = Pick<Task, 'title' | 'description' | 'dueDate' | 'priority'>;

export interface TaskFilter {
  priority: Priority | 'all';
  status: 'all' | 'completed' | 'incomplete';
}

export type TaskSectionKey = 'overdue' | 'today' | 'tomorrow' | 'upcoming' | 'earlier';

export interface TaskSection {
  key: TaskSectionKey;
  title: string;
  data: Task[];
}

export interface TaskSummary {
  total: number;
  completed: number;
  incomplete: number;
  overdue: number;
  dueToday: number;
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export function formatLocalDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(dateStr: string, days: number): string {
  const parts = dateStr.split('-').map(Number);
  const year = parts[0] ?? 1970;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return formatLocalDate(new Date(year, month - 1, day + days));
}

export function isOverdue(task: Pick<Task, 'dueDate' | 'completed'>, today: string): boolean {
  return !task.completed && task.dueDate < today;
}

export function summarize(tasks: readonly Task[], today: string): TaskSummary {
  let completed = 0;
  let overdue = 0;
  let dueToday = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    } else {
      if (task.dueDate < today) overdue += 1;
      else if (task.dueDate === today) dueToday += 1;
    }
  }

  return {
    total: tasks.length,
    completed,
    incomplete: tasks.length - completed,
    overdue,
    dueToday,
  };
}

export function groupByDueDate(tasks: readonly Task[], today: string): TaskSection[] {
  const tomorrow = addDays(today, 1);
  const buckets: Record<TaskSectionKey, Task[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    upcoming: [],
    earlier: [],
  };

  for (const task of tasks) {
    if (task.dueDate < today) {
      buckets[task.completed ? 'earlier' : 'overdue'].push(task);
    } else if (task.dueDate === today) {
      buckets.today.push(task);
    } else if (task.dueDate === tomorrow) {
      buckets.tomorrow.push(task);
    } else {
      buckets.upcoming.push(task);
    }
  }

  const definitions: { key: TaskSectionKey; title: string }[] = [
    { key: 'overdue', title: 'Overdue' },
    { key: 'today', title: 'Today' },
    { key: 'tomorrow', title: 'Tomorrow' },
    { key: 'upcoming', title: 'Upcoming' },
    { key: 'earlier', title: 'Earlier' },
  ];

  return definitions
    .filter(({ key }) => buckets[key].length > 0)
    .map(({ key, title }) => ({ key, title, data: buckets[key] }));
}

export function selectVisibleTasks(tasks: readonly Task[], filter: TaskFilter): Task[] {
  return tasks
    .filter((task) => filter.priority === 'all' || task.priority === filter.priority)
    .filter((task) => filter.status === 'all' || task.completed === (filter.status === 'completed'))
    .sort(
      (a, b) =>
        a.dueDate.localeCompare(b.dueDate) ||
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        a.title.localeCompare(b.title),
    );
}
