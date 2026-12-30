# What is a vector database?

This page explains the idea step by step, with research papers for the main claims. It separates three kinds of statement: what a paper reports, what Burrow measured, and what is still only a hypothesis.

## Short answer

A vector database stores vectors with their data and finds the ones nearest to a query vector. The surrounding database work, such as filtering, saving to disk and serving many users, is what makes it more than a search function. A survey by Pan, Wang and Li [1] describes these systems and their main difficulties.

Burrow is not a vector database. It is the exact search at the center of one.

## Where it is used

Vector search answers one question: what is most similar to this?

| Use | What is compared | Published example |
| --- | --- | --- |
| Search | A question and documents | Facebook Search [19] |
| Recommendations | What a person liked and other items | Pinterest [20] |
| Giving a language model the right text | A question and pieces of documents | Retrieval-augmented generation [10] |

These papers show vector search in use. They do not show that a separate vector database is needed: Facebook added it to a search system that it already had [19].

It is the wrong tool for exact matches, such as an order number, a price or a date. A normal database does that better.

## 1. From text to vectors

The idea is old. In 1975, Salton, Wong and Yang described documents as vectors, so that similar documents could be found by comparing them [2]. Their vectors were based on the words in each document.

Today the vectors, called embeddings, usually come from a neural network. Sentence-BERT [3] trained a network so that sentences can be compared with cosine similarity. Each sentence is processed once, and after that only vectors are compared. The authors report that finding the most similar pair among 10,000 sentences fell from about 65 hours with BERT to about 5 seconds.

Burrow's third experiment uses [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), which gives 384 numbers per text. It was trained on pairs of sentences that belong together, to pick the true partner from a group of others. "Near" therefore means "similar according to that training", not "true" or "correct".

## 2. The search problem

Given a set of `n` vectors with `d` numbers each, a query `q` and a number `k`, find the `k` vectors with the highest similarity to `q`. Burrow uses cosine similarity:

```math
\cos(q, x) = \frac{q \cdot x}{\lVert q \rVert \, \lVert x \rVert}
```

If all vectors have length 1, the dot product and cosine similarity are equal. Euclidean distance then gives the same order too, because $\lVert q - x \rVert^2 = 2 - 2\cos(q, x)$.

**Exact search** compares `q` with every vector. The work grows with `n × d`. It never misses a match, which also makes it the reference for judging faster methods.

In [Burrow's benchmark](benchmark-methodology.md), 10 times more vectors made a search 10.9 to 11.5 times slower, from 1.70 ms for 1,000 vectors to 214 ms for 100,000. That is one computer and one implementation, not a general result.

## 3. Why use an index?

An index avoids comparing the query with everything. The price is that it can miss some true neighbors, so this is called approximate nearest neighbor search. The usual quality measure is recall:

```math
\text{recall@}k = \frac{\text{true top } k \text{ results that were found}}{k}
```

If an index finds 9 of the 10 true nearest vectors, recall@10 is 0.9. A speed without its recall says little, which is why ANN-Benchmarks [4] measures both.

| Family | Main idea | Paper |
| --- | --- | --- |
| Hashing | Put vectors that are probably near into the same bucket | Indyk and Motwani, 1998 [5] |
| Compression | Store a short code for each vector and compare the codes | Jégou, Douze and Schmid, 2011 [6] |
| Graph in memory | Link near vectors, then walk from one to the next toward the query | Malkov and Yashunin, HNSW [7] |
| Graph on an SSD | Keep most of the graph on disk, to use less memory | Subramanya and others, DiskANN, 2019 [8] |

HNSW builds several layers. The top layers have few vectors and allow long jumps, and the bottom layer has all of them. The authors argue that search time grows about logarithmically with the size of the collection, and their tests on low-dimensional data agree [7].

The Faiss paper [9] is a good next read. It explains these choices as trade-offs between speed, memory and accuracy.

## 4. What the database adds

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="diagrams/vector-database-layers-dark.svg">
  <img alt="Seven layers of a vector database: API, query, index, distance math, storage, durability and distribution. Burrow has the API, best K query, distance math and in-memory storage. It has no index, durability or distribution." src="diagrams/vector-database-layers-light.svg">
</picture>

Blue layers find what is close. Orange layers keep data safe. Burrow leaves out the dashed ones on purpose, so the search stays small enough to read. Real products draw these lines in different places.

| Part | Why it is needed | In Burrow? |
| --- | --- | --- |
| Records and exact search | Store vectors and find the nearest | Yes |
| Approximate index | Search large collections faster | No |
| Filters | "Only documents from 2026" | No |
| Disk storage and recovery | Keep data after a restart or a crash | No |
| Server and access control | Serve many users safely | No |

Filters are harder than they look. If the index finds 10 neighbors and the filter then removes 9, one result is left. The survey names queries that mix attributes and vectors as one of five main obstacles [1].

## 5. What are the options?

| Type | Examples | Consider it when |
| --- | --- | --- |
| Exact search in memory | Burrow | The collection is small |
| Library | [Faiss](https://github.com/facebookresearch/faiss) | You will write the rest yourself |
| Extension for a database | [pgvector](https://github.com/pgvector/pgvector) for PostgreSQL, [sqlite-vec](https://github.com/asg017/sqlite-vec) for SQLite | Your data is already there |
| Open-source vector database | [Chroma](https://github.com/chroma-core/chroma), [Milvus](https://github.com/milvus-io/milvus), [Qdrant](https://github.com/qdrant/qdrant), [Weaviate](https://github.com/weaviate/weaviate) | Search is a large part of the product |
| Managed service | [Pinecone](https://docs.pinecone.io/guides/get-started/overview) | You do not want to run servers |

The examples were checked on 2026-12-30 and are not a complete list. The last column is a judgment, not a measurement: these tools were not tested against each other here.

A simple order to try them:

1. Start with exact search and measure it.
2. If it is too slow, or you need filters and saved data, try the extension for the database you already use. pgvector searches exactly by default, and its documentation says that adding an approximate index trades some recall for speed.
3. Move to a separate vector database when you measure a problem that the extension cannot solve.

## 6. How this helps a language model

Retrieval-augmented generation (RAG) gives a language model passages found by a search, so it can use them in its answer. Lewis and others introduced the name in a 2020 research paper [10]. [Using Burrow with an LLM app](using-with-llms.md) describes how that could work here. Many apps today do something simpler: search first, then put the passages in the prompt.

The model can only use what the search finds, and finding it is not always enough. Liu and others [11] tested several models and found that performance was often best when the useful passage was at the beginning or end of the input, and worse in the middle.

## 7. Where it fails

**Similar is not correct.** In Burrow's third experiment, "Keep my email notifications on" finds "Turn off email notifications" with a score of 0.803. This is one example, but it fits a published result. NevIR [12] asked search models to rank two documents that differ only by a negation. Most did no better than random ranking.

**Vector search does not always beat word search.** Dense Passage Retrieval [13] beat a strong word search, BM25 [14], by 9 to 19 percentage points in top-20 accuracy on most of the question answering datasets it tested. SQuAD was the exception: there, BM25 did better. BEIR [15] tested 18 datasets without training on them. There, BM25 was a robust baseline and dense models often did worse. The result depends on the data, so test on your own. Lists from both kinds of search can also be combined, for example with reciprocal rank fusion [16].

**A cosine score has no universal meaning.** Steck, Ekanadham and Kallus [17] show that for some linear models, cosine similarity can give arbitrary results, depending on how the model was trained. They warn that deep models may have the same problem. A score of 0.8 from one model cannot be compared with 0.8 from another.

**Many dimensions can make "nearest" weak.** Beyer and others [18] show that under broad conditions, the nearest and farthest points become almost equally distant as dimensions increase. Real embeddings have structure, so this does not make them useless, but it is a reason not to test only with random vectors. Burrow's speed benchmark uses random vectors, so it says nothing about search quality.

**The nearest neighbor is not always the best ranking.** In a short [notebook](https://github.com/karpathy/randomfun/blob/master/knn_vs_svm.ipynb), Andrej Karpathy suggests training a small classifier (an SVM) for each query instead, and says that in his experience it almost always works better. This is a practitioner's advice, not a peer-reviewed result. It would make a good experiment.

## 8. A test we could run

This has not been done. The plan is written first so that the result cannot change the question.

- **Question:** How much faster is an HNSW index than exact search, and how many true results does it miss?
- **Hypotheses:** Burrow and pgvector's exact search return the same top 10, apart from ties and rounding. HNSW is faster at 100,000 vectors, with recall@10 below 1.
- **Data:** Real text embeddings from a public dataset, with queries that are not in the collection.
- **Measure:** recall@10 against exact search, median and p95 time, index build time and memory.
- **Vary:** the collection size, and `hnsw.ef_search`, which trades speed for recall.
- **Report:** all runs, the versions, the computer, and the cases where the hypotheses were wrong.
- **Limit:** Burrow runs inside Node.js and pgvector inside a database server. Their times include different work, so only exact and HNSW search *inside pgvector* give a fair speed comparison.

## References

1. J. J. Pan, J. Wang, G. Li. [Survey of vector database management systems](https://doi.org/10.1007/s00778-024-00864-x). *The VLDB Journal* 33(5), 1591–1615, 2024. [Free version](https://arxiv.org/abs/2310.14021).
2. G. Salton, A. Wong, C. S. Yang. [A vector space model for automatic indexing](https://doi.org/10.1145/361219.361220). *Communications of the ACM* 18(11), 613–620, 1975.
3. N. Reimers, I. Gurevych. [Sentence-BERT: Sentence embeddings using Siamese BERT-networks](https://doi.org/10.18653/v1/D19-1410). *EMNLP-IJCNLP*, 2019. [Free version](https://arxiv.org/abs/1908.10084).
4. M. Aumüller, E. Bernhardsson, A. Faithfull. [ANN-Benchmarks: A benchmarking tool for approximate nearest neighbor algorithms](https://doi.org/10.1016/j.is.2019.02.006). *Information Systems* 87, 101374, 2020. [Free version](https://arxiv.org/abs/1807.05614).
5. P. Indyk, R. Motwani. [Approximate nearest neighbors: Towards removing the curse of dimensionality](https://doi.org/10.1145/276698.276876). *STOC*, 604–613, 1998.
6. H. Jégou, M. Douze, C. Schmid. [Product quantization for nearest neighbor search](https://doi.org/10.1109/TPAMI.2010.57). *IEEE TPAMI* 33(1), 117–128, 2011.
7. Y. A. Malkov, D. A. Yashunin. [Efficient and robust approximate nearest neighbor search using Hierarchical Navigable Small World graphs](https://doi.org/10.1109/TPAMI.2018.2889473). *IEEE TPAMI* 42(4), 824–836, 2020. [Free version](https://arxiv.org/abs/1603.09320), first posted in 2016.
8. S. J. Subramanya and others. [DiskANN: Fast accurate billion-point nearest neighbor search on a single node](https://papers.nips.cc/paper/2019/hash/09853c7fb1d3f8ee67a61b6bf4a7f8e6-Abstract.html). *NeurIPS*, 2019.
9. M. Douze and others. [The Faiss library](https://arxiv.org/abs/2401.08281). arXiv:2401.08281, 2024.
10. P. Lewis and others. [Retrieval-augmented generation for knowledge-intensive NLP tasks](https://arxiv.org/abs/2005.11401). *NeurIPS*, 2020.
11. N. F. Liu and others. [Lost in the middle: How language models use long contexts](https://doi.org/10.1162/tacl_a_00638). *TACL* 12, 157–173, 2024. [Free version](https://arxiv.org/abs/2307.03172).
12. O. Weller, D. Lawrie, B. Van Durme. [NevIR: Negation in neural information retrieval](https://doi.org/10.18653/v1/2024.eacl-long.139). *EACL*, 2274–2287, 2024. [Free version](https://arxiv.org/abs/2305.07614).
13. V. Karpukhin and others. [Dense passage retrieval for open-domain question answering](https://doi.org/10.18653/v1/2020.emnlp-main.550). *EMNLP*, 6769–6781, 2020. [Free version](https://arxiv.org/abs/2004.04906).
14. S. Robertson, H. Zaragoza. [The probabilistic relevance framework: BM25 and beyond](https://doi.org/10.1561/1500000019). *Foundations and Trends in Information Retrieval* 3(4), 333–389, 2009.
15. N. Thakur and others. [BEIR: A heterogenous benchmark for zero-shot evaluation of information retrieval models](https://arxiv.org/abs/2104.08663). *NeurIPS Datasets and Benchmarks*, 2021.
16. G. V. Cormack, C. L. A. Clarke, S. Buettcher. [Reciprocal rank fusion outperforms Condorcet and individual rank learning methods](https://doi.org/10.1145/1571941.1572114). *SIGIR*, 758–759, 2009.
17. H. Steck, C. Ekanadham, N. Kallus. [Is cosine-similarity of embeddings really about similarity?](https://doi.org/10.1145/3589335.3651526) *Companion Proceedings of the ACM Web Conference*, 887–890, 2024. [Free version](https://arxiv.org/abs/2403.05440).
18. K. Beyer, J. Goldstein, R. Ramakrishnan, U. Shaft. [When is "nearest neighbor" meaningful?](https://doi.org/10.1007/3-540-49257-7_15) *ICDT*, 217–235, 1999.
19. J.-T. Huang and others. [Embedding-based retrieval in Facebook Search](https://doi.org/10.1145/3394486.3403305). *KDD*, 2553–2561, 2020. [Free version](https://arxiv.org/abs/2006.11632).
20. A. Pal and others. [PinnerSage: Multi-modal user embedding framework for recommendations at Pinterest](https://doi.org/10.1145/3394486.3403280). *KDD*, 2311–2320, 2020. [Free version](https://arxiv.org/abs/2007.03634).

Titles, authors and years were checked against Crossref, arXiv or the publisher. The main claims were checked against the papers or their abstracts.
