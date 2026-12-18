import type { Task } from '@/features/tasks/domain/task';

import type { AssistantReply, ChatClient, ChatRequest } from './chat-client';
import { type AssistantRun, runAssistant } from './run-assistant';

const task = (id: string, startTime: string | null, endTime: string | null): Task => ({
  id,
  title: id,
  description: '',
  dueDate: '2026-12-16',
  startTime,
  endTime,
  priority: 'medium',
  completed: false,
});

const text = (value: string): AssistantReply => ({ text: value, toolCalls: [], raw: {} });
const call = (name: string, args: unknown): AssistantReply => ({
  text: '',
  toolCalls: [{ id: 'call-1', name, arguments: JSON.stringify(args) }],
  raw: { signed: 'by-provider' },
});

function setup(replies: AssistantReply[], options: Partial<AssistantRun> = {}) {
  const requests: ChatRequest[] = [];
  const queue = [...replies];
  const client: ChatClient = {
    complete: async (request) => {
      requests.push({ ...request, messages: [...request.messages] });
      return queue.shift() ?? text('end');
    },
    transcribe: async () => '',
    checkKey: async () => undefined,
  };
  const actions = {
    getTasks: () => [task('Early', '08:00', '09:00'), task('Parcel', '10:30', '11:30')],
    create: jest.fn().mockResolvedValue(undefined),
    update: jest.fn().mockResolvedValue(undefined),
    setCompleted: jest.fn().mockResolvedValue(undefined),
    remove: jest.fn().mockResolvedValue(undefined),
  };
  const onAction = jest.fn();
  const confirmDelete = jest.fn().mockResolvedValue(true);
  const run = () =>
    runAssistant({
      client,
      provider: 'groq',
      keys: ['key'],
      history: [{ role: 'user', content: 'question' }],
      now: new Date(2026, 11, 15, 9, 0),
      userName: 'Ana',
      signal: new AbortController().signal,
      actions,
      onAction,
      confirmDelete,
      ...options,
    });
  const lastResult = () => requests.at(-1)?.messages.at(-1);
  return { run, requests, actions, onAction, confirmDelete, lastResult };
}

const RANGE = {
  date_from: '2026-12-16',
  date_to: '2026-12-16',
  time_from: '10:00',
  time_to: '12:00',
};

describe('runAssistant', () => {
  it('sends the events and the current date as context', async () => {
    const { run, requests } = setup([text('You have two events.')]);

    await expect(run()).resolves.toBe('You have two events.');
    const system = requests[0]?.messages[0];
    expect(system).toMatchObject({ role: 'system' });
    expect(JSON.stringify(system)).toContain('2026-12-16|10:30-11:30|medium|todo|Parcel');
    expect(JSON.stringify(system)).toContain('Tue 2026-12-15 09:00');
  });

  it('deletes only the events in the range, after the user confirms', async () => {
    const { run, actions, confirmDelete, onAction, requests } = setup([
      call('delete_events', RANGE),
      text('Deleted.'),
    ]);

    await run();

    expect(confirmDelete.mock.calls[0]?.[0]).toMatchObject([{ id: 'Parcel' }]);
    expect(actions.remove.mock.calls).toEqual([['Parcel']]);
    expect(onAction).toHaveBeenCalledWith({
      kind: 'deleted',
      event: expect.objectContaining({ title: 'Parcel' }),
    });
    expect(requests[1]?.messages.slice(-2)).toEqual([
      { role: 'toolRequest', raw: { signed: 'by-provider' } },
      { role: 'toolResult', callId: 'call-1', content: '1 of 1 deleted.' },
    ]);
  });

  it('deletes nothing when the user cancels', async () => {
    const { run, actions, lastResult } = setup([call('delete_events', RANGE)], {
      confirmDelete: async () => false,
    });

    await run();

    expect(actions.remove).not.toHaveBeenCalled();
    expect(lastResult()).toMatchObject({ content: expect.stringContaining('Nothing was deleted') });
  });

  it('refuses to delete without a filter', async () => {
    const { run, actions, confirmDelete, lastResult } = setup([call('delete_events', {})]);

    await run();

    expect(confirmDelete).not.toHaveBeenCalled();
    expect(actions.remove).not.toHaveBeenCalled();
    expect(lastResult()).toMatchObject({ content: expect.stringContaining('Error: Give refs') });
  });

  it('creates events, and reports invalid ones to the model instead of saving them', async () => {
    const good = { title: 'Dinner shift', date: '2026-12-18', start_time: '18:00', end_time: '' };
    const { run, actions, requests } = setup([
      call('create_events', { events: [{ ...good, end_time: '17:00' }] }),
      call('create_events', { events: [good] }),
    ]);

    await run();

    expect(requests[1]?.messages.at(-1)).toMatchObject({
      content: expect.stringContaining('Error:'),
    });
    expect(actions.create.mock.calls).toEqual([
      [
        {
          title: 'Dinner shift',
          description: '',
          dueDate: '2026-12-18',
          startTime: '18:00',
          endTime: null,
          priority: 'medium',
        },
      ],
    ]);
  });

  it('changes only the given values of an event', async () => {
    const { run, actions } = setup([call('update_event', { ref: 'e2', start_time: '11:00' })]);

    await run();

    expect(actions.update).toHaveBeenCalledWith(
      'Parcel',
      expect.objectContaining({ title: 'Parcel', startTime: '11:00', endTime: '11:30' }),
    );
  });

  it('tells the model when a write fails', async () => {
    const { run, actions, onAction, lastResult } = setup([
      call('set_completed', { refs: ['e1'], completed: true }),
    ]);
    actions.setCompleted.mockRejectedValue(new Error('offline'));

    await run();

    expect(onAction).not.toHaveBeenCalled();
    expect(lastResult()).toMatchObject({ content: expect.stringContaining('0 of 1 completed') });
  });

  it('stops a model that never finishes', async () => {
    const { run, requests } = setup(Array.from({ length: 9 }, () => call('find_events', {})));

    await expect(run()).resolves.toContain('too many steps');
    expect(requests).toHaveLength(5);
  });
});
