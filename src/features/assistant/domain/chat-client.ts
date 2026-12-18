import type { AiProvider } from './ai-provider';

export interface ToolCall {
  id: string;
  name: string;
  /** JSON text written by the model. Validate it before use. */
  arguments: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: object;
}

export interface AssistantReply {
  text: string;
  toolCalls: ToolCall[];
  /** The provider's own message. It must go back unchanged, because Gemini signs tool calls. */
  raw: unknown;
}

export type ChatMessage =
  | { role: 'system' | 'user' | 'assistant'; content: string }
  | { role: 'toolRequest'; raw: unknown }
  | { role: 'toolResult'; callId: string; content: string };

export interface ChatRequest {
  provider: AiProvider;
  keys: readonly string[];
  messages: readonly ChatMessage[];
  tools: readonly ToolDefinition[];
  signal: AbortSignal;
}

export interface TranscriptionRequest {
  provider: AiProvider;
  keys: readonly string[];
  /** Address of the recording on this device. */
  recordingUri: string;
  signal: AbortSignal;
}

export interface ChatClient {
  complete(request: ChatRequest): Promise<AssistantReply>;
  /** Returns the spoken words, or an empty string when nobody speaks. */
  transcribe(request: TranscriptionRequest): Promise<string>;
  /** Resolves when the provider accepts the key, and throws a readable error when it does not. */
  checkKey(provider: AiProvider, key: string): Promise<void>;
}
