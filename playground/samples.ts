/** Invented help center titles, one topic each. */
export const sampleSentences: readonly string[] = [
  "How to reset a forgotten password",
  "Track a package that has not arrived",
  "Get your money back for a damaged item",
  "Change the card used for payments",
  "Close your account for good",
  "Turn off email notifications",
  "Invite a teammate to your workspace",
  "Fix an app that keeps crashing",
  "Download your invoices as PDF files",
  "Talk to a person on the support team",
];

/** Picked after trying about 15 queries with the real model. The last one goes wrong on purpose. */
export const sampleQueries: readonly { text: string; note: string }[] = [
  {
    text: "I can't log in",
    note: "The best match shares no words with the question, so keyword search finds nothing.",
  },
  {
    text: "I want a refund",
    note: 'The best match never says "refund".',
  },
  {
    text: "Can I speak with a human?",
    note: "The right answer is first, but its score is only about 0.30. Compare scores with each other, not with a pass mark.",
  },
  {
    text: "Keep my email notifications on",
    note: "This one goes wrong. The best match does the opposite of what was asked, with the highest score of these four examples. The topic is the same, and the model barely notices on or off.",
  },
];

/** Every text whose vector is saved in sample-vectors.json, in the same order. */
export const sampleTexts: readonly string[] = [
  ...sampleSentences,
  ...sampleQueries.map((query) => query.text),
];
