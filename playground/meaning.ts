import { $ } from "./dom.js";
import { loadModel, type Embed } from "./embed.js";
import { rankByKeywords, sharedWords } from "./keywords.js";
import { drawMap } from "./map.js";
import { MAX_DOTS } from "./place.js";
import { parseSentences, rankByMeaning } from "./ranking.js";
import savedVectors from "./sample-vectors.json" with { type: "json" };
import { sampleQueries, sampleSentences, sampleTexts } from "./samples.js";

const RESULTS = 5;

const queryInput = $<HTMLInputElement>("#query");
const sentencesInput = $<HTMLTextAreaElement>("#sentences");
const submit = $<HTMLButtonElement>("#submit");
const load = $<HTMLButtonElement>("#load");
const progress = $<HTMLProgressElement>("#progress");
const status = $("#status");
const downloadStatus = $("#download-status");

// Every vector made so far, by text. It starts with the saved samples, so the
// page works before the model is downloaded, or without it.
const vectors = new Map<string, Float32Array>(
  sampleTexts.map((text, i) => [text, new Float32Array(savedVectors[i] ?? [])]),
);
let embed: Embed | null = null;

// ---------- Showing results ----------

function resultItem(sentence: string, score: number, best: boolean): HTMLLIElement {
  const item = document.createElement("li");
  item.classList.toggle("best-row", best);
  const title = document.createElement("span");
  title.textContent = sentence;
  const value = document.createElement("strong");
  value.textContent = score.toFixed(3);
  item.append(title, value);
  return item;
}

function show(query: string, sentences: string[]): void {
  const queryVector = vectors.get(query)!;
  const sentenceVectors = sentences.map((sentence) => vectors.get(sentence)!);
  const ranking = rankByMeaning(queryVector, sentenceVectors, MAX_DOTS);
  const best = sentences[ranking[0]!.index]!;

  // The notes describe the example sentences, so they are only true for those.
  const unchanged = sentences.join("\n") === sampleSentences.join("\n");
  const example = unchanged ? sampleQueries.find(({ text }) => text === query) : undefined;
  $<HTMLElement>("#best").dataset["result"] = example?.result ?? "unknown";
  $("#verdict").textContent = { right: "Right match", wrong: "Wrong match", unknown: "Closest match" }[
    example?.result ?? "unknown"
  ];
  $("#best-text").textContent = best;
  $("#reading").textContent = example?.note ?? "";

  drawMap(
    $<SVGSVGElement>("#map"),
    ranking,
    sentences.length,
    `Sentences around the question "${query}". The closest is "${best}". The list has the scores.`,
  );
  for (const button of document.querySelectorAll("#examples button")) {
    button.setAttribute("aria-pressed", String(button.textContent === query));
  }
  $("#by-meaning").replaceChildren(
    ...ranking
      .slice(0, RESULTS)
      .map(({ index, score }, rank) => resultItem(sentences[index]!, score, rank === 0)),
  );

  const words = sharedWords(query, best);
  const byWords = rankByKeywords(query, sentences)[0];
  $("#by-words").textContent = !byWords
    ? "finds nothing, because no sentence shares a word with the question."
    : byWords.index === ranking[0]!.index
      ? `finds the same sentence, through: ${words.join(", ")}.`
      : `finds "${sentences[byWords.index]!}", through: ${byWords.words.join(", ")}.`;
}

// ---------- Searching ----------

let busy = false;

async function run(): Promise<void> {
  if (busy) return;
  const query = queryInput.value.trim();
  const sentences = parseSentences(sentencesInput.value);
  if (query === "" || sentences.length === 0) {
    status.textContent = "Type a question and at least one sentence.";
    return;
  }
  busy = true;
  submit.disabled = true;
  try {
    const missing = [...new Set([query, ...sentences])].filter((text) => !vectors.has(text));
    if (missing.length > 0) {
      // Without the model the fields cannot be edited, so nothing is missing then.
      if (!embed) throw new Error("The model is not loaded");
      status.textContent = "Turning the text into numbers…";
      const made = await embed(missing);
      missing.forEach((text, i) => vectors.set(text, made[i]!));
    }
    show(query, sentences);
    status.textContent = "";
  } catch (error) {
    console.error(error);
    status.textContent = "The search failed. The results shown are from the last search that worked.";
  } finally {
    busy = false;
    submit.disabled = false;
  }
}

// ---------- Loading the model ----------

async function downloadModel(): Promise<void> {
  load.disabled = true;
  progress.hidden = false;
  progress.removeAttribute("value");
  downloadStatus.textContent = "Downloading…";
  try {
    embed = await loadModel((loaded, total) => {
      progress.value = loaded / total;
      const megabytes = (bytes: number) => Math.round(bytes / 1e6);
      downloadStatus.textContent =
        loaded < total
          ? `Downloading the model: ${megabytes(loaded)} of ${megabytes(total)} MB`
          : "Starting the model…";
    });
    $("#download").toggleAttribute("hidden", true);
    $("#ready").toggleAttribute("hidden", false);
    submit.hidden = false;
    queryInput.readOnly = false;
    sentencesInput.readOnly = false;
    status.textContent = "Ready. Change the question or the sentences, then press Search.";
    queryInput.focus();
  } catch (error) {
    console.error(error);
    progress.hidden = true;
    // The library remembers a failed download, so only a fresh page can retry.
    load.disabled = false;
    load.textContent = "Reload the page";
    load.addEventListener("click", () => location.reload(), { once: true });
    downloadStatus.textContent =
      "The download failed. Check your internet connection, reload the page and try again. The examples still work without it.";
  }
}

for (const { text } of sampleQueries) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.addEventListener("click", () => {
    if (busy) return;
    queryInput.value = text;
    void run();
  });
  $("#examples").append(button);
}
$("#form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (embed) void run();
});
load.addEventListener("click", () => void downloadModel(), { once: true });

sentencesInput.value = sampleSentences.join("\n");
queryInput.value = sampleQueries[0]!.text;
void run();
