export type SseResult = { text: string; conversationId: string | null; failed: boolean };

type SseEvent = {
  type?: string;
  delta?: string | { type?: string; text?: string };
  recoverable?: boolean;
  conversation_id?: string;
};

/** Extrait le texte d'un événement, au format Laravel AI ou Anthropic natif. */
const readEvent = (event: SseEvent): { text?: string; failed?: boolean } => {
  const { type, delta } = event;
  if (type === 'text_delta') {
    return { text: typeof delta === 'string' ? delta : (delta?.text ?? '') };
  }
  if (type === 'content_block_delta' && typeof delta === 'object' && delta.type === 'text_delta') {
    return { text: delta.text ?? '' };
  }
  if (type === 'error' || event.recoverable === false) return { failed: true };
  return {};
};

/**
 * Lecteur SSE incrémental. Une ligne peut être coupée entre deux morceaux
 * réseau : la fin incomplète est gardée jusqu'au morceau suivant.
 */
export const createSseReader = () => {
  let buffer = '';

  const readLines = (lines: string[]) => {
    const result: SseResult = { text: '', conversationId: null, failed: false };
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const raw = line.slice(5).trim();
      if (!raw || raw === '[DONE]') continue;
      let event: SseEvent;
      try {
        event = JSON.parse(raw);
      } catch {
        continue;
      }
      const { text = '', failed = false } = readEvent(event);
      result.text += text;
      result.failed = result.failed || failed;
      result.conversationId = event.conversation_id ?? result.conversationId;
    }
    return result;
  };

  return {
    push(chunk: string) {
      const lines = (buffer + chunk).split(/\r?\n/);
      buffer = lines.pop() ?? '';
      return readLines(lines);
    },
    flush() {
      const rest = buffer;
      buffer = '';
      return readLines([rest]);
    },
  };
};
