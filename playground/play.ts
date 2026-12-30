import { concepts } from "./concepts.js";
import { $ } from "./dom.js";
import { createRounds, type Match } from "./game.js";

interface Question {
  text: string;
  choices: readonly string[];
  answer: string;
  why: string;
  page: { href: string; name: string };
  /** The engine's scores, for the questions that it answers. */
  ranking?: Match[];
}

const questions: Question[] = [
  ...concepts.slice(0, 2),
  ...createRounds().map(({ query, choices, ranking, why }) => ({
    text: `Someone types “${query}”. What does the search find?`,
    choices,
    answer: ranking[0]!.sentence,
    why,
    page: { href: "./meaning.html", name: "Meaning" },
    ranking,
  })),
  ...concepts.slice(2),
].map((item) => ("question" in item ? { ...item, text: item.question } : item));

let current = 0;
let missed: Question[] = [];

function scoreRow(sentence: string, score: number, picked: boolean): HTMLLIElement {
  const row = document.createElement("li");
  const text = document.createElement("span");
  text.textContent = picked ? `${sentence} (your pick)` : sentence;
  const value = document.createElement("strong");
  value.textContent = score.toFixed(3);
  const bar = document.createElement("div");
  bar.className = "bar";
  bar.style.setProperty("--score", String(Math.max(0, score)));
  row.append(text, value, bar);
  return row;
}

function answer(picked: string): void {
  const question = questions[current]!;
  const right = picked === question.answer;
  if (!right) missed.push(question);
  $("#choices").toggleAttribute("hidden", true);
  $("#verdict").textContent = `${right ? "Yes" : "Not this time"}: ${question.answer}`;
  $("#why").textContent = question.why;
  $("#scores").replaceChildren(
    ...(question.ranking ?? []).map(({ sentence, score }) => scoreRow(sentence, score, sentence === picked)),
  );
  $("#scores").toggleAttribute("hidden", !question.ranking);
  $("#scale").toggleAttribute("hidden", !question.ranking);
  $("#continue").textContent = current === questions.length - 1 ? "See your result" : "Next question";
  $("#answer").toggleAttribute("hidden", false);
  // The chosen button is gone, so the focus moves to the result.
  $<HTMLElement>("#verdict").focus();
}

function showQuestion(): void {
  const { text, choices } = questions[current]!;
  $("#count").textContent = `Question ${current + 1} of ${questions.length}`;
  const done = $<HTMLProgressElement>("#done");
  done.max = questions.length;
  done.value = current;
  $("#asked").textContent = text;
  $("#choices").replaceChildren(
    ...choices.map((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice;
      button.addEventListener("click", () => answer(choice));
      return button;
    }),
  );
  $("#choices").toggleAttribute("hidden", false);
  $("#answer").toggleAttribute("hidden", true);
}

function showEnd(): void {
  $("#end-title").textContent = `${questions.length - missed.length} of ${questions.length} right`;
  $("#end-text").textContent =
    missed.length === 0
      ? "You know how vector search works, what it costs and where it fails."
      : "These pages explain the ones you missed:";
  const pages = new Map(missed.map(({ page }) => [page.href, page.name]));
  $("#review").replaceChildren(
    ...[...pages].map(([href, name]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = name;
      item.append(link);
      return item;
    }),
  );
  $<HTMLElement>("#end-title").focus();
}

function moveTo(question: number): void {
  current = question;
  const finished = current === questions.length;
  $("#game").toggleAttribute("hidden", finished);
  $("#end").toggleAttribute("hidden", !finished);
  if (finished) {
    showEnd();
    return;
  }
  showQuestion();
  $<HTMLElement>("#choices button").focus();
}

$("#continue").addEventListener("click", () => moveTo(current + 1));
$("#again").addEventListener("click", () => {
  missed = [];
  moveTo(0);
});
showQuestion();
