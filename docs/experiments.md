# The experiments

Retrieval decides what an AI system gets to read before it answers, yet it often feels like a black box. These three pages open it up. They run in the browser on the real engine. To start them, see the [quick start](../README.md#quick-start).

To begin with a short game, [guess what the search finds](https://tatu-labs.github.io/burrow/play.html). New to this? Read [What is a vector database?](vector-databases.md) first.

## Experiment 01: Cosine similarity

![Two vectors, A and B, with an angle between them. Extending B makes it longer but leaves the angle unchanged. Direction is what cosine similarity compares.](images/hero.svg)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/playground-dark.png">
  <img src="images/playground-light.png" alt="The cosine similarity experiment: a guided lesson above draggable vectors A and B on a grid, 42.3 degrees apart. The cards show a dot product of 11, lengths of 4.123 and 3.606, and a cosine similarity of 0.740.">
</picture>

Follow the six-step lesson, or drag either vector and watch what changes. Turning a vector changes the angle; stretching it does not. Cosine similarity depends only on that angle, which is why it is widely used to compare text embeddings.

## Experiment 02: Search

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/search-dark.png">
  <img src="images/search-light.png" alt="The search experiment: eight movies and a taste drawn as arrows, with sliders for action, romance and K. Cosine ranks Hard Landing first. The dot product ranks Double Feature first because its arrow is long.">
</picture>

Set a taste in movies and the engine ranks eight of them. Beside it is the ranking the dot product would give, where long arrows win even when they point elsewhere. The movies and their numbers are invented.

## Experiment 03: Search by meaning

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/meaning-dark.png">
  <img src="images/meaning-light.png" alt="The search by meaning experiment. For the question I can't log in, the best match by meaning is How to reset a forgotten password, with a score of 0.406 and no shared words. The search by words finds nothing.">
</picture>

An AI model turns sentences into vectors, and the same engine ranks them. A plain keyword ranking beside it shows what each kind of search finds or misses. One example goes wrong on purpose: "Keep my email notifications on" finds "Turn off email notifications".

The examples work without a download, because their vectors are saved in the repository. To search your own sentences, press the button on the page:

- It downloads about 30 MB the first time: [Transformers.js](https://github.com/huggingface/transformers.js) 4.4.0 and its runtime from jsDelivr, and the model [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) from Hugging Face. The library and the model use the Apache 2.0 license.
- The model runs in your browser. What you type is not sent anywhere.
- The model works best in English.

The library is not an npm dependency, because installing it would add about 500 MB, most of it for servers. The versions are fixed in [`playground/embed.ts`](../playground/embed.ts).
