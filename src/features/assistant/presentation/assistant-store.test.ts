import type { Task } from '@/features/tasks/domain/task';

import type { AssistantReply, ChatClient } from '../domain/chat-client';
import { createAssistantStore } from './assistant-store';

const parcel: Task = {
  id: 't1',
  title: 'Parcel',
  description: '',
  dueDate: '2026-12-16',
  startTime: '10:30',
  endTime: '11:30',
  priority: 'medium',
  completed: false,
};
const text = (value: string): AssistantReply => ({ text: value, toolCalls: [], raw: {} });
const deleteCall: AssistantReply = {
  text: '',
  toolCalls: [{ id: 'c1', name: 'delete_events', arguments: '{"refs":["e1"]}' }],
  raw: {},
};
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function setup(hasKey = true) {
  const complete = jest.fn<Promise<AssistantReply>, Parameters<ChatClient['complete']>>();
  const remove = jest.fn().mockResolvedValue(undefined);
  const store = createAssistantStore({
    client: { complete, transcribe: async () => 'spoken words', checkKey: async () => undefined },
    actions: {
      getTasks: () => [parcel],
      create: async () => undefined,
      update: async () => undefined,
      setCompleted: async () => undefined,
      remove,
    },
    getConnection: async () => (hasKey ? { provider: 'groq', keys: ['key'] } : null),
    getUserName: () => 'Ana',
    now: () => new Date(2026, 11, 15),
  });
  return { store, complete, remove };
}

describe('createAssistantStore', () => {
  it('asks for an API key when there is none', async () => {
    const { store, complete } = setup(false);
    await store.getState().send('Hi');

    expect(complete).not.toHaveBeenCalled();
    expect(store.getState().items.at(-1)).toMatchObject({
      role: 'error',
      text: expect.stringContaining('Please enter your API key'),
    });
    expect(store.getState().busy).toBe(false);
  });

  it('ignores empty messages and a second message while it works', async () => {
    const { store, complete } = setup();
    complete.mockResolvedValue(text('Hello Ana'));
    await store.getState().send('   ');
    const first = store.getState().send('Hi');
    await store.getState().send('Hi again');
    await first;

    expect(store.getState().items.map((item) => item.text)).toEqual(['Hi', 'Hello Ana']);
  });

  it('waits for the user before it deletes, and shows what it deleted', async () => {
    const { store, complete, remove } = setup();
    complete.mockResolvedValueOnce(deleteCall).mockResolvedValueOnce(text('Deleted.'));
    const sending = store.getState().send('Delete the parcel');
    await flush();

    expect(store.getState().pendingDelete).toEqual([parcel]);
    expect(remove).not.toHaveBeenCalled();

    store.getState().answerDelete(true);
    await sending;
    expect(remove).toHaveBeenCalledWith('t1');
    expect(store.getState().pendingDelete).toBeNull();
    expect(store.getState().items.at(-1)?.actions).toMatchObject([{ kind: 'deleted' }]);
  });

  it('drops the conversation and any open question on sign-out', async () => {
    const { store, complete, remove } = setup();
    complete.mockResolvedValue(deleteCall);
    const sending = store.getState().send('Delete the parcel');
    await flush();
    store.getState().reset();
    await sending;

    expect(remove).not.toHaveBeenCalled();
    expect(store.getState()).toMatchObject({ items: [], busy: false, pendingDelete: null });
  });
});
