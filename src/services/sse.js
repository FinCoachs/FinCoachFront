/** Extrait le texte d'un événement, au format Laravel AI ou Anthropic natif. */
const readEvent = (event) => {
  if (event.type === 'text_delta') {
    return { text: typeof event.delta === 'string' ? event.delta : event.delta?.text ?? '' };
  }
  if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
    return { text: event.delta.text ?? '' };
  }
  if (event.type === 'error' || event.recoverable === false) return { failed: true };
  return {};
};

/**
 * Lecteur SSE incrémental. Une ligne peut être coupée entre deux morceaux
 * réseau : la fin incomplète est gardée jusqu'au morceau suivant.
 */
export const createSseReader = () => {
  let buffer = '';

  const readLines = (lines) => {
    const result = { text: '', conversationId: null, failed: false };
    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const raw = line.slice(5).trim();
      if (!raw || raw === '[DONE]') continue;
      let event;
      try { event = JSON.parse(raw); } catch { continue; }
      const { text = '', failed = false } = readEvent(event);
      result.text += text;
      result.failed = result.failed || failed;
      result.conversationId = event.conversation_id ?? result.conversationId;
    }
    return result;
  };

  return {
    push(chunk) {
      const lines = (buffer + chunk).split(/\r?\n/);
      buffer = lines.pop();
      return readLines(lines);
    },
    flush() {
      const rest = buffer;
      buffer = '';
      return readLines([rest]);
    },
  };
};
