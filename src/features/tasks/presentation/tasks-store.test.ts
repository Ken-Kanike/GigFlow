import { AppError } from '@/core/errors/app-error';

import type { Task, TaskInput } from '../domain/task';
import type { TaskCache } from '../domain/task-cache';
import type { TaskRepository } from '../domain/task-repository';
import { createTasksStore } from './tasks-store';

const task = (id: string): Task => ({
  id,
  title: id,
  description: '',
  dueDate: '2026-12-20',
  priority: 'low',
  completed: false,
  startTime: null,
  endTime: null,
});

function setup(saved: Task[]) {
  let emit: (tasks: Task[]) => void = () => undefined;
  let fail: (error: Error) => void = () => undefined;
  const unsubscribe = jest.fn();
  const create = jest.fn<Promise<void>, [string, TaskInput]>().mockResolvedValue(undefined);
  const update = jest.fn<Promise<void>, [string, string, TaskInput]>().mockResolvedValue(undefined);
  const setCompleted = jest
    .fn<Promise<void>, [string, string, boolean]>()
    .mockResolvedValue(undefined);
  const remove = jest.fn<Promise<void>, [string, string]>().mockResolvedValue(undefined);
  const repository: TaskRepository = {
    subscribe: (_userId, onTasks, onError) => {
      emit = onTasks;
      fail = onError;
      return unsubscribe;
    },
    create,
    update,
    setCompleted,
    remove,
  };
  const cache: jest.Mocked<TaskCache> = {
    load: jest.fn().mockResolvedValue(saved),
    save: jest.fn().mockResolvedValue(undefined),
    clear: jest.fn().mockResolvedValue(undefined),
  };
  const store = createTasksStore(repository, cache);
  return {
    store,
    create,
    update,
    setCompleted,
    remove,
    cache,
    unsubscribe,
    emit: (tasks: Task[]) => emit(tasks),
    fail: () => fail(new Error('offline')),
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

it('shows saved tasks first, then replaces them with live tasks and saves those', async () => {
  const { store, cache, emit } = setup([task('saved')]);
  store.getState().start('ana');
  await settle();
  expect(store.getState().tasks).toEqual([task('saved')]);
  emit([task('live')]);
  expect(store.getState().tasks).toEqual([task('live')]);
  expect(cache.save).toHaveBeenCalledWith('ana', [task('live')]);
});

it('does not let slow saved tasks replace live tasks', async () => {
  const { store, emit } = setup([task('saved')]);
  store.getState().start('ana');
  emit([]);
  await settle();
  expect(store.getState()).toMatchObject({ tasks: [], status: 'ready' });
});

it('keeps saved tasks visible when live updates fail', async () => {
  const { store, fail } = setup([task('saved')]);
  store.getState().start('ana');
  await settle();
  fail();
  expect(store.getState()).toMatchObject({ tasks: [task('saved')], status: 'ready' });
});

it('reports an error when there is nothing to show', async () => {
  const { store, fail } = setup([]);
  store.getState().start('ana');
  await settle();
  fail();
  expect(store.getState().status).toBe('error');
});

it('drops one user’s tasks and ignores late updates after stopping', async () => {
  const { store, emit, cache, unsubscribe } = setup([task('saved')]);
  const stop = store.getState().start('ana');
  await settle();
  stop();
  emit([task('late')]);
  expect(store.getState()).toMatchObject({ tasks: [], status: 'idle' });
  expect(unsubscribe).toHaveBeenCalled();
  expect(cache.save).not.toHaveBeenCalled();
});

it('runs create, update, setCompleted, and remove and maps errors', async () => {
  const { store, create, update, setCompleted, remove } = setup([]);
  await expect(
    store.getState().create({
      title: 'Deliver parcel',
      description: '',
      dueDate: '2026-12-20',
      priority: 'high',
      startTime: null,
      endTime: null,
    }),
  ).rejects.toMatchObject({ code: 'permission-denied' });

  store.getState().start('ana');
  const input = {
    title: 'Deliver parcel',
    description: 'Gate 3',
    dueDate: '2026-12-20',
    priority: 'high' as const,
    startTime: null,
    endTime: null,
  };
  await store.getState().create(input);
  expect(create).toHaveBeenCalledWith('ana', input);

  await store.getState().update('t1', input);
  expect(update).toHaveBeenCalledWith('ana', 't1', input);

  await store.getState().setCompleted('t1', true);
  expect(setCompleted).toHaveBeenCalledWith('ana', 't1', true);

  await store.getState().remove('t1');
  expect(remove).toHaveBeenCalledWith('ana', 't1');

  remove.mockRejectedValueOnce({ code: 'permission-denied' });
  await expect(store.getState().remove('t1')).rejects.toThrow(AppError);
});
