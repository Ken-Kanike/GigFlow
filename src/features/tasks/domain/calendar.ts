import { addDays, compareTasks, formatLocalDate, type Task } from './task';

function toDate(date: string): Date {
  return new Date(`${date}T00:00:00`);
}

export function startOfWeek(date: string): string {
  const mondayOffset = (toDate(date).getDay() + 6) % 7;
  return addDays(date, -mondayOffset);
}

export function weekDates(date: string): string[] {
  const monday = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

/** Full weeks, Monday first, that cover the month of the given date. */
export function monthWeeks(date: string): string[][] {
  const month = date.slice(0, 7);
  const weeks: string[][] = [];
  let monday = startOfWeek(`${month}-01`);
  do {
    weeks.push(weekDates(monday));
    monday = addDays(monday, 7);
  } while (monday.slice(0, 7) === month);
  return weeks;
}

/** Moves by whole months. A day that the new month lacks becomes its last day. */
export function addMonths(date: string, count: number): string {
  const source = toDate(date);
  const lastDay = new Date(source.getFullYear(), source.getMonth() + count + 1, 0).getDate();
  return formatLocalDate(
    new Date(source.getFullYear(), source.getMonth() + count, Math.min(source.getDate(), lastDay)),
  );
}

export function tasksByDate(tasks: readonly Task[]): Map<string, Task[]> {
  const byDate = new Map<string, Task[]>();
  for (const task of [...tasks].sort(compareTasks)) {
    const sameDay = byDate.get(task.dueDate);
    if (sameDay) sameDay.push(task);
    else byDate.set(task.dueDate, [task]);
  }
  return byDate;
}

export function formatMonth(date: string): string {
  return toDate(date).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function formatLongDate(date: string): string {
  return toDate(date).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}
