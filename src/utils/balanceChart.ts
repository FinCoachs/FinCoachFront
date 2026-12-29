const STEPS = [1, 2, 2.5, 5, 10];

/** Plus petit pas « rond » (1, 2, 2,5 ou 5 fois une puissance de dix) au moins égal à `min`. */
const niceStep = (min: number, steps = STEPS) => {
  const power = 10 ** Math.floor(Math.log10(Math.max(min, 1)));
  return (steps.find((s) => s * power >= min) ?? 10) * power;
};

/** Axe de trois graduations rondes qui contient tous les points. */
export const chartScale = (points: number[]) => {
  const low = Math.min(...points);
  const high = Math.max(...points);
  let step = niceStep((high - low) / 2);
  let min = Math.floor(low / step) * step;
  // Le départ arrondi vers le bas peut laisser le plus haut point dehors
  while (min + 2 * step < high) {
    step = niceStep(step * 1.01);
    min = Math.floor(low / step) * step;
  }
  return { min, max: min + 2 * step, ticks: [min + 2 * step, min + step, min] };
};

const BAR_STEPS = [1, 2, 2.5, 3, 4, 5, 10];

/** Trois graduations rondes à partir de zéro, de haut en bas. */
export const barTicks = (values: number[]) => {
  const step = niceStep(Math.max(...values, 1000) / 2, BAR_STEPS);
  return [2 * step, step, 0];
};

/** Tracé SVG des points dans un carré de 100 par 100. */
export const linePath = (points: number[], { min, max }: { min: number; max: number }) =>
  points
    .map((value, i) => {
      const x = points.length > 1 ? (i / (points.length - 1)) * 100 : 100;
      const y = 100 - ((value - min) / (max - min)) * 100;
      return `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join('');
