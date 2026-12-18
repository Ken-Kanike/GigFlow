import { AppError } from '@/core/errors/app-error';

import type { AiProvider } from './ai-provider';
import { buildSystemPrompt } from './assistant-prompt';
import type { ChatClient, ChatMessage } from './chat-client';
import { createEventRefs } from './event-refs';
import { EVENT_TOOLS } from './event-tools';
import { runTool, type ToolContext } from './tool-runner';

/** Stops a confused model from using up the free plan in a loop. */
const MAX_ROUNDS = 5;

export interface AssistantRun extends Omit<ToolContext, 'refs'> {
  client: ChatClient;
  provider: AiProvider;
  keys: readonly string[];
  /** Earlier turns and the new question, oldest first. */
  history: readonly { role: 'user' | 'assistant'; content: string }[];
  now: Date;
  userName: string;
  signal: AbortSignal;
}

/** Lets the model call tools until it answers with text. Returns that text. */
export async function runAssistant(run: AssistantRun): Promise<string> {
  const refs = createEventRefs();
  const context: ToolContext = { ...run, refs };
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: buildSystemPrompt(run.actions.getTasks(), refs, run.now, run.userName),
    },
    ...run.history,
  ];

  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const reply = await run.client.complete({
      provider: run.provider,
      keys: run.keys,
      messages,
      tools: EVENT_TOOLS,
      signal: run.signal,
    });
    if (reply.toolCalls.length === 0) return reply.text || 'Done.';

    messages.push({ role: 'toolRequest', raw: reply.raw });
    for (const call of reply.toolCalls) {
      if (run.signal.aborted) throw new AppError('aborted', 'Stopped.');
      const content = await runTool(call, context);
      messages.push({ role: 'toolResult', callId: call.id, content });
    }
  }
  return 'I stopped, because this took too many steps. Check your events, then try a smaller request.';
}
