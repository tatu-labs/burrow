import { readdirSync, readFileSync } from "node:fs";
import type { BenchmarkResult, CollectionResult } from "./result.js";
import { median, percentile } from "./statistics.js";

// Prints one Markdown table from every saved run: the median run, then the
// lowest and highest run in brackets.

const folder = "benchmarks/results";
const runs = readdirSync(folder)
  .filter((name) => name.endsWith(".json"))
  .map((name): BenchmarkResult => JSON.parse(readFileSync(`${folder}/${name}`, "utf8")));
if (runs.length === 0) throw new Error("No results yet. Run: npm run bench");

const setups = new Set(
  runs.map((run) => JSON.stringify([run.commit, run.uncommittedChanges, run.environment, run.settings])),
);
if (setups.size > 1) throw new Error("These runs used different code, settings or machines");

const measures: [string, (collection: CollectionResult) => number][] = [
  ["Query, median (ms)", (c) => median(c.querySamples)],
  ["Query, p95 (ms)", (c) => percentile(c.querySamples, 95)],
  ["Build, median (ms)", (c) => median(c.buildSamples)],
  ["Memory (MB)", (c) => (c.memory.jsHeap + c.memory.arrayBuffers) / 1e6],
];

console.log(`| Vectors | ${measures.map(([name]) => name).join(" | ")} |`);
console.log(`| ---: |${" ---: |".repeat(measures.length)}`);
for (const { size } of runs[0]!.collections) {
  const collections = runs.map((run) => run.collections.find((c) => c.size === size)!);
  if (new Set(collections.map((c) => c.checksum)).size > 1) throw new Error("The runs found different results");
  const cells = measures.map(([, measure]) => {
    const values = collections.map(measure);
    const text = (value: number) => value.toPrecision(3);
    return `${text(median(values))} (${text(Math.min(...values))} to ${text(Math.max(...values))})`;
  });
  console.log(`| ${size.toLocaleString("en")} | ${cells.join(" | ")} |`);
}
console.log(`\n${runs.length} runs at commit ${runs[0]!.commit.slice(0, 7)}`);
