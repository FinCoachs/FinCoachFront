import { useEffect, useState } from 'react';

const from = (ms: number) => {
  const now = Date.now();
  return { until: now + ms, now };
};

/** Compte à rebours en secondes, juste même après un passage en arrière-plan. */
export const useCountdown = (initialMs: () => number = () => 0) => {
  const [{ until, now }, setClock] = useState(() => from(initialMs()));
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const running = left > 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setClock((clock) => ({ ...clock, now: Date.now() })), 1000);
    return () => clearInterval(timer);
  }, [running, until]);

  return { left, start: (ms: number) => setClock(from(ms)) };
};
