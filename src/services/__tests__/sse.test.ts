import { createSseReader } from '../sse';

const line = (event: object) => `data: ${JSON.stringify(event)}\n\n`;

test('recompose un événement coupé à n’importe quel endroit', () => {
  const stream =
    line({ type: 'text_delta', delta: 'Bonjour ' }) +
    line({ type: 'text_delta', delta: 'à vous' }) +
    'data: [DONE]\n\n';
  for (let cut = 1; cut < stream.length; cut++) {
    const reader = createSseReader();
    const text =
      reader.push(stream.slice(0, cut)).text + reader.push(stream.slice(cut)).text + reader.flush().text;
    expect(text).toBe('Bonjour à vous');
  }
});

test('lit le format Anthropic, l’identifiant de conversation et les erreurs', () => {
  const reader = createSseReader();
  expect(
    reader.push(line({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'ok' } })).text,
  ).toBe('ok');
  expect(reader.push(line({ type: 'stream_start', conversation_id: 'c1' })).conversationId).toBe('c1');
  expect(reader.push(line({ type: 'error', message: 'x', recoverable: false })).failed).toBe(true);
});

test('traite une dernière ligne sans retour à la ligne', () => {
  const reader = createSseReader();
  reader.push('data: {"type":"text_delta","delta":"fin"}');
  expect(reader.flush().text).toBe('fin');
});
