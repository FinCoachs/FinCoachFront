import { useEffect, useState } from 'react';

/** Secondes avant `until`, juste même après un passage en arrière-plan. */
export const useCountdown = (until: number) => {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const running = left > 0;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running, until]);

  return left;
};
