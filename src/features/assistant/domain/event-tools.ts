import { z } from 'zod';

import { PRIORITIES } from '@/features/tasks/domain/task';
import { dateSchema, timeSchema } from '@/features/tasks/domain/task-schema';

import type { ToolDefinition } from './chat-client';

const MAX_EVENTS_PER_CALL = 20;

/** Models often send an empty string or null for a value they want to leave out. */
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), schema.optional());

export const createArgs = z.object({
  events: z
    .array(
      z.object({
        title: z.string(),
        date: dateSchema,
        description: optional(z.string()),
        start_time: optional(timeSchema),
        end_time: optional(timeSchema),
        priority: optional(z.enum(PRIORITIES)),
      }),
    )
    .min(1)
    .max(MAX_EVENTS_PER_CALL),
});

export const updateArgs = z.object({
  ref: z.string(),
  title: optional(z.string()),
  date: optional(dateSchema),
  description: z.string().nullish(),
  start_time: z.union([timeSchema, z.literal('')]).nullish(),
  end_time: z.union([timeSchema, z.literal('')]).nullish(),
  priority: optional(z.enum(PRIORITIES)),
});

export const filterArgs = z.object({
  date_from: optional(dateSchema),
  date_to: optional(dateSchema),
  time_from: optional(timeSchema),
  time_to: optional(timeSchema),
  status: optional(z.enum(['all', 'todo', 'done'])),
  priority: optional(z.enum(PRIORITIES)),
  text: optional(z.string()),
});

export const selectArgs = filterArgs.extend({ refs: optional(z.array(z.string())) });
export const completeArgs = selectArgs.extend({ completed: z.boolean() });

const date = { type: 'string', description: 'YYYY-MM-DD' };
const time = { type: 'string', description: 'HH:MM, 24-hour' };
const priority = { type: 'string', enum: [...PRIORITIES] };

const filterProperties = {
  date_from: date,
  date_to: date,
  time_from: time,
  time_to: time,
  status: { type: 'string', enum: ['all', 'todo', 'done'] },
  priority,
  text: { type: 'string', description: 'Words in the title or description' },
};
const selectProperties = {
  refs: { type: 'array', items: { type: 'string' }, description: 'Refs of single events' },
  ...filterProperties,
};

export const EVENT_TOOLS: readonly ToolDefinition[] = [
  {
    name: 'create_events',
    description: 'Create one or more events.',
    parameters: {
      type: 'object',
      properties: {
        events: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              date,
              start_time: time,
              end_time: time,
              description: { type: 'string' },
              priority,
            },
            required: ['title', 'date'],
          },
        },
      },
      required: ['events'],
    },
  },
  {
    name: 'update_event',
    description: 'Change one event. Send only the values to change. An empty time removes it.',
    parameters: {
      type: 'object',
      properties: {
        ref: { type: 'string' },
        title: { type: 'string' },
        date,
        start_time: time,
        end_time: time,
        description: { type: 'string' },
        priority,
      },
      required: ['ref'],
    },
  },
  {
    name: 'set_completed',
    description: 'Mark events as done or not done, by refs or by a filter.',
    parameters: {
      type: 'object',
      properties: { completed: { type: 'boolean' }, ...selectProperties },
      required: ['completed'],
    },
  },
  {
    name: 'delete_events',
    description:
      'Delete events, by refs or by a filter such as a date and time range. The app asks the user to confirm.',
    parameters: { type: 'object', properties: selectProperties },
  },
  {
    name: 'find_events',
    description: 'Search all events, including ones that are not listed, with descriptions.',
    parameters: { type: 'object', properties: filterProperties },
  },
];
