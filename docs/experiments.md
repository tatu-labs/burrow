# The learning path

Retrieval decides what an AI system gets to read before it answers, yet it often feels like a black box. [The website](https://tatu-labs.github.io/burrow/) opens it up in seven steps. Each one starts with what you already know, adds one idea and gives you something to try. The math comes last, for those who want it. Then you build it yourself and take a quiz. The examples run in the browser on the real engine. To start it on your computer, see the [quick start](../README.md#quick-start).

## Step 1: What is a vector database?

The page starts with a reason to care: for "I'm allergic to peanuts", the search ranks "Peanut butter cookies" first and "Nut-free cookies" third. Next come what a database is and how a vector database differs from a relational one, in an animation. Then you pick a help center question and follow it: keyword search against search by meaning, the numbers behind each text, and the closest pages. It ends with why AI chatbots look things up this way before they answer.

The peanut scores were measured once, on 2026-12-30, with the compressed (q8) all-MiniLM-L6-v2 model from [`playground/embed.ts`](../playground/embed.ts), and six texts: Peanut butter cookies 0.527, Peanut noodles 0.497, Nut-free cookies 0.490, Chocolate cake 0.231, Tomato soup 0.155, Grilled chicken salad 0.149.

## Step 2: Two arrows

![Two vectors, A and B, with an angle between them. Extending B makes it longer but leaves the angle unchanged. Direction is what cosine similarity compares.](images/hero.svg)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/playground-dark.png">
  <img src="images/playground-light.png" alt="The cosine similarity experiment: a guided lesson above draggable vectors A and B on a grid, 42.3 degrees apart. The cards show a dot product of 11, lengths of 4.123 and 3.606, and a cosine similarity of 0.740.">
</picture>

Two arrows stand for your taste in movies and a friend's. Drag them to find your twin and your opposite. The math, with a guided lesson, opens below. Turning a vector changes the angle; stretching it does not. Cosine similarity depends only on that angle, which is why it is widely used to compare text embeddings.

## Step 3: Ranking

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/search-dark.png">
  <img src="images/search-light.png" alt="The search experiment: eight movies and a taste drawn as arrows, with sliders for action, romance and K. Cosine ranks Hard Landing first. The dot product ranks Double Feature first because its arrow is long.">
</picture>

Set a taste in movies and the engine ranks eight of them. The math section below also shows the ranking the dot product would give, where long arrows win even when they point elsewhere. The movies and their numbers are invented.

## Step 4: Meaning

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/meaning-dark.png">
  <img src="images/meaning-light.png" alt="A map with the question in the center and ten sentences around it. For Keep my email notifications on, the closest is Turn off email notifications, with a score of 0.803, marked as a wrong match. A list shows the five best scores.">
</picture>

An AI model turns sentences into vectors, and the same engine ranks them. On the map, a sentence closer to the center is more similar to the question. Only that distance has a meaning, not the side. Below the scores, the page says what a plain keyword search would find. One example goes wrong on purpose: "Keep my email notifications on" finds "Turn off email notifications".

The examples work without a download, because their vectors are saved in the repository. To search your own sentences, press the button on the page:

- It downloads about 30 MB the first time: [Transformers.js](https://github.com/huggingface/transformers.js) 4.4.0 and its runtime from jsDelivr, and the model [all-MiniLM-L6-v2](https://huggingface.co/Xenova/all-MiniLM-L6-v2) from Hugging Face. The library and the model use the Apache 2.0 license.
- The model runs in your browser. What you type is not sent anywhere.
- The model works best in English.

The library is not an npm dependency, because installing it would add about 500 MB, most of it for servers. The versions are fixed in [`playground/embed.ts`](../playground/embed.ts).

## Step 5: Inside a database

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/inside-dark.png">
  <img src="images/inside-light.png" alt="Seven layers of a vector database drawn as a stack, with a list beside them. API, query, distance math and storage are filled. Index, durability and distribution are dashed, because Burrow does not have them.">
</picture>

Choose one of the seven layers, or follow a search through them. Below are the measured cost of exact search, what an index gives up, and the architecture.

## Step 6: Build it

Write the dot product, the length, cosine similarity and the search, in JavaScript. Each check compares the answer with the real engine. When all four pass, the page searches the movies with your code.

The code runs in a [web worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API) in your browser, so an endless loop is stopped after two seconds. Nothing is sent anywhere, and your work is saved in the browser.

## Step 7: Quiz

Six questions about the path. In three of them you guess what the search finds, and the real engine gives the answer. At the end, the page links to the steps that explain what you missed.
