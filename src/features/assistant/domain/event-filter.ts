import { compareTasks, type Priority, type Task } from '@/features/tasks/domain/task';

export interface EventFilter {
  dateFrom?: string;
  dateTo?: string;
  timeFrom?: string;
  timeTo?: string;
  status?: 'all' | 'todo' | 'done';
  priority?: Priority;
  text?: string;
}

function isInTimeWindow(task: Task, from = '00:00', to = '24:00'): boolean {
  if (!task.startTime) return false;
  if (!task.endTime) return task.startTime >= from && task.startTime < to;
  return task.startTime < to && task.endTime > from;
}

/**
 * Finds events on the device, so that the model never decides by itself which events are in a
 * range. A time window matches events that overlap it and leaves out events without a time.
 */
export function filterEvents(tasks: readonly Task[], filter: EventFilter): Task[] {
  const text = filter.text?.trim().toLowerCase();
  const hasTimeWindow = filter.timeFrom !== undefined || filter.timeTo !== undefined;

  return tasks
    .filter((task) => !filter.dateFrom || task.dueDate >= filter.dateFrom)
    .filter((task) => !filter.dateTo || task.dueDate <= filter.dateTo)
    .filter((task) => !hasTimeWindow || isInTimeWindow(task, filter.timeFrom, filter.timeTo))
    .filter(
      (task) =>
        !filter.status || filter.status === 'all' || task.completed === (filter.status === 'done'),
    )
    .filter((task) => !filter.priority || task.priority === filter.priority)
    .filter((task) => !text || `${task.title}\n${task.description}`.toLowerCase().includes(text))
    .sort(compareTasks);
}
