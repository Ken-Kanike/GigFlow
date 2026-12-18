import { z } from 'zod';

import { PRIORITIES } from './task';

export const TITLE_MAX = 100;
export const DESCRIPTION_MAX = 1000;

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function isCalendarDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);
  if (year === undefined || month === undefined || day === undefined) return false;
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day;
}

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a due date')
  .refine(isCalendarDate, 'This date does not exist');

export const timeSchema = z.string().regex(TIME_PATTERN, 'Use a time between 00:00 and 23:59');

/** Every way of saving a task goes through this schema: the form and the assistant. */
export const taskInputSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Enter a title')
      .max(TITLE_MAX, 'Title must be 100 characters or less'),
    description: z
      .string()
      .trim()
      .max(DESCRIPTION_MAX, 'Description must be 1000 characters or less'),
    dueDate: dateSchema,
    priority: z.enum(PRIORITIES),
    startTime: timeSchema.nullable(),
    endTime: timeSchema.nullable(),
  })
  .refine((task) => !task.endTime || task.startTime !== null, {
    message: 'Add a start time first',
    path: ['endTime'],
  })
  .refine((task) => !task.endTime || !task.startTime || task.endTime > task.startTime, {
    message: 'End time must be after the start time',
    path: ['endTime'],
  });
