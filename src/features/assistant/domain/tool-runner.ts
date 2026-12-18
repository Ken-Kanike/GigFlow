import { toAppError } from '@/core/errors/app-error';
import type { Task, TaskInput } from '@/features/tasks/domain/task';
import { taskInputSchema } from '@/features/tasks/domain/task-schema';
import type { z } from 'zod';

import { describeEvent } from './assistant-prompt';
import type { ToolCall } from './chat-client';
import { type EventFilter, filterEvents } from './event-filter';
import type { EventRefs } from './event-refs';
import { completeArgs, createArgs, filterArgs, selectArgs, updateArgs } from './event-tools';

const MAX_FOUND_EVENTS = 25;

export type ActionKind = 'created' | 'updated' | 'completed' | 'reopened' | 'deleted';

/** What the app really did. The chat shows this next to what the model says it did. */
export interface AssistantAction {
  kind: ActionKind;
  event: TaskInput;
}

export interface EventActions {
  getTasks(): readonly Task[];
  create(input: TaskInput): Promise<void>;
  update(taskId: string, input: TaskInput): Promise<void>;
  setCompleted(taskId: string, completed: boolean): Promise<void>;
  remove(taskId: string): Promise<void>;
}

export interface ToolContext {
  actions: EventActions;
  refs: EventRefs;
  confirmDelete(tasks: readonly Task[]): Promise<boolean>;
  onAction(action: AssistantAction): void;
}

class ToolInputError extends Error {}

function parse<T extends z.ZodType>(schema: T, json: string): z.infer<T> {
  let value: unknown;
  try {
    value = JSON.parse(json || '{}');
  } catch {
    throw new ToolInputError('Arguments are not valid JSON.');
  }
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  throw new ToolInputError(
    result.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; '),
  );
}

function toFilter(args: z.infer<typeof filterArgs>): EventFilter {
  return {
    dateFrom: args.date_from,
    dateTo: args.date_to,
    timeFrom: args.time_from,
    timeTo: args.time_to,
    status: args.status,
    priority: args.priority,
    text: args.text,
  };
}

function validInput(input: TaskInput): TaskInput {
  const result = taskInputSchema.safeParse(input);
  if (result.success) return result.data;
  throw new ToolInputError(result.error.issues.map((issue) => issue.message).join('; '));
}

function findByRef(ref: string, { actions, refs }: ToolContext): Task {
  const id = refs.taskIdOf(ref);
  const task = actions.getTasks().find((item) => item.id === id);
  if (!task) throw new ToolInputError(`No event has the ref ${ref}.`);
  return task;
}

function selectEvents(args: z.infer<typeof selectArgs>, context: ToolContext): Task[] {
  const { refs, ...filter } = args;
  if (refs && refs.length > 0) return refs.map((ref) => findByRef(ref, context));
  if (Object.values(filter).every((value) => value === undefined)) {
    throw new ToolInputError('Give refs or at least one filter value.');
  }
  return filterEvents(context.actions.getTasks(), toFilter(filter));
}

/** Runs one write per event, and reports exactly which ones worked. */
async function forEachEvent<T extends TaskInput>(
  events: readonly T[],
  kind: ActionKind,
  context: ToolContext,
  write: (event: T) => Promise<void>,
): Promise<string> {
  const results = await Promise.allSettled(events.map(write));
  const failures: string[] = [];
  results.forEach((result, index) => {
    const event = events[index];
    if (!event) return;
    if (result.status === 'fulfilled') context.onAction({ kind, event });
    else failures.push(`${event.title}: ${toAppError(result.reason).message}`);
  });
  const done = `${events.length - failures.length} of ${events.length} ${kind}.`;
  return failures.length > 0 ? `${done} Failed: ${failures.join('; ')}` : done;
}

async function execute(call: ToolCall, context: ToolContext): Promise<string> {
  const { actions, refs } = context;

  switch (call.name) {
    case 'create_events': {
      const { events } = parse(createArgs, call.arguments);
      const inputs = events.map((event) =>
        validInput({
          title: event.title,
          description: event.description ?? '',
          dueDate: event.date,
          priority: event.priority ?? 'medium',
          startTime: event.start_time ?? null,
          endTime: event.end_time ?? null,
        }),
      );
      return forEachEvent(inputs, 'created', context, (input) => actions.create(input));
    }

    case 'update_event': {
      const args = parse(updateArgs, call.arguments);
      const task = findByRef(args.ref, context);
      const startTime = args.start_time == null ? task.startTime : args.start_time || null;
      const keptEnd = startTime ? task.endTime : null;
      const input = validInput({
        title: args.title ?? task.title,
        description: args.description ?? task.description,
        dueDate: args.date ?? task.dueDate,
        priority: args.priority ?? task.priority,
        startTime,
        endTime: args.end_time == null ? keptEnd : args.end_time || null,
      });
      return forEachEvent([input], 'updated', context, (next) => actions.update(task.id, next));
    }

    case 'set_completed': {
      const { completed, ...selection } = parse(completeArgs, call.arguments);
      const tasks = selectEvents(selection, context).filter((task) => task.completed !== completed);
      if (tasks.length === 0) return 'No events needed a change.';
      return forEachEvent(tasks, completed ? 'completed' : 'reopened', context, (task) =>
        actions.setCompleted(task.id, completed),
      );
    }

    case 'delete_events': {
      const tasks = selectEvents(parse(selectArgs, call.arguments), context);
      if (tasks.length === 0) return 'No events match. Nothing was deleted.';
      if (!(await context.confirmDelete(tasks))) {
        return 'The user pressed Cancel. Nothing was deleted.';
      }
      return forEachEvent(tasks, 'deleted', context, (task) => actions.remove(task.id));
    }

    case 'find_events': {
      const found = filterEvents(actions.getTasks(), toFilter(parse(filterArgs, call.arguments)));
      const lines = found.slice(0, MAX_FOUND_EVENTS).map((task) => {
        const description = task.description ? `|${task.description.slice(0, 120)}` : '';
        return `${describeEvent(task, refs)}${description}`;
      });
      return [`${found.length} found.`, ...lines].join('\n');
    }

    default:
      return `There is no tool named ${call.name}.`;
  }
}

/** Never throws for bad arguments: the model reads the error and can correct itself. */
export async function runTool(call: ToolCall, context: ToolContext): Promise<string> {
  try {
    return await execute(call, context);
  } catch (error) {
    if (error instanceof ToolInputError) return `Error: ${error.message}`;
    throw error;
  }
}
