/**
 * Hybrid Embedding Benchmark
 * Compares Transformers.js (Bun/TypeScript) vs Python sentence-transformers
 * Includes Triple2Vec-style knowledge graph embedding demo
 */

import { readdir, readFile, stat, mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { pipeline, env } from "@huggingface/transformers";

// Enable local model loading for ONNX model
env.allowLocalModels = true;

const MODEL_ID = "freelawproject/modernbert-embed-base_finetune_512";
const LOCAL_ONNX_PATH = "./models/onnx";
const PYTHON_URL = process.env.PYTHON_URL || "http://localhost:8080";
const SAMPLES_DIR = process.env.SAMPLES_DIR || "./samples";
const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";

// ANSI color codes for terminal output
const colors = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
};

const c = {
  header: (s: string) => `${colors.bold}${colors.cyan}${s}${colors.reset}`,
  success: (s: string) => `${colors.bold}${colors.green}${s}${colors.reset}`,
  error: (s: string) => `${colors.bold}${colors.red}${s}${colors.reset}`,
  warn: (s: string) => `${colors.yellow}${s}${colors.reset}`,
  info: (s: string) => `${colors.blue}${s}${colors.reset}`,
  dim: (s: string) => `${colors.dim}${s}${colors.reset}`,
  bold: (s: string) => `${colors.bold}${s}${colors.reset}`,
  highlight: (s: string) => `${colors.bold}${colors.magenta}${s}${colors.reset}`,
  number: (s: string) => `${colors.bold}${colors.yellow}${s}${colors.reset}`,
};

interface Document {
  filename: string;
  content: string;
  fileSizeBytes: number;
  wordCount: number;
}

interface EmbeddingResult {
  embedding: number[];
  timeMs: number;
}

interface BackendStats {
  name: string;
  available: boolean;
  loadTimeMs: number;
  embeddings: {
    filename: string;
    timeMs: number;
    tokensPerSec?: number;
  }[];
  totalTimeMs: number;
  avgTimeMs: number;
  minTimeMs: number;
  maxTimeMs: number;
  avgTokensPerSec: number;
}

// Cosine similarity
function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Load sample documents
async function loadDocuments(): Promise<Document[]> {
  const files = await readdir(SAMPLES_DIR);
  const documents: Document[] = [];

  for (const filename of files.sort()) {
    if (!filename.endsWith(".txt")) continue;
    const filepath = join(SAMPLES_DIR, filename);
    const content = await readFile(filepath, "utf-8");
    const stats = await stat(filepath);
    documents.push({
      filename,
      content,
      fileSizeBytes: stats.size,
      wordCount: content.split(/\s+/).length,
    });
  }
  return documents;
}

// Transformers.js Backend
class TransformersJSBackend {
  private extractor: any = null;
  private loadTime = 0;

  async init(): Promise<number> {
    console.log("  Loading Transformers.js model from local ONNX...");
    const start = performance.now();
    try {
      this.extractor = await pipeline("feature-extraction", LOCAL_ONNX_PATH, {
        local_files_only: true,
      });
      this.loadTime = performance.now() - start;
      console.log(`  Transformers.js loaded in ${this.loadTime.toFixed(0)}ms`);
      return this.loadTime;
    } catch (e: any) {
      console.log(`  Transformers.js failed: ${e.message}`);
      throw e;
    }
  }

  async embed(text: string): Promise<EmbeddingResult> {
    const start = performance.now();
    const output = await this.extractor(text, { pooling: "mean", normalize: true });
    const embedding = Array.from(output.data as Float32Array);
    return { embedding, timeMs: performance.now() - start };
  }

  getLoadTime(): number {
    return this.loadTime;
  }
}

// Python sentence-transformers Backend
class PythonBackend {
  private url: string;
  private loadTime = 0;

  constructor(url: string) {
    this.url = url;
  }

  async init(): Promise<number> {
    console.log("  Checking Python backend...");
    const start = performance.now();
    try {
      const resp = await fetch(`${this.url}/health`, { signal: AbortSignal.timeout(5000) });
      if (!resp.ok) throw new Error(`Health check failed: ${resp.status}`);
      this.loadTime = performance.now() - start;
      console.log(`  Python backend ready in ${this.loadTime.toFixed(0)}ms`);
      return this.loadTime;
    } catch (e: any) {
      console.log(`  Python backend unavailable: ${e.message}`);
      throw e;
    }
  }

  async embed(text: string): Promise<EmbeddingResult> {
    const start = performance.now();
    const resp = await fetch(`${this.url}/embed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: text, truncate: true }),
    });
    if (!resp.ok) throw new Error(`Embed failed: ${resp.status}`);
    const data = await resp.json() as number[][];
    return { embedding: data[0], timeMs: performance.now() - start };
  }

  getLoadTime(): number {
    return this.loadTime;
  }
}

// Benchmark a backend
async function benchmarkBackend(
  name: string,
  backend: { embed: (text: string) => Promise<EmbeddingResult>; getLoadTime: () => number },
  documents: Document[]
): Promise<BackendStats> {
  const embeddings: BackendStats["embeddings"] = [];
  let totalTime = 0;

  for (const doc of documents) {
    const result = await backend.embed(doc.content);
    const tokensPerSec = (doc.wordCount * 1.3) / (result.timeMs / 1000);
    embeddings.push({
      filename: doc.filename,
      timeMs: result.timeMs,
      tokensPerSec,
    });
    totalTime += result.timeMs;
  }

  const times = embeddings.map(e => e.timeMs);
  return {
    name,
    available: true,
    loadTimeMs: backend.getLoadTime(),
    embeddings,
    totalTimeMs: totalTime,
    avgTimeMs: totalTime / embeddings.length,
    minTimeMs: Math.min(...times),
    maxTimeMs: Math.max(...times),
    avgTokensPerSec: embeddings.reduce((sum, e) => sum + (e.tokensPerSec || 0), 0) / embeddings.length,
  };
}

// Print stats table
function printStats(stats: BackendStats): void {
  console.log();
  console.log(c.dim("─".repeat(80)));
  console.log(c.header(`  ${stats.name}`));
  console.log(c.dim("─".repeat(80)));
  console.log(
    c.dim("  ") +
    c.bold("File".padEnd(38)) +
    c.bold("Time(ms)".padStart(12)) +
    c.bold("Tok/sec".padStart(12))
  );
  console.log(c.dim("  " + "─".repeat(62)));

  for (const e of stats.embeddings) {
    const tokSec = e.tokensPerSec?.toFixed(0) || "N/A";
    console.log(
      c.dim("  ") +
      e.filename.padEnd(38) +
      c.number(e.timeMs.toFixed(1).padStart(12)) +
      c.info(tokSec.padStart(12))
    );
  }

  console.log(c.dim("  " + "─".repeat(62)));
  console.log();
  console.log(`  ${c.dim("Load time:")}     ${c.number(stats.loadTimeMs.toFixed(0) + "ms")}`);
  console.log(`  ${c.dim("Total time:")}    ${c.number(stats.totalTimeMs.toFixed(1) + "ms")}`);
  console.log(`  ${c.dim("Average:")}       ${c.highlight(stats.avgTimeMs.toFixed(1) + "ms")}`);
  console.log(`  ${c.dim("Min/Max:")}       ${c.success(stats.minTimeMs.toFixed(1) + "ms")} / ${c.warn(stats.maxTimeMs.toFixed(1) + "ms")}`);
  console.log(`  ${c.dim("Throughput:")}    ${c.highlight(stats.avgTokensPerSec.toFixed(0) + " tok/s")}`);
}

// Triple2Vec-style Knowledge Graph Embedding Test
// Demonstrates semantic relationships using (head, relation, tail) triples
async function triple2vecTest(
  backend: { embed: (text: string) => Promise<EmbeddingResult> },
  backendName: string
): Promise<number> {
  console.log();
  console.log(c.header("╔══════════════════════════════════════════════════════════════════════════════╗"));
  console.log(c.header("║") + c.bold("  TRIPLE2VEC KNOWLEDGE GRAPH EMBEDDINGS".padEnd(78)) + c.header("║"));
  console.log(c.header("║") + c.dim(`  Testing semantic relationships using ${backendName}`.padEnd(78)) + c.header("║"));
  console.log(c.header("╚══════════════════════════════════════════════════════════════════════════════╝"));

  // Knowledge graph triples: (head, relation, tail)
  // Format: We embed the full triple as text and compare semantic similarity
  const triples = [
    {
      category: "Contract Law",
      head: "Valid Contract",
      relation: "requires",
      tail: "Mutual Consideration",
      related: "A binding agreement needs offer, acceptance, and valuable exchange",
      unrelated: "Photosynthesis converts carbon dioxide into glucose",
    },
    {
      category: "Constitutional Law",
      head: "Fourth Amendment",
      relation: "protects against",
      tail: "Unreasonable Search",
      related: "Police need a warrant based on probable cause to search property",
      unrelated: "The speed of light is approximately 299,792 km per second",
    },
    {
      category: "Intellectual Property",
      head: "Patent",
      relation: "grants",
      tail: "Exclusive Rights",
      related: "Inventors receive 20-year monopoly to make and sell their inventions",
      unrelated: "Water boils at 100 degrees Celsius at sea level",
    },
  ];

  let passed = 0;

  console.log();
  console.log(c.dim("  " + "─".repeat(76)));
  console.log(`  ${c.bold("Category".padEnd(22))}${c.bold("Triple (H → R → T)".padEnd(36))}${c.bold("Score")}`);
  console.log(c.dim("  " + "─".repeat(76)));

  for (const triple of triples) {
    // Create triple embedding by concatenating head, relation, tail
    const tripleText = `${triple.head} ${triple.relation} ${triple.tail}`;

    // Get embeddings
    const [tripleEmb, relatedEmb, unrelatedEmb] = await Promise.all([
      backend.embed(tripleText),
      backend.embed(triple.related),
      backend.embed(triple.unrelated),
    ]);

    // Calculate similarities
    const relatedSim = cosineSimilarity(tripleEmb.embedding, relatedEmb.embedding);
    const unrelatedSim = cosineSimilarity(tripleEmb.embedding, unrelatedEmb.embedding);
    const pass = relatedSim > unrelatedSim;

    if (pass) passed++;

    // Display triple
    const tripleDisplay = `${triple.head} → ${triple.relation} → ${triple.tail}`;
    console.log(
      `  ${triple.category.padEnd(22)}` +
      `${tripleDisplay.substring(0, 34).padEnd(36)}` +
      (pass ? c.success("✓ PASS") : c.error("✗ FAIL"))
    );
  }

  console.log(c.dim("  " + "─".repeat(76)));
  console.log();

  // Show detailed results
  console.log(c.bold("  Detailed Similarity Scores:"));
  console.log();

  for (const triple of triples) {
    const tripleText = `${triple.head} ${triple.relation} ${triple.tail}`;

    const [tripleEmb, relatedEmb, unrelatedEmb] = await Promise.all([
      backend.embed(tripleText),
      backend.embed(triple.related),
      backend.embed(triple.unrelated),
    ]);

    const relatedSim = cosineSimilarity(tripleEmb.embedding, relatedEmb.embedding);
    const unrelatedSim = cosineSimilarity(tripleEmb.embedding, unrelatedEmb.embedding);

    console.log(`  ${c.info(triple.category)}`);
    console.log(`    ${c.dim("Triple:")}     "${triple.head} → ${triple.relation} → ${triple.tail}"`);
    console.log(`    ${c.dim("Related:")}    ${c.success((relatedSim * 100).toFixed(1) + "%")} ${c.dim("─")} ${triple.related.substring(0, 50)}...`);
    console.log(`    ${c.dim("Unrelated:")}  ${c.warn((unrelatedSim * 100).toFixed(1) + "%")} ${c.dim("─")} ${triple.unrelated.substring(0, 50)}...`);
    console.log();
  }

  console.log(c.dim("  " + "─".repeat(40)));
  const resultColor = passed === triples.length ? c.success : (passed > 0 ? c.warn : c.error);
  console.log(`  ${resultColor(`Triple2Vec Tests: ${passed}/${triples.length} passed`)}`);

  return passed;
}

// Main benchmark
async function main(): Promise<void> {
  console.log();
  console.log(c.header("╔══════════════════════════════════════════════════════════════════════════════╗"));
  console.log(c.header("║") + c.bold("  ModernBERT Embedding Benchmark                                              ") + c.header("║"));
  console.log(c.header("║") + c.dim("  Transformers.js (Bun) vs Python (sentence-transformers)                     ") + c.header("║"));
  console.log(c.header("╚══════════════════════════════════════════════════════════════════════════════╝"));
  console.log();

  // Load documents
  console.log(c.info(`Loading documents from ${SAMPLES_DIR}...`));
  const documents = await loadDocuments();
  if (documents.length === 0) {
    console.error(c.error("No documents found! Run 'bun run generate-samples' first."));
    process.exit(1);
  }
  console.log(c.success(`Found ${documents.length} documents`) + c.dim(` (${documents.reduce((s, d) => s + d.wordCount, 0)} words total)`));
  console.log();

  const results: { transformersjs?: BackendStats; python?: BackendStats } = {};

  // Test Transformers.js
  console.log(c.header("▶ Testing Transformers.js Backend"));
  const tjsBackend = new TransformersJSBackend();
  try {
    await tjsBackend.init();
    console.log(c.dim("  Running embeddings benchmark..."));
    results.transformersjs = await benchmarkBackend("Transformers.js (ONNX/Bun)", tjsBackend, documents);
    printStats(results.transformersjs);
  } catch (e) {
    console.log(c.warn("  Transformers.js backend not available"));
    console.log();
  }

  // Test Python backend
  console.log();
  console.log(c.header("▶ Testing Python Backend"));
  const pythonBackend = new PythonBackend(PYTHON_URL);
  try {
    await pythonBackend.init();
    console.log(c.dim("  Running embeddings benchmark..."));
    results.python = await benchmarkBackend("Python (sentence-transformers)", pythonBackend, documents);
    printStats(results.python);
  } catch (e) {
    console.log(c.warn("  Python backend not available"));
    console.log();
  }

  // Comparison summary
  if (results.transformersjs && results.python) {
    const tjsAvg = results.transformersjs.avgTimeMs;
    const pyAvg = results.python.avgTimeMs;
    const faster = tjsAvg < pyAvg ? "Transformers.js" : "Python";
    const speedup = tjsAvg < pyAvg ? pyAvg / tjsAvg : tjsAvg / pyAvg;

    console.log();
    console.log(c.header("╔══════════════════════════════════════════════════════════════════════════════╗"));
    console.log(c.header("║") + c.bold("  COMPARISON SUMMARY                                                          ") + c.header("║"));
    console.log(c.header("╚══════════════════════════════════════════════════════════════════════════════╝"));
    console.log();

    // Table header
    const col1 = 24, col2 = 18, col3 = 18, col4 = 16;
    console.log(
      "  " +
      c.bold("Metric".padEnd(col1)) +
      c.info("Transformers.js".padStart(col2)) +
      c.highlight("Python".padStart(col3)) +
      c.bold("Winner".padStart(col4))
    );
    console.log(c.dim("  " + "─".repeat(col1 + col2 + col3 + col4)));

    // Helper to print comparison row
    const row = (label: string, tjs: string, py: string, tjsWins: boolean) => {
      const winner = tjsWins ? "Transformers.js" : "Python";
      const winColor = tjsWins ? c.info : c.highlight;
      console.log(
        "  " +
        c.dim(label.padEnd(col1)) +
        c.number(tjs.padStart(col2)) +
        c.number(py.padStart(col3)) +
        winColor(winner.padStart(col4))
      );
    };

    row("Load time", results.transformersjs.loadTimeMs.toFixed(0) + "ms", results.python.loadTimeMs.toFixed(0) + "ms",
        results.transformersjs.loadTimeMs < results.python.loadTimeMs);
    row("Avg embed time", tjsAvg.toFixed(1) + "ms", pyAvg.toFixed(1) + "ms", tjsAvg < pyAvg);
    row("Min embed time", results.transformersjs.minTimeMs.toFixed(1) + "ms", results.python.minTimeMs.toFixed(1) + "ms",
        results.transformersjs.minTimeMs < results.python.minTimeMs);
    row("Max embed time", results.transformersjs.maxTimeMs.toFixed(1) + "ms", results.python.maxTimeMs.toFixed(1) + "ms",
        results.transformersjs.maxTimeMs < results.python.maxTimeMs);
    row("Total time", results.transformersjs.totalTimeMs.toFixed(0) + "ms", results.python.totalTimeMs.toFixed(0) + "ms",
        results.transformersjs.totalTimeMs < results.python.totalTimeMs);
    row("Throughput", results.transformersjs.avgTokensPerSec.toFixed(0) + " tok/s", results.python.avgTokensPerSec.toFixed(0) + " tok/s",
        results.transformersjs.avgTokensPerSec > results.python.avgTokensPerSec);

    console.log();
    console.log(c.dim("  " + "─".repeat(col1 + col2 + col3 + col4)));
    console.log();
    const winnerColor = faster === "Transformers.js" ? c.info : c.highlight;
    console.log(`  ${c.success("🏆 RECOMMENDED:")} ${winnerColor(faster)} ${c.dim(`(${speedup.toFixed(2)}x faster)`)}`);

    // Run Triple2Vec test on the faster backend
    const bestBackend = faster === "Transformers.js" ? tjsBackend : pythonBackend;
    await triple2vecTest(bestBackend, faster);
  } else if (results.transformersjs) {
    console.log();
    console.log(c.warn("Only Transformers.js available"));
    console.log(`  ${c.dim("Avg embedding time:")} ${c.number(results.transformersjs.avgTimeMs.toFixed(1) + "ms")}`);
    console.log(`  ${c.dim("Throughput:")} ${c.number(results.transformersjs.avgTokensPerSec.toFixed(0) + " tok/s")}`);
    await triple2vecTest(tjsBackend, "Transformers.js");
  } else if (results.python) {
    console.log();
    console.log(c.warn("Only Python backend available"));
    console.log(`  ${c.dim("Avg embedding time:")} ${c.number(results.python.avgTimeMs.toFixed(1) + "ms")}`);
    console.log(`  ${c.dim("Throughput:")} ${c.number(results.python.avgTokensPerSec.toFixed(0) + " tok/s")}`);
    await triple2vecTest(pythonBackend, "Python");
  } else {
    console.error(c.error("\nNo backends available!"));
    process.exit(1);
  }

  // Save results
  try {
    await mkdir(OUTPUT_DIR, { recursive: true });
  } catch (e: any) {
    if (e.code !== "EEXIST") throw e;
  }

  const summary = {
    timestamp: new Date().toISOString(),
    model: MODEL_ID,
    documentsCount: documents.length,
    totalWords: documents.reduce((s, d) => s + d.wordCount, 0),
    totalBytes: documents.reduce((s, d) => s + d.fileSizeBytes, 0),
    backends: {
      transformersjs: results.transformersjs || null,
      python: results.python || null,
    },
    recommendation: results.transformersjs && results.python
      ? (results.transformersjs.avgTimeMs < results.python.avgTimeMs ? "transformersjs" : "python")
      : (results.transformersjs ? "transformersjs" : "python"),
  };

  await writeFile(join(OUTPUT_DIR, "benchmark.json"), JSON.stringify(summary, null, 2));

  // Final summary box
  console.log();
  console.log(c.header("╔══════════════════════════════════════════════════════════════════════════════╗"));
  console.log(c.header("║") + c.bold("  FINAL SUMMARY                                                               ") + c.header("║"));
  console.log(c.header("╚══════════════════════════════════════════════════════════════════════════════╝"));
  console.log();
  console.log(`  ${c.dim("Documents:")}       ${c.number(String(documents.length))}`);
  console.log(`  ${c.dim("Total words:")}     ${c.number(String(documents.reduce((s, d) => s + d.wordCount, 0)))}`);
  console.log(`  ${c.dim("Total size:")}      ${c.number((documents.reduce((s, d) => s + d.fileSizeBytes, 0) / 1024).toFixed(1) + " KB")}`);
  console.log();
  if (results.transformersjs) {
    console.log(`  ${c.info("Transformers.js:")} ${c.number(results.transformersjs.avgTimeMs.toFixed(1) + "ms")} avg, ${c.number(results.transformersjs.avgTokensPerSec.toFixed(0))} tok/s`);
  }
  if (results.python) {
    console.log(`  ${c.highlight("Python:")}          ${c.number(results.python.avgTimeMs.toFixed(1) + "ms")} avg, ${c.number(results.python.avgTokensPerSec.toFixed(0))} tok/s`);
  }
  console.log();
  console.log(c.dim(`  Results saved to ${OUTPUT_DIR}/benchmark.json`));
  console.log();
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
