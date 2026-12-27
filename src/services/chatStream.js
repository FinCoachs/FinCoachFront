import { API_URL } from '../config';
import { reportUnauthorized } from './api';
import { createSseReader } from './sse';
import { getToken } from './tokenStorage';

const STREAM_TIMEOUT_MS = 120_000;

/**
 * Envoie un message au coach et transmet la réponse au fil de l'eau.
 * XMLHttpRequest car Axios n'expose pas la lecture progressive sur React Native.
 *
 * `promise` se résout avec { text, conversationId } ou est rejetée avec une
 * erreur portant `status` ; après `abort()`, elle se résout avec null.
 */
export const streamChatMessage = ({ message, conversationId, onText }) => {
  const xhr = new XMLHttpRequest();
  let aborted = false;

  const run = async () => {
    const token = await getToken();
    if (aborted) return null;

    return new Promise((resolve, reject) => {
      const reader = createSseReader();
      const state  = { text: '', conversationId: null, failed: false };
      let read = 0;

      const apply = (result) => {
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
      const fail = (reason, status = 0) =>
        reject(Object.assign(new Error(reason), { status, partialText: state.text }));

      xhr.open('POST', `${API_URL}/chat/messages`);
      xhr.timeout = STREAM_TIMEOUT_MS;
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('Accept', 'text/event-stream');

      xhr.onprogress = () => { if (xhr.status === 200) readNew(); };
      xhr.onload = () => {
        if (xhr.status === 401) reportUnauthorized(token);
        if (xhr.status !== 200) { fail('http', xhr.status); return; }
        readNew();
        apply(reader.flush());
        if (state.failed || !state.text) fail('empty', xhr.status);
        else resolve({ text: state.text, conversationId: state.conversationId });
      };
      xhr.onerror   = () => fail('network');
      xhr.ontimeout = () => fail('timeout');
      xhr.onabort   = () => resolve(null);

      xhr.send(JSON.stringify({ message, conversation_id: conversationId || undefined }));
    });
  };

  return {
    promise: run(),
    abort: () => { aborted = true; xhr.abort(); },
  };
};
