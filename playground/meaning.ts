import { $ } from "./dom.js";
import { loadModel, type Embed } from "./embed.js";
import { rankByKeywords, sharedWords } from "./keywords.js";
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

function resultItem(sentence: string, detail: string, score?: number): HTMLLIElement {
  const item = document.createElement("li");
  if (score !== undefined) {
    const value = document.createElement("strong");
    value.textContent = score.toFixed(3);
    item.append(value);
  }
  const title = document.createElement("span");
  title.textContent = sentence;
  const small = document.createElement("small");
  small.textContent = detail;
  item.append(title, small);
  return item;
}

const describe = (words: string[]) =>
  words.length > 0 ? `Shared words: ${words.join(", ")}` : "No shared words";

function show(query: string, sentences: string[]): void {
  const queryVector = vectors.get(query)!;
  const sentenceVectors = sentences.map((sentence) => vectors.get(sentence)!);
  $("#by-meaning").replaceChildren(
    ...rankByMeaning(queryVector, sentenceVectors, RESULTS).map(({ index, score }) =>
      resultItem(sentences[index]!, describe(sharedWords(query, sentences[index]!)), score),
    ),
  );
  const byWords = rankByKeywords(query, sentences).slice(0, RESULTS);
  $("#by-words").replaceChildren(
    ...byWords.map(({ index, words }) => resultItem(sentences[index]!, describe(words))),
  );
  $("#no-words").toggleAttribute("hidden", byWords.length > 0);

  // The notes describe the example sentences, so they are only true for those.
  const unchanged = sentences.join("\n") === sampleSentences.join("\n");
  const example = unchanged && sampleQueries.find(({ text }) => text === query);
  $("#reading").textContent = example ? example.note : "";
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
    $("#own").toggleAttribute("hidden", true);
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
