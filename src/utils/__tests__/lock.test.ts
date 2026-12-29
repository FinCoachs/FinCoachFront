import { type Lock, BLOCK_MS, afterFailure, blockLeft, shouldLock, triesLeft } from '../lock';

const NOW = 1_800_000_000_000;
const lock: Lock = {
  hash: 'h',
  salt: 's',
  biometrics: false,
  delayMs: 120_000,
  failures: 0,
  blockedUntil: 0,
};

describe('verrouillage', () => {
  test('cinq codes faux : 30 s d’attente, puis cinq nouveaux essais', () => {
    let state = lock;
    const left = [1, 2, 3, 4].map(() => triesLeft((state = afterFailure(state, NOW))));
    expect(left).toEqual([4, 3, 2, 1]);
    expect(blockLeft(state, NOW)).toBe(0);

    state = afterFailure(state, NOW);
    expect([triesLeft(state), blockLeft(state, NOW), blockLeft(state, NOW + 31_000)]).toEqual([
      5,
      BLOCK_MS,
      0,
    ]);
  });
  test('horloge reculée : l’attente ne dépasse pas 30 s et le code est redemandé', () => {
    expect(blockLeft({ ...lock, blockedUntil: NOW + BLOCK_MS }, NOW - 3_600_000)).toBe(BLOCK_MS);
    expect(shouldLock(lock, NOW, NOW - 1)).toBe(true);
  });
  test('délai en arrière-plan', () => {
    expect([119_000, 120_000].map((ms) => shouldLock(lock, NOW, NOW + ms))).toEqual([false, true]);
    expect(shouldLock({ ...lock, delayMs: 0 }, NOW, NOW)).toBe(true);
  });
});
