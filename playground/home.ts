import { $ } from "./dom.js";
import { drawMap } from "./map.js";
import { dig, rounds } from "./rounds.js";
import { sampleSentences } from "./samples.js";

const field = $<HTMLElement>("#field");
const tatu = $<HTMLElement>("#tatu");
const says = $<HTMLElement>("#says");
const next = $<HTMLButtonElement>("#next");
const mapPart = $<HTMLElement>("#how");
const end = $<HTMLElement>("#end");

const buttons = (): HTMLButtonElement[] => [...field.querySelectorAll("button")];

/** Shows text where the parts between * are strong. */
function say(text: string): void {
  says.replaceChildren(
    ...text.split("*").map((part, i) => {
      if (i % 2 === 0) return document.createTextNode(part);
      const strong = document.createElement("strong");
      strong.textContent = part;
      return strong;
    }),
  );
}

/** Moves the Tatu to a burrow, or back to its place when there is none. */
function runTo(burrow?: HTMLElement): void {
  if (!burrow) {
    tatu.style.transform = "";
    return;
  }
  const hole = burrow.querySelector(".hole")!.getBoundingClientRect();
  // The place where the Tatu stands does not move, so it can be measured during the run.
  const from = tatu.parentElement!.getBoundingClientRect();
  const x = hole.left + hole.width / 2 - from.left - from.width / 2;
  const y = hole.top + hole.height / 2 - from.bottom;
  tatu.style.transform = `translate(${x}px, ${y}px)`;
}

function start(number: number): void {
  const round = rounds[number]!;
  $("#round").textContent = `Question ${number + 1} of ${rounds.length}. Pick the result you expect.`;
  $("#asked").textContent = round.query;
  say(number === 0 ? "*Pick one*, then compare it with the result of the search engine." : "*Which one should the search return?*");
  next.hidden = true;
  runTo();
  field.replaceChildren(
    ...round.burrows.map((index) => {
      const button = document.createElement("button");
      button.type = "button";
      const hole = document.createElement("span");
      hole.className = "hole";
      const label = document.createElement("span");
      label.textContent = sampleSentences[index]!;
      const tag = document.createElement("small");
      button.append(hole, label, tag);
      button.addEventListener("click", () => answer(number, index));
      return button;
    }),
  );
}

function answer(number: number, picked: number): void {
  const round = rounds[number]!;
  const ranking = dig(round);
  const found = ranking[0]!.index;
  buttons().forEach((button, i) => {
    const index = round.burrows[i]!;
    button.disabled = true;
    button.classList.toggle("dug", index === found);
    const score = ranking.find((match) => match.index === index)!.score.toFixed(2);
    button.querySelector("small")!.textContent = `score ${score}${index === picked ? " · your pick" : ""}`;
  });
  const same = picked === found;
  if (number === 0) {
    say(`${same ? "The search agrees with you." : "The search picked another one."} The question and that result *don't share a single word*, but they have the highest similarity score.`);
    next.textContent = "How does it work?";
  } else {
    say("The person wants notifications *on*, and the search returned how to turn them *off*. None of these is a right answer, but a search like this always returns the closest one.");
    next.textContent = "Why did it fail?";
  }
  next.hidden = false;
  // Last, because the text above changes the height of the page.
  $("#game .tatu-says").scrollIntoView({ block: "nearest" });
  runTo(field.querySelector<HTMLElement>(".dug")!);
  next.onclick = () => (number === 0 ? explain() : finish());
}

/** Shows a part of the page that was hidden, and takes the reader to it. */
function reveal(part: HTMLElement): void {
  part.hidden = false;
  part.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
  part.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

function explain(): void {
  const round = rounds[0]!;
  const ranking = dig(round);
  drawMap(
    $<SVGSVGElement>("#map"),
    ranking,
    ranking.length,
    `The question "${round.query}" in the center. The closest sentence is "${sampleSentences[ranking[0]!.index]}".`,
  );
  $("#legend").replaceChildren(
    ...ranking.map(({ index }) => {
      const item = document.createElement("li");
      item.textContent = sampleSentences[index]!;
      return item;
    }),
  );
  reveal(mapPart);
}

function finish(): void {
  reveal(end);
}

$("#trick").addEventListener("click", () => {
  start(1);
  $("#game").scrollIntoView({ block: "start" });
  buttons()[0]!.focus({ preventScroll: true });
});

addEventListener("resize", () => {
  const dug = field.querySelector<HTMLElement>(".dug");
  if (dug) runTo(dug);
});

start(0);
