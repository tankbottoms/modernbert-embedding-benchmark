import { readdir, readFile, stat, mkdir, writeFile } from "fs/promises";
import { join } from "path";

const PYTHON_URL = process.env.PYTHON_URL || "http://localhost:8080";
const SAMPLES_DIR = process.env.SAMPLES_DIR || "./samples";
const OUTPUT_DIR = process.env.OUTPUT_DIR || "./output";

interface Document {
  filename: string;
  content: string;
  fileSizeBytes: number;
  wordCount: number;
}

interface EmbeddedDocument extends Document {
  embedding: number[];
  embeddingTimeMs: number;
}

interface SearchResult {
  document: EmbeddedDocument;
  similarity: number;
  matchedLine: string;
}

// Cosine similarity between two vectors
function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Wait for embedding server to be ready
async function waitForServer(maxRetries = 60, delayMs = 2000): Promise<void> {
  console.log(`Waiting for embedding server at ${PYTHON_URL}...`);

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch(`${PYTHON_URL}/health`);
      if (response.ok) {
        console.log("Embedding server is ready!\n");
        return;
      }
    } catch {
      // Server not ready yet
    }

    if (i % 5 === 0) {
      console.log(`  Attempt ${i + 1}/${maxRetries}...`);
    }
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }

  throw new Error(`Embedding server not available after ${maxRetries} retries`);
}

// Get embedding from server
async function getEmbedding(text: string): Promise<number[]> {
  const response = await fetch(`${PYTHON_URL}/embed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ inputs: text, truncate: true }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Embedding error: ${response.status} - ${error}`);
  }

  const embeddings = await response.json() as number[][];
  return embeddings[0];
}

// Load sample documents
async function loadDocuments(): Promise<Document[]> {
  const files = await readdir(SAMPLES_DIR);
  const documents: Document[] = [];

  for (const filename of files) {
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

// Generate embeddings for all documents
async function embedDocuments(documents: Document[]): Promise<EmbeddedDocument[]> {
  const embedded: EmbeddedDocument[] = [];
  const totalStartTime = performance.now();

  console.log("Generating embeddings for documents...\n");
  console.log("─".repeat(80));
  console.log(
    "File".padEnd(35) +
    "Size".padStart(10) +
    "Words".padStart(10) +
    "Time (ms)".padStart(12) +
    "Dims".padStart(10)
  );
  console.log("─".repeat(80));

  for (const doc of documents) {
    const startTime = performance.now();
    const embedding = await getEmbedding(doc.content);
    const embeddingTimeMs = performance.now() - startTime;

    embedded.push({
      ...doc,
      embedding,
      embeddingTimeMs,
    });

    console.log(
      doc.filename.padEnd(35) +
      `${doc.fileSizeBytes}`.padStart(10) +
      `${doc.wordCount}`.padStart(10) +
      `${embeddingTimeMs.toFixed(1)}`.padStart(12) +
      `${embedding.length}`.padStart(10)
    );
  }

  const totalTime = performance.now() - totalStartTime;
  console.log("─".repeat(80));
  console.log(`\nTotal embedding time: ${totalTime.toFixed(1)}ms for ${documents.length} documents`);
  console.log(`Average time per document: ${(totalTime / documents.length).toFixed(1)}ms\n`);

  return embedded;
}

// Find the most relevant line in a document given a query
function findRelevantLines(content: string, query: string, numLines = 2): string {
  const lines = content.split("\n").filter(line => line.trim().length > 0);
  const queryWords = new Set(query.toLowerCase().split(/\s+/));

  // Score each line by keyword overlap
  const scored = lines.map(line => {
    const lineWords = line.toLowerCase().split(/\s+/);
    const overlap = lineWords.filter(word => queryWords.has(word)).length;
    return { line, score: overlap };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, numLines).map(s => s.line.trim()).join(" ... ");
}

// Search documents using vector similarity
async function searchDocuments(
  query: string,
  documents: EmbeddedDocument[],
  topK = 3
): Promise<{ results: SearchResult[]; searchTimeMs: number; embeddingTimeMs: number }> {
  const embeddingStart = performance.now();
  const queryEmbedding = await getEmbedding(query);
  const embeddingTimeMs = performance.now() - embeddingStart;

  const searchStart = performance.now();

  const scored = documents.map(doc => ({
    document: doc,
    similarity: cosineSimilarity(queryEmbedding, doc.embedding),
    matchedLine: findRelevantLines(doc.content, query),
  }));

  scored.sort((a, b) => b.similarity - a.similarity);

  const searchTimeMs = performance.now() - searchStart;

  return {
    results: scored.slice(0, topK),
    searchTimeMs,
    embeddingTimeMs,
  };
}

// Pretty print search results
function printSearchResults(
  query: string,
  results: SearchResult[],
  embeddingTimeMs: number,
  searchTimeMs: number
): void {
  console.log("\n" + "═".repeat(80));
  console.log(`SEARCH QUERY: "${query}"`);
  console.log("═".repeat(80));
  console.log(`Query embedding time: ${embeddingTimeMs.toFixed(2)}ms`);
  console.log(`Vector search time: ${searchTimeMs.toFixed(4)}ms`);
  console.log("─".repeat(80));

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    console.log(`\n#${i + 1} ${r.document.filename}`);
    console.log(`   Similarity: ${(r.similarity * 100).toFixed(2)}%`);
    console.log(`   File size: ${r.document.fileSizeBytes} bytes | Words: ${r.document.wordCount}`);
    console.log(`   Relevant text:`);
    console.log(`   "${r.matchedLine.substring(0, 200)}${r.matchedLine.length > 200 ? '...' : ''}"`);
  }

  console.log("\n" + "─".repeat(80));
}

// Save results to file
async function saveResults(
  embeddedDocs: EmbeddedDocument[],
  searchResults: { query: string; results: SearchResult[]; embeddingTimeMs: number; searchTimeMs: number }[]
): Promise<void> {
  try {
    await mkdir(OUTPUT_DIR, { recursive: true });
  } catch (e: any) {
    if (e.code !== "EEXIST") throw e;
  }

  const summary = {
    timestamp: new Date().toISOString(),
    backendUrl: PYTHON_URL,
    documentsProcessed: embeddedDocs.length,
    totalEmbeddingTimeMs: embeddedDocs.reduce((sum, d) => sum + d.embeddingTimeMs, 0),
    embeddingDimensions: embeddedDocs[0]?.embedding.length || 0,
    documents: embeddedDocs.map(d => ({
      filename: d.filename,
      fileSizeBytes: d.fileSizeBytes,
      wordCount: d.wordCount,
      embeddingTimeMs: d.embeddingTimeMs,
    })),
    searches: searchResults.map(s => ({
      query: s.query,
      embeddingTimeMs: s.embeddingTimeMs,
      searchTimeMs: s.searchTimeMs,
      topResults: s.results.map(r => ({
        filename: r.document.filename,
        similarity: r.similarity,
        matchedLine: r.matchedLine.substring(0, 200),
      })),
    })),
  };

  await writeFile(
    join(OUTPUT_DIR, "results.json"),
    JSON.stringify(summary, null, 2)
  );

  console.log(`\nResults saved to ${OUTPUT_DIR}/results.json`);
}

// Main execution
async function main(): Promise<void> {
  console.log("╔══════════════════════════════════════════════════════════════════════════════╗");
  console.log("║                         ModernBERT Embedding Demo                            ║");
  console.log("║           Model: freelawproject/modernbert-embed-base_finetune_512          ║");
  console.log("╚══════════════════════════════════════════════════════════════════════════════╝\n");

  // Wait for embedding server
  await waitForServer();

  // Load documents
  console.log(`Loading documents from ${SAMPLES_DIR}...\n`);
  const documents = await loadDocuments();

  if (documents.length === 0) {
    console.error("No documents found! Run 'bun run generate-samples' first.");
    process.exit(1);
  }

  console.log(`Found ${documents.length} documents\n`);

  // Generate embeddings
  const embeddedDocs = await embedDocuments(documents);

  // Perform searches
  const searchQueries = [
    "What are the requirements for a valid contract?",
    "How does the Fourth Amendment protect against searches?",
  ];

  const searchResults: { query: string; results: SearchResult[]; embeddingTimeMs: number; searchTimeMs: number }[] = [];

  for (const query of searchQueries) {
    const { results, searchTimeMs, embeddingTimeMs } = await searchDocuments(query, embeddedDocs);
    searchResults.push({ query, results, embeddingTimeMs, searchTimeMs });
    printSearchResults(query, results, embeddingTimeMs, searchTimeMs);
  }

  // Save results
  await saveResults(embeddedDocs, searchResults);

  // Final summary
  console.log("\n╔══════════════════════════════════════════════════════════════════════════════╗");
  console.log("║                              EXECUTION SUMMARY                               ║");
  console.log("╚══════════════════════════════════════════════════════════════════════════════╝");
  console.log(`Documents processed: ${embeddedDocs.length}`);
  console.log(`Total words: ${embeddedDocs.reduce((sum, d) => sum + d.wordCount, 0)}`);
  console.log(`Total file size: ${embeddedDocs.reduce((sum, d) => sum + d.fileSizeBytes, 0)} bytes`);
  console.log(`Embedding dimensions: ${embeddedDocs[0]?.embedding.length || 0}`);
  console.log(`Total embedding time: ${embeddedDocs.reduce((sum, d) => sum + d.embeddingTimeMs, 0).toFixed(1)}ms`);
  console.log(`Searches performed: ${searchResults.length}`);
  console.log(`Total search time: ${searchResults.reduce((sum, s) => sum + s.embeddingTimeMs + s.searchTimeMs, 0).toFixed(2)}ms\n`);
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
