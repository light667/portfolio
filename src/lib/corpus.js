// The real embedding map of the ARCEP corpus, loaded once and shared.
let promise;
export const loadCorpus = () => {
  promise ??= fetch('/data/arcep-map.json').then((r) => {
    if (!r.ok) throw new Error('map unavailable');
    return r.json();
  });
  return promise;
};

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small deterministic generator, so drawings are the same on every visit.
export const seeded = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
