import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import { search } from "../src/core/search.js";
import { VectorStore } from "../src/core/vector-store.js";
import { createRandom, randomVectors } from "./random.js";
import type { BenchmarkResult, CollectionResult } from "./result.js";
import { median, percentile } from "./statistics.js";

const SIZES = [1_000, 10_000, 100_000];
const settings = {
  seed: 20261230,
  dimension: 128,
  k: 10,
  warmupQueries: 50,
  measuredQueries: 200,
  warmupBuilds: 3,
  measuredBuilds: 10,
};

function collectGarbage(): void {
  if (!globalThis.gc) throw new Error("Run with node --expose-gc, or use: npm run bench");
  // Twice, because Node frees the memory behind dropped vectors one collection late.
  globalThis.gc();
  globalThis.gc();
}

function build(ids: readonly string[], vectors: readonly Float32Array[]): VectorStore {
  const store = new VectorStore(settings.dimension);
  for (let i = 0; i < vectors.length; i++) store.insert(ids[i]!, vectors[i]!);
  return store;
}

/** Builds a store and drops it. In a function of its own, so nothing keeps the store alive after. */
function timeBuild(ids: readonly string[], vectors: readonly Float32Array[]): number {
  collectGarbage(); // so one build does not pay for the previous store
  const start = performance.now();
  const store = build(ids, vectors);
  const elapsed = performance.now() - start;
  if (store.size !== vectors.length) throw new Error("The store is incomplete");
  return elapsed;
}

function measure(size: number): CollectionResult {
  // All random numbers are made before any clock starts. Each size has its own
  // seeds, so its data does not depend on which sizes ran before it.
  const vectors = randomVectors(createRandom(settings.seed + size), size, settings.dimension);
  const queries = randomVectors(
    createRandom(settings.seed - size),
    settings.warmupQueries + settings.measuredQueries,
    settings.dimension,
  );
  const ids = vectors.map((_, i) => `vector-${i}`);

  const buildSamples: number[] = [];
  for (let i = 0; i < settings.warmupBuilds + settings.measuredBuilds; i++) {
    const elapsed = timeBuild(ids, vectors);
    if (i >= settings.warmupBuilds) buildSamples.push(elapsed);
  }

  // The source vectors exist before and after, so only the store is counted.
  collectGarbage();
  const before = process.memoryUsage();
  const store = build(ids, vectors);
  collectGarbage();
  const after = process.memoryUsage();
  const arrayBuffers = after.arrayBuffers - before.arrayBuffers;
  if (arrayBuffers < size * settings.dimension * Float32Array.BYTES_PER_ELEMENT) {
    throw new Error("Measured less memory than the vectors need");
  }

  const querySamples: number[] = [];
  let checksum = 0;
  queries.forEach((query, i) => {
    const start = performance.now();
    const results = search(store, query, settings.k);
    const elapsed = performance.now() - start;
    // Using every score keeps the engine from skipping work nobody reads.
    if (results.length !== settings.k) throw new Error("Wrong number of results");
    for (const { score } of results) checksum += score;
    if (i >= settings.warmupQueries) querySamples.push(elapsed);
  });

  return {
    size,
    buildSamples,
    querySamples,
    memory: {
      jsHeap: after.heapUsed - before.heapUsed,
      arrayBuffers,
    },
    checksum,
  };
}

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

function describeOs(): string {
  const release = os.release();
  if (os.platform() !== "linux") return `${os.type()} ${release}`;
  const name = /^PRETTY_NAME="(.*)"$/m.exec(readFileSync("/etc/os-release", "utf8"))?.[1] ?? "Linux";
  return `${name}${/microsoft/i.test(release) ? " on WSL2" : ""}, kernel ${release}`;
}

const result: BenchmarkResult = {
  startedAt: new Date().toISOString(),
  commit: git("rev-parse", "HEAD"),
  // Result files do not affect the measurement, so they do not count here.
  uncommittedChanges: git("status", "--porcelain", "--", ".", ":!benchmarks/results") !== "",
  environment: {
    cpu: os.cpus()[0]?.model.trim() ?? "unknown",
    logicalCpus: os.cpus().length,
    memoryBytes: os.totalmem(),
    os: describeOs(),
    node: process.version,
    v8: process.versions.v8,
  },
  settings,
  collections: SIZES.map((size) => {
    const collection = measure(size);
    const { querySamples, buildSamples, memory } = collection;
    console.log(
      `${size} vectors: query median ${median(querySamples).toFixed(2)} ms, ` +
        `p95 ${percentile(querySamples, 95).toFixed(2)} ms, ` +
        `build median ${median(buildSamples).toFixed(2)} ms, ` +
        `memory ${((memory.jsHeap + memory.arrayBuffers) / 1e6).toFixed(1)} MB`,
    );
    return collection;
  }),
};

mkdirSync("benchmarks/results", { recursive: true });
const file = `benchmarks/results/${result.startedAt.replace(/\.\d+Z$/, "Z").replaceAll(":", "-")}.json`;
writeFileSync(file, `${JSON.stringify(result, null, 2)}\n`);
console.log(`Saved ${file}`);
