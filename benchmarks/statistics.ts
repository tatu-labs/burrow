const ascending = (samples: readonly number[]) => samples.toSorted((a, b) => a - b);

export function median(samples: readonly number[]): number {
  const sorted = ascending(samples);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/** Nearest-rank percentile: always one of the samples, never an average of two. */
export function percentile(samples: readonly number[], percent: number): number {
  const sorted = ascending(samples);
  return sorted[Math.ceil((percent / 100) * sorted.length) - 1]!;
}
