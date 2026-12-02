// mulberry32: determinista y serializable (el estado es un entero).
export function nextRandom(seed: number): [number, number] {
  let t = (seed + 0x6d2b79f5) | 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  const value = ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  return [value, t];
}

/** Consume un número aleatorio del estado (muta s.rng). */
export function rand(s: { rng: number }): number {
  const [v, next] = nextRandom(s.rng);
  s.rng = next;
  return v;
}

export function pick<T>(s: { rng: number }, arr: readonly T[]): T {
  return arr[Math.floor(rand(s) * arr.length) % arr.length];
}
