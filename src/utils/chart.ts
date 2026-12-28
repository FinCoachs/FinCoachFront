import { signedAmount } from '../constants/transactions';
import type { Transaction } from '../types';
import { addDays, toApiDate } from './date';

/** Solde net cumulé jour par jour sur les `days` derniers jours. */
export const dailyRunningNet = (transactions: Transaction[], days: number, now = new Date()) => {
  const netByDay = new Map<string, number>();
  transactions.forEach((t) => {
    const key = toApiDate(t.date);
    netByDay.set(key, (netByDay.get(key) ?? 0) + signedAmount(t));
  });
  let total = 0;
  return Array.from({ length: days }, (_, i) => {
    total += netByDay.get(toApiDate(addDays(now, i - days + 1))) ?? 0;
    return total;
  });
};

/** Tracés SVG { line, area } d'une courbe lissée. Une série constante donne une ligne droite. */
export const buildTrendPath = (values: number[], width: number, height: number) => {
  const min   = Math.min(0, ...values);
  const max   = Math.max(0, ...values);
  const range = max - min || 1;
  const pad   = height * 0.12;
  const f     = (n: number) => n.toFixed(1);
  const points = values.map((v, i) => ({
    x: (i / (values.length - 1)) * width,
    y: height - pad - ((v - min) / range) * (height - 2 * pad),
  }));

  const line = points.reduce((path, p, i) => {
    if (i === 0) return `M${f(p.x)} ${f(p.y)}`;
    const prev = points[i - 1];
    const dx   = (p.x - prev.x) * 0.4;
    return `${path} C${f(prev.x + dx)} ${f(prev.y)},${f(p.x - dx)} ${f(p.y)},${f(p.x)} ${f(p.y)}`;
  }, '');
  return { line, area: `${line} V${height} H0 Z` };
};

const polar = (center: number, radius: number, degrees: number) => {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return `${(center + radius * Math.cos(rad)).toFixed(2)} ${(center + radius * Math.sin(rad)).toFixed(2)}`;
};

/** Secteur d'anneau entre deux angles, en degrés à partir du haut. */
export const donutSegment = (
  start: number,
  end: number,
  { center, outer, inner }: { center: number; outer: number; inner: number },
) => {
  const stop  = Math.min(end, start + 359.9); // un arc de 360° serait vide
  const large = stop - start > 180 ? 1 : 0;
  return [
    `M ${polar(center, outer, start)}`,
    `A ${outer} ${outer} 0 ${large} 1 ${polar(center, outer, stop)}`,
    `L ${polar(center, inner, stop)}`,
    `A ${inner} ${inner} 0 ${large} 0 ${polar(center, inner, start)}`,
    'Z',
  ].join(' ');
};
