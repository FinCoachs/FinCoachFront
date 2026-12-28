import { API_URL } from '../config';
import { reportUnauthorized } from './api';
import { ExpectedError } from './errors';
import type { Id } from '../types';
import { type SseResult, createSseReader } from './sse';
import { getToken } from './tokenStorage';

const STREAM_TIMEOUT_MS = 120_000;

export class ChatError extends ExpectedError {
  reason: 'http' | 'network' | 'timeout' | 'empty';
  status: number;

  constructor(reason: ChatError['reason'], status = 0) {
    super(reason);
    this.reason = reason;
    this.status = status;
  }
}

type ChatReply = { text: string; conversationId: Id | null };
type ChatRequest = { message: string; conversationId: Id | null; onText: (text: string) => void };
export type ChatStream = { promise: Promise<ChatReply | null>; abort: () => void };

/**
 * Envoie un message au coach et transmet la réponse au fil de l'eau.
 * XMLHttpRequest car Axios n'expose pas la lecture progressive sur React Native.
 *
 * `promise` se résout avec la réponse ou est rejetée avec une ChatError ;
 * après `abort()`, elle se résout avec null.
 */
export const streamChatMessage = ({ message, conversationId, onText }: ChatRequest): ChatStream => {
  const xhr = new XMLHttpRequest();
  let aborted = false;

  const run = async () => {
    const token = await getToken();
    if (aborted) return null;

    return new Promise<ChatReply | null>((resolve, reject) => {
      const reader = createSseReader();
      const state: SseResult = { text: '', conversationId: null, failed: false };
      let read = 0;

      const apply = (result: SseResult) => {
        state.conversationId = result.conversationId ?? state.conversationId;
        state.failed = state.failed || result.failed;
        if (result.text) {
          state.text += result.text;
          onText(state.text);
        }
      };
      const readNew = () => {
        const chunk = xhr.responseText.slice(read);
        read = xhr.responseText.length;
        apply(reader.push(chunk));
      };
      const fail = (reason: ChatError['reason'], status?: number) => reject(new ChatError(reason, status));

      xhr.open('POST', `${API_URL}/chat/messages`);
      xhr.timeout = STREAM_TIMEOUT_MS;
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Accept', 'text/event-stream');

      xhr.onprogress = () => {
        if (xhr.status === 200) readNew();
      };
      xhr.onload = () => {
        if (xhr.status === 401) reportUnauthorized(token);
        if (xhr.status !== 200) {
          fail('http', xhr.status);
          return;
        }
        readNew();
        apply(reader.flush());
        if (state.failed || !state.text) fail('empty', xhr.status);
        else resolve({ text: state.text, conversationId: state.conversationId });
      };
      xhr.onerror = () => fail('network');
      xhr.ontimeout = () => fail('timeout');
      xhr.onabort = () => resolve(null);

      xhr.send(JSON.stringify({ message, conversation_id: conversationId || undefined }));
    });
  };

  return {
    promise: run(),
    abort: () => {
      aborted = true;
      xhr.abort();
    },
  };
};
