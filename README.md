# ModernBERT Embedding Demo

A Bun/TypeScript project demonstrating text embeddings with the [`freelawproject/modernbert-embed-base_finetune_512`](https://huggingface.co/freelawproject/modernbert-embed-base_finetune_512) model. Includes benchmarking tools comparing Transformers.js (ONNX) vs Python (sentence-transformers) backends.

**Tested on:** ARM64 (NVIDIA Grace Hopper, Apple M1/M2/M3) and x86_64 platforms.

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/freelawproject/modernbert-embed-base-finetune-512.git
cd modernbert-embed-base-finetune-512

# 2. Install dependencies (requires Bun: https://bun.sh)
bun install

# 3. Run the complete benchmark (recommended)
./run-benchmark.sh
```

### What happens on first run

The benchmark script automatically handles all setup:

1. **Generates sample documents** - Creates 10 legal text files in `samples/` (~500 words each)
2. **Downloads HuggingFace model** - Fetches `freelawproject/modernbert-embed-base_finetune_512` (~568MB)
3. **Converts to ONNX format** - Runs Docker-based conversion for Transformers.js compatibility
4. **Starts embedding backend** - Launches sentence-transformers via Docker Compose
5. **Runs benchmark** - Compares Transformers.js vs Python backends
6. **Runs Triple2Vec tests** - Validates semantic relationship quality
7. **Saves results** - Outputs to `output/benchmark.json`

### First run timing

| Step | Duration |
|------|----------|
| Dependencies (`bun install`) | ~10 seconds |
| Sample generation | ~2 seconds |
| ONNX conversion (Docker build + convert) | ~3-5 minutes |
| Model download (first backend start) | ~1-2 minutes |
| Benchmark execution | ~30-60 seconds |

Subsequent runs skip conversion and download steps (~30-60 seconds total).

### Clean start

All generated files are gitignored. To reset to a clean state:

```bash
rm -rf samples/ output/ models/ node_modules/
```

Then run `bun install && ./run-benchmark.sh` to regenerate everything.

## What It Does

1. **Generates 10 sample legal documents** (500+ words each)
2. **Creates 768-dimensional vector embeddings** using ModernBERT
3. **Runs semantic search queries** with cosine similarity scoring
4. **Benchmarks both backends** with detailed performance metrics
5. **Runs Triple2Vec knowledge graph tests** to validate semantic relationship quality
6. **Saves results** to `output/results.json` and `output/benchmark.json`

## Benchmark Results (NVIDIA Grace Hopper / ARM64)

```
╔══════════════════════════════════════════════════════════════════════════════╗
║  COMPARISON SUMMARY                                                          ║
╚══════════════════════════════════════════════════════════════════════════════╝

  Metric                     Transformers.js            Python          Winner
  ──────────────────────────────────────────────────────────────────────────────
  Avg embed time                   502.9ms           392.9ms          Python
  Throughput                    1352 tok/s        1729 tok/s          Python

  RECOMMENDED: Python (1.28x faster)

╔══════════════════════════════════════════════════════════════════════════════╗
║  TRIPLE2VEC KNOWLEDGE GRAPH EMBEDDINGS                                       ║
╚══════════════════════════════════════════════════════════════════════════════╝

  Category              Triple (H → R → T)                          Score
  ──────────────────────────────────────────────────────────────────────────────
  Contract Law          Valid Contract → requires → Mutual Co...    PASS
  Constitutional Law    Fourth Amendment → protects against →...    PASS
  Intellectual Property Patent → grants → Exclusive Rights          PASS

  Triple2Vec Tests: 3/3 passed
```

## Platform Support

| Platform | Backend | Profile | Status |
|----------|---------|---------|--------|
| **ARM64** (Grace Hopper, M1/M2/M3) | sentence-transformers | `arm64` | Tested |
| **Any platform** | Transformers.js (ONNX) | N/A (runs locally) | Tested |
| **x86_64 + NVIDIA GPU** | TEI (CUDA) | `nvidia` | Supported |
| **x86_64 CPU** | TEI (CPU) | `cpu` | Supported |

## Commands

```bash
# Auto-detect platform and run demo
./run.sh

# Run benchmark comparing both backends
./run-benchmark.sh

# Platform-specific commands
./run-arm64.sh          # ARM64 with sentence-transformers
./run-cpu.sh            # CPU with sentence-transformers

# Local development (requires running backend)
./run-local.sh

# Manual ONNX conversion
./scripts/convert.sh
```

## Docker Compose Profiles

Start backends manually with Docker Compose profiles:

```bash
# ARM64 / Cross-platform (sentence-transformers)
docker compose --profile arm64 up embedding-arm64 -d

# x86 NVIDIA GPU (TEI)
docker compose --profile nvidia up tei-nvidia -d

# x86 CPU (TEI)
docker compose --profile cpu up tei-cpu -d
```

## Project Structure

```
.
├── run.sh                   # Auto-detect platform and run
├── run-benchmark.sh         # Benchmark both backends
├── run-arm64.sh             # ARM64-specific runner
├── run-cpu.sh               # CPU-specific runner
├── run-local.sh             # Local development mode
├── docker-compose.yml       # Multi-profile Docker setup
├── Dockerfile               # Bun application image
├── package.json             # Bun/Node dependencies
│
├── embedding-service/       # Python sentence-transformers backend
│   ├── Dockerfile
│   ├── app.py               # FastAPI server (TEI-compatible API)
│   └── requirements.txt
│
├── scripts/
│   ├── convert.sh           # ONNX conversion runner
│   ├── convert-to-onnx.py   # PyTorch to ONNX conversion
│   └── Dockerfile.convert   # Conversion environment
│
├── src/
│   ├── index.ts             # Main demo application
│   ├── benchmark.ts         # Backend comparison benchmark
│   └── generate-samples.ts  # Sample document generator
│
├── models/onnx/             # Auto-generated ONNX model (~570MB)
├── samples/                 # Generated sample documents
└── output/                  # Results JSON files
```

## Technical Notes

### ONNX Conversion

The HuggingFace model doesn't include ONNX weights, so we convert them automatically:

```bash
# Runs automatically on first benchmark, or manually:
./scripts/convert.sh
```

This creates `models/onnx/` with:
- `onnx/model.onnx` - ONNX model graph
- `onnx/model.onnx.data` - Model weights (~568MB)
- `tokenizer.json` - Tokenizer configuration
- `config.json` - Model configuration

### Backend Comparison

| Backend | Technology | Pros | Cons |
|---------|------------|------|------|
| **Transformers.js** | ONNX Runtime in Bun | No Python, pure JS | Slower, larger memory |
| **sentence-transformers** | PyTorch + FastAPI | Faster, battle-tested | Requires Python/Docker |
| **TEI** | Rust + HuggingFace | Fastest, production-ready | x86 only, no ARM64 |

### API Compatibility

The Python backend implements a TEI-compatible API:

```bash
# Health check
curl http://localhost:8080/health

# Generate embeddings
curl -X POST http://localhost:8080/embed \
  -H "Content-Type: application/json" \
  -d '{"inputs": "Your text here"}'
```

### Known Limitations

- **llama.cpp / GGUF**: ModernBERT is [not yet supported](https://github.com/ggml-org/llama.cpp/issues/11282)
- **TEI on ARM64**: No official ARM64 images available
- **GPU acceleration**: Current Docker images use CPU mode for portability

## Requirements

- **Docker** with Docker Compose v2
- **Bun** runtime (for local development)
- ~2GB disk space (model weights + ONNX conversion)
- ~4GB RAM (for model loading)

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PYTHON_URL` | `http://localhost:8080` | Embedding backend URL |
| `HF_TOKEN` | (none) | HuggingFace token (optional) |
| `SAMPLES_DIR` | `./samples` | Sample documents directory |
| `OUTPUT_DIR` | `./output` | Output directory for results |

## Model

[freelawproject/modernbert-embed-base_finetune_512](https://huggingface.co/freelawproject/modernbert-embed-base_finetune_512)

- **Architecture**: ModernBERT (encoder-only transformer)
- **Embedding dimensions**: 768
- **Max sequence length**: 512 tokens
- **Use case**: Legal text similarity and search

## License

MIT
