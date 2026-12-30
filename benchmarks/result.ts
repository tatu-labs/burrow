/** What one run writes to benchmarks/results. Times are in milliseconds, memory in bytes. */
export interface BenchmarkResult {
  startedAt: string;
  commit: string;
  uncommittedChanges: boolean;
  environment: {
    cpu: string;
    logicalCpus: number;
    memoryBytes: number;
    os: string;
    node: string;
    v8: string;
  };
  settings: {
    seed: number;
    dimension: number;
    k: number;
    warmupQueries: number;
    measuredQueries: number;
    warmupBuilds: number;
    measuredBuilds: number;
  };
  collections: CollectionResult[];
}

export interface CollectionResult {
  size: number;
  buildSamples: number[];
  querySamples: number[];
  memory: { jsHeap: number; arrayBuffers: number };
  /** Adds up every returned score. Equal checksums mean equal results. */
  checksum: number;
}
