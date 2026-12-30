import { $ } from "./dom.js";
import { drawMap } from "./map.js";
import { rankByMeaning } from "./ranking.js";
import savedVectors from "./sample-vectors.json" with { type: "json" };
import { sampleQueries, sampleSentences, sampleTexts } from "./samples.js";

const query = sampleQueries[0]!.text;
const vectors = savedVectors.map((values) => new Float32Array(values));
const ranking = rankByMeaning(
  vectors[sampleTexts.indexOf(query)]!,
  vectors.slice(0, sampleSentences.length),
  sampleSentences.length,
);
const best = sampleSentences[ranking[0]!.index]!;

$("#hero-query").textContent = query;
$("#hero-best").textContent = best;
drawMap(
  $<SVGSVGElement>("#map"),
  ranking,
  sampleSentences.length,
  `Ten sentences around the question "${query}". The closest is "${best}".`,
);
