import { $, svgElement } from "./dom.js";
import { rankByKeywords } from "./keywords.js";
import { drawMap } from "./map.js";
import { rankByMeaning } from "./ranking.js";
import savedVectors from "./sample-vectors.json" with { type: "json" };
import { sampleQueries, sampleSentences, sampleTexts } from "./samples.js";

const RESULTS = 5;
const BARS = 48;

const vectorOf = (text: string): Float32Array => new Float32Array(savedVectors[sampleTexts.indexOf(text)]!);
const stored = sampleSentences.map(vectorOf);

/** Draws the first numbers of a text's vector as bars that go up or down. */
function drawBars(selector: string, text: string): void {
  const svg = $<SVGSVGElement>(selector);
  svg.setAttribute("viewBox", `0 0 ${BARS * 10} 80`);
  svg.replaceChildren(
    ...[...vectorOf(text).slice(0, BARS)].map((value, i) => {
      const height = Math.min(38, Math.abs(value) * 260);
      return svgElement("rect", {
        x: i * 10 + 1,
        y: value > 0 ? 40 - height : 40,
        width: 7,
        height,
        class: value > 0 ? "up" : "down",
      });
    }),
  );
}

function show(query: string): void {
  const ranking = rankByMeaning(vectorOf(query), stored, RESULTS);
  const best = sampleSentences[ranking[0]!.index]!;
  const byWords = rankByKeywords(query, sampleSentences)[0];

  $("#by-words").textContent = byWords ? sampleSentences[byWords.index]! : "Nothing. No text shares a word with it.";
  $("#by-meaning").textContent = best;
  $("#question").textContent = query;
  drawBars("#question-bars", query);
  $("#closest").textContent = best;
  drawBars("#found-bars", best);
  drawMap(
    $<SVGSVGElement>("#map"),
    ranking,
    stored.length,
    `Pages around the question "${query}". The closest is "${best}". The list has the scores.`,
  );
  $("#stored").replaceChildren(
    ...ranking.map(({ index, score }, rank) => {
      const item = document.createElement("li");
      item.classList.toggle("best-row", rank === 0);
      const text = document.createElement("span");
      text.textContent = sampleSentences[index]!;
      const value = document.createElement("strong");
      value.textContent = score.toFixed(3);
      item.append(text, value);
      return item;
    }),
  );
  for (const button of document.querySelectorAll("#examples button")) {
    button.setAttribute("aria-pressed", String(button.textContent === query));
  }
}

// The question that goes wrong waits for the step about meaning.
const questions = sampleQueries.filter(({ result }) => result === "right");
for (const { text } of questions) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", () => show(text));
  $("#examples").append(button);
}
show(questions[0]!.text);
