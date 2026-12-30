import { $ } from "./dom.js";
import { loadModel } from "./embed.js";
import { sampleTexts } from "./samples.js";

// Makes sample-vectors.json with the same model the page uses. Run
// `npm run playground`, open /embed-samples.html and save the file.
const embed = await loadModel(() => {});
const vectors = await embed([...sampleTexts]);
// Five decimals keep the file small. The rankings use three.
const rows = vectors.map((vector) => JSON.stringify(Array.from(vector, (value) => Number(value.toFixed(5)))));
const json = `[\n${rows.join(",\n")}\n]\n`;

const link = $<HTMLAnchorElement>("#download");
link.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
link.hidden = false;
$("#status").textContent = `Done: ${vectors.length} texts.`;
