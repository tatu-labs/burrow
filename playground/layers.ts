export interface Layer {
  name: string;
  job: string;
  inBurrow: string;
  built: boolean;
}

/** From top to bottom. */
export const layers: readonly Layer[] = [
  { name: "API", job: "Receives inserts and searches, and checks them.", inBurrow: "TypeScript functions. An MCP server is planned.", built: true },
  { name: "Query", job: "Applies filters and returns the best K.", inBurrow: "Returns the best K. It has no filters.", built: true },
  { name: "Index", job: "Avoids comparing every vector.", inBurrow: "Not built. Burrow compares them all.", built: false },
  { name: "Distance math", job: "Says how close two vectors are.", inBurrow: "Cosine similarity and dot product.", built: true },
  { name: "Storage", job: "Keeps vectors, ids and their data.", inBurrow: "In memory only: ids and vectors.", built: true },
  { name: "Durability", job: "Survives a crash, with a log and files on disk.", inBurrow: "Not built. Closing the page clears it.", built: false },
  { name: "Distribution", job: "Splits and copies data across machines.", inBurrow: "Not built. It is one process.", built: false },
];

/** One search, layer by layer. */
export const trace: readonly { layer: string; text: string }[] = [
  { layer: "API", text: "A search arrives with a question and K. The API checks both." },
  { layer: "Query", text: "The query layer starts a search for the best K." },
  { layer: "Index", text: "There is no index to narrow it down, so every vector is a candidate." },
  { layer: "Storage", text: "The vectors are read from memory, one after the other." },
  { layer: "Distance math", text: "Each vector gets a cosine score." },
  { layer: "Query", text: "The scores are sorted. Equal scores are ordered by id." },
  { layer: "API", text: "The best K ids and scores go back as the answer." },
];
