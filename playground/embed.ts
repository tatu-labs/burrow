// Turns text into vectors with a small AI model that runs in the browser. This
// stays out of src/core: the engine only ever sees vectors.

// Exact versions, so the same text keeps giving the same vectors. The library
// is loaded from a public host instead of being installed, because its packages
// take about 470 MB and most of that is for servers.
const LIBRARY = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js";
const MODEL = "Xenova/all-MiniLM-L6-v2";
const MODEL_REVISION = "751bff37182d3f1213fa05d7196b954e230abad9";

export const DIMENSION = 384;

export type Embed = (texts: string[]) => Promise<Float32Array[]>;

/** The few parts of the library that are used here. */
interface Library {
  pipeline(
    task: "feature-extraction",
    model: string,
    options: {
      revision: string;
      dtype: "q8";
      device: "wasm";
      progress_callback: (event: ProgressEvent) => void;
    },
  ): Promise<
    (texts: string[], options: { pooling: "mean"; normalize: boolean }) => Promise<{ tolist(): number[][] }>
  >;
}

interface ProgressEvent {
  status: string;
  file?: string;
  loaded?: number;
  total?: number;
}

/**
 * Downloads the library and the model, or takes them from the browser's cache.
 * Only these files are downloaded. The texts are never sent anywhere.
 */
export async function loadModel(onProgress: (loaded: number, total: number) => void): Promise<Embed> {
  const library = (await import(/* @vite-ignore */ LIBRARY)) as Library;
  const extract = await library.pipeline("feature-extraction", MODEL, {
    revision: MODEL_REVISION,
    dtype: "q8", // the smallest file: 23 MB instead of 90
    device: "wasm",
    progress_callback: ({ status, file, loaded, total }) => {
      // The other files are tiny, so the model file alone shows how far along it is.
      if (status === "progress" && file?.endsWith(".onnx") && loaded && total) onProgress(loaded, total);
    },
  });
  return async (texts) => {
    const vectors: Float32Array[] = [];
    // One at a time, because this compressed model gives a text slightly
    // different numbers depending on which other texts are processed with it.
    for (const text of texts) {
      // The model gives one vector per word piece. Their mean stands for the whole text.
      const output = await extract([text], { pooling: "mean", normalize: true });
      vectors.push(new Float32Array(output.tolist()[0]!));
    }
    return vectors;
  };
}
