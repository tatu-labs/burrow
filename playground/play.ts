import { $ } from "./dom.js";
import { createRounds } from "./game.js";

const rounds = createRounds();
let current = 0;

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
  const { ranking, why } = rounds[current]!;
  const best = ranking[0]!.sentence;
  $("#choices").toggleAttribute("hidden", true);
  $("#verdict").textContent =
    picked === best ? `Yes. It finds "${best}".` : `Not this time. It finds "${best}".`;
  $("#why").textContent = why;
  $("#scores").replaceChildren(
    ...ranking.map(({ sentence, score }) => scoreRow(sentence, score, sentence === picked)),
  );
  $("#continue").textContent = current === rounds.length - 1 ? "Finish" : "Next round";
  $("#answer").toggleAttribute("hidden", false);
  // The chosen button is gone, so the focus moves to the result.
  $<HTMLElement>("#verdict").focus();
}

function showRound(): void {
  const { query, choices } = rounds[current]!;
  $("#count").textContent = `Round ${current + 1} of ${rounds.length}`;
  $("#question").textContent = query;
  $("#choices").replaceChildren(
    ...choices.map((sentence) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = sentence;
      button.addEventListener("click", () => answer(sentence));
      return button;
    }),
  );
  $("#choices").toggleAttribute("hidden", false);
  $("#answer").toggleAttribute("hidden", true);
}

function moveTo(round: number): void {
  current = round;
  const finished = current === rounds.length;
  $("#game").toggleAttribute("hidden", finished);
  $("#end").toggleAttribute("hidden", !finished);
  if (finished) {
    $<HTMLElement>("#end-title").focus();
    return;
  }
  showRound();
  $<HTMLElement>("#choices button").focus();
}

$("#continue").addEventListener("click", () => moveTo(current + 1));
$("#again").addEventListener("click", () => moveTo(0));
showRound();
