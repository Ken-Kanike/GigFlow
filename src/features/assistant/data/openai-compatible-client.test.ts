import type { ChatRequest } from '../domain/chat-client';
import { createOpenAiCompatibleClient } from './openai-compatible-client';

const answer = (status: number, body: unknown = {}) => ({
  ok: status < 400,
  status,
  text: async () => JSON.stringify(body),
});
const success = (content: string) => answer(200, { choices: [{ message: { content } }] });

const fetchMock = jest.fn();
const usedKeys = () =>
  fetchMock.mock.calls.map(([, init]) => init.headers.Authorization.replace('Bearer ', ''));
const usedModels = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body).model);

const request = (keys: string[]): ChatRequest => ({
  provider: 'groq',
  keys,
  messages: [{ role: 'user', content: 'Hi' }],
  tools: [],
  signal: new AbortController().signal,
});

describe('createOpenAiCompatibleClient', () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    fetchMock.mockReset();
    globalThis.fetch = fetchMock;
  });
  afterAll(() => {
    globalThis.fetch = realFetch;
  });

  it('moves to the next key at a limit, and skips the used-up key for a minute', async () => {
    let time = 0;
    const client = createOpenAiCompatibleClient(() => time);
    fetchMock.mockResolvedValueOnce(answer(429)).mockResolvedValue(success('Hello'));

    await expect(client.complete(request(['k1', 'k2']))).resolves.toMatchObject({ text: 'Hello' });
    await client.complete(request(['k1', 'k2']));
    time = 61_000;
    await client.complete(request(['k1', 'k2']));

    expect(usedKeys()).toEqual(['k1', 'k2', 'k2', 'k1']);
  });

  it('tries another model when one is unavailable', async () => {
    fetchMock.mockResolvedValueOnce(answer(503)).mockResolvedValue(success('Hello'));

    await createOpenAiCompatibleClient().complete(request(['k1', 'k2']));

    expect(usedKeys()).toEqual(['k1', 'k1']);
    expect(new Set(usedModels()).size).toBe(2);
  });

  it('moves to the next model when one does not answer', async () => {
    jest.useFakeTimers();
    fetchMock
      .mockImplementationOnce(
        (_, { signal }) =>
          new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () => reject(new Error('aborted')));
          }),
      )
      .mockResolvedValue(success('Hello'));
    const reply = createOpenAiCompatibleClient().complete(request(['k1']));
    await jest.advanceTimersByTimeAsync(20_000);
    jest.useRealTimers();

    await expect(reply).resolves.toMatchObject({ text: 'Hello' });
    expect(new Set(usedModels()).size).toBe(2);
  });

  it('explains used-up limits, rejected keys, and connection problems', async () => {
    const complete = () => createOpenAiCompatibleClient().complete(request(['k1']));

    fetchMock.mockResolvedValue(answer(429));
    await expect(complete()).rejects.toMatchObject({ code: 'ai/limit' });
    fetchMock.mockResolvedValue(answer(401));
    await expect(complete()).rejects.toMatchObject({ code: 'ai/invalid-key' });
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(complete()).rejects.toMatchObject({ code: 'ai/network' });
  });

  it('returns tool calls and keeps the provider fields for the next request', async () => {
    const toolCall = {
      id: 'c1',
      type: 'function',
      function: { name: 'find_events', arguments: '{}' },
      extra_content: { google: { thought_signature: 'sig' } },
    };
    fetchMock.mockResolvedValue(
      answer(200, { choices: [{ message: { content: null, tool_calls: [toolCall] } }] }),
    );

    const reply = await createOpenAiCompatibleClient().complete(request(['k1']));

    expect(reply.toolCalls).toEqual([{ id: 'c1', name: 'find_events', arguments: '{}' }]);
    expect(reply.raw).toMatchObject({ tool_calls: [toolCall] });
  });

  it('checks a key without asking a model', async () => {
    const client = createOpenAiCompatibleClient();
    fetchMock.mockResolvedValueOnce(answer(200));
    await expect(client.checkKey('gemini', 'k1')).resolves.toBeUndefined();
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/models$/);

    fetchMock.mockResolvedValueOnce(answer(400, { error: { message: 'API key not valid' } }));
    await expect(client.checkKey('gemini', 'bad')).rejects.toMatchObject({
      code: 'ai/invalid-key',
    });
  });
});
