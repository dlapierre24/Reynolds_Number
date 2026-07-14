const WATER = [
  { c: 0, rho: 999.84, mu: 1.792e-3 },
  { c: 5, rho: 999.96, mu: 1.519e-3 },
  { c: 10, rho: 999.70, mu: 1.307e-3 },
  { c: 15, rho: 999.10, mu: 1.139e-3 },
  { c: 20, rho: 998.21, mu: 1.002e-3 },
  { c: 25, rho: 997.05, mu: 0.890e-3 },
  { c: 30, rho: 995.65, mu: 0.798e-3 },
  { c: 40, rho: 992.22, mu: 0.653e-3 },
  { c: 50, rho: 988.03, mu: 0.547e-3 },
  { c: 60, rho: 983.20, mu: 0.466e-3 },
  { c: 70, rho: 977.76, mu: 0.404e-3 },
  { c: 80, rho: 971.80, mu: 0.354e-3 },
  { c: 90, rho: 965.30, mu: 0.315e-3 },
  { c: 100, rho: 958.35, mu: 0.282e-3 }
];

export function waterProperties(tempC) {
  const t = Math.max(0, Math.min(100, tempC));
  const upperIndex = WATER.findIndex((item) => item.c >= t);
  if (upperIndex <= 0) return WATER[0];
  const upper = WATER[upperIndex];
  const lower = WATER[upperIndex - 1];
  const fraction = (t - lower.c) / (upper.c - lower.c);
  return {
    c: t,
    rho: lower.rho + (upper.rho - lower.rho) * fraction,
    mu: lower.mu + (upper.mu - lower.mu) * fraction
  };
}

export function calculateReynolds({ velocity, diameter, tempC }) {
  const { rho, mu } = waterProperties(tempC);
  return { reynolds: (rho * velocity * diameter) / mu, rho, mu };
}

export function flowRegime(reynolds) {
  if (reynolds < 2300) return { label: 'Laminar', color: '#168AAD', note: 'Smooth, orderly flow' };
  if (reynolds <= 4000) return { label: 'Transitional', color: '#E09F3E', note: 'Flow may shift between states' };
  return { label: 'Turbulent', color: '#D1495B', note: 'Irregular, mixing flow' };
}
