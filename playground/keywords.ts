// Words too common to say anything about the topic. A short list on purpose,
// so it is easy to see what is ignored.
const COMMON = new Set(
  "a an and are as at be but by do does for from how i in is it me my of on or that the this to was what when where which who why with you your".split(" "),
);

/** The distinct words of a text in lower case, without the common ones. */
function words(text: string): Set<string> {
  const found = text.toLowerCase().replaceAll("’", "'").match(/[\p{L}\p{M}\p{N}]+(?:'[\p{L}\p{M}\p{N}]+)*/gu) ?? [];
  return new Set(found.filter((word) => !COMMON.has(word)));
}

/** Words of the query that also appear, spelled the same, in the text. */
export function sharedWords(query: string, text: string): string[] {
  const inText = words(text);
  return [...words(query)].filter((word) => inText.has(word));
}

/**
 * A plain keyword search to compare with search by meaning: the more query
 * words a text contains, the higher it ranks. Texts sharing none are left out.
 */
export function rankByKeywords(query: string, texts: readonly string[]): { index: number; words: string[] }[] {
  return texts
    .map((text, index) => ({ index, words: sharedWords(query, text) }))
    .filter((match) => match.words.length > 0)
    .sort((a, b) => b.words.length - a.words.length || a.index - b.index);
}
