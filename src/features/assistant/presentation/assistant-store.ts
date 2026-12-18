import { createStore } from 'zustand/vanilla';

import { AppError, toAppError } from '@/core/errors/app-error';
import type { Task } from '@/features/tasks/domain/task';

import type { ChatClient } from '../domain/chat-client';
import { runAssistant } from '../domain/run-assistant';
import type { AssistantAction, EventActions } from '../domain/tool-runner';
import type { AiConnection } from './ai-settings-store';

const NO_KEY = new AppError('ai/no-key', 'Please enter your API key in Settings > AI keys.');

/** Earlier messages cost tokens on every question, so only the latest ones are sent. */
const HISTORY_LIMIT = 8;

export interface ChatItem {
  id: number;
  role: 'user' | 'assistant' | 'error';
  text: string;
  actions: AssistantAction[];
}

export interface AssistantState {
  items: ChatItem[];
  busy: boolean;
  /** Events that wait for the user to allow their deletion. */
  pendingDelete: readonly Task[] | null;
  send: (text: string) => Promise<void>;
  transcribe: (recordingUri: string) => Promise<string>;
  answerDelete: (allowed: boolean) => void;
  reset: () => void;
}

interface Dependencies {
  client: ChatClient;
  actions: EventActions;
  getConnection: () => Promise<AiConnection | null>;
  getUserName: () => string;
  now?: () => Date;
}

export function createAssistantStore({
  client,
  actions,
  getConnection,
  getUserName,
  now = () => new Date(),
}: Dependencies) {
  let nextId = 1;
  let current: AbortController | null = null;
  let resolveDelete: ((allowed: boolean) => void) | null = null;

  return createStore<AssistantState>()((set, get) => {
    const append = (item: Omit<ChatItem, 'id'>) =>
      set((state) => ({ items: [...state.items, { ...item, id: nextId++ }] }));

    const answerDelete = (allowed: boolean) => {
      const resolve = resolveDelete;
      resolveDelete = null;
      set({ pendingDelete: null });
      resolve?.(allowed);
    };

    return {
      items: [],
      busy: false,
      pendingDelete: null,
      answerDelete,
      reset: () => {
        current?.abort();
        current = null;
        answerDelete(false);
        set({ items: [], busy: false });
      },
      async transcribe(recordingUri) {
        const connection = await getConnection();
        if (!connection) throw NO_KEY;
        const { signal } = new AbortController();
        return client.transcribe({ ...connection, recordingUri, signal });
      },
      async send(text) {
        const question = text.trim();
        if (!question || get().busy) return;

        const run = new AbortController();
        current = run;
        append({ role: 'user', text: question, actions: [] });
        set({ busy: true });

        const done: AssistantAction[] = [];
        const finish = (role: 'assistant' | 'error', answer: string) => {
          // After a reset or sign-out, the answer belongs to a conversation that is gone.
          if (current !== run) return;
          current = null;
          append({ role, text: answer, actions: done });
          set({ busy: false });
        };

        try {
          const connection = await getConnection();
          if (!connection) {
            throw NO_KEY;
          }
          const history = get()
            .items.filter((item) => item.role !== 'error')
            .slice(-HISTORY_LIMIT)
            .map((item) => ({
              role: item.role === 'user' ? ('user' as const) : ('assistant' as const),
              content: item.text,
            }));
          const answer = await runAssistant({
            ...connection,
            client,
            actions,
            history,
            now: now(),
            userName: getUserName(),
            signal: run.signal,
            onAction: (action) => done.push(action),
            confirmDelete: (tasks) =>
              new Promise((resolve) => {
                if (run.signal.aborted) {
                  resolve(false);
                  return;
                }
                resolveDelete = resolve;
                set({ pendingDelete: tasks });
              }),
          });
          finish('assistant', answer);
        } catch (error) {
          finish('error', toAppError(error).message);
        }
      },
    };
  });
}
