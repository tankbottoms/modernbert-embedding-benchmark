#!/bin/bash
set -e

# Colors
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
DIM='\033[2m'
NC='\033[0m'
BOLD='\033[1m'

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║${NC}${BOLD}  ModernBERT Embedding Benchmark                                              ${NC}${CYAN}║${NC}"
echo -e "${CYAN}║${NC}${DIM}  Comparing Transformers.js (ONNX) vs Python (sentence-transformers)         ${NC}${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Create directories
mkdir -p models samples output

# Generate samples if needed
if [ ! -f samples/contract_law_basics.txt ]; then
    echo -e "${YELLOW}Generating sample text files...${NC}"
    bun run src/generate-samples.ts
    echo ""
fi

# Convert model to ONNX if needed (for Transformers.js backend)
if [ ! -f models/onnx/onnx/model.onnx ]; then
    echo -e "${YELLOW}ONNX model not found. Converting from HuggingFace...${NC}"
    ./scripts/convert.sh
    echo ""
fi

# Install deps if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    bun install
    echo ""
fi

# Detect if we should start the Python backend
START_PYTHON=false
if ! curl -sf http://localhost:8080/health > /dev/null 2>&1; then
    echo -e "${CYAN}Starting Python backend...${NC}"
    START_PYTHON=true

    # Detect architecture for correct profile
    ARCH=$(uname -m)
    if [ "$ARCH" = "aarch64" ] || [ "$ARCH" = "arm64" ]; then
        docker compose --profile arm64 up embedding-arm64 -d 2>/dev/null || {
            echo -e "${YELLOW}Building Python embedding service...${NC}"
            docker build -t embedding-arm64 ./embedding-service
            docker run -d --name embedding-benchmark -p 8080:8080 embedding-arm64
        }
    else
        docker compose --profile cpu up tei-cpu -d 2>/dev/null || {
            echo -e "${YELLOW}Starting TEI CPU...${NC}"
            docker run -d --name tei-benchmark -p 8080:8080 \
                ghcr.io/huggingface/text-embeddings-inference:cpu-1.5 \
                --model-id freelawproject/modernbert-embed-base_finetune_512
        }
    fi

    echo -e "${DIM}Waiting for backend to be ready...${NC}"
    until curl -sf http://localhost:8080/health > /dev/null 2>&1; do
        sleep 2
        echo -n "."
    done
    echo -e " ${GREEN}Ready!${NC}"
    echo ""
fi

# Run benchmark
bun run src/benchmark.ts

# Cleanup if we started the backend
if [ "$START_PYTHON" = true ]; then
    echo ""
    echo -e "${DIM}Stopping backend...${NC}"
    docker compose down --remove-orphans 2>/dev/null || \
        docker rm -f embedding-benchmark tei-benchmark 2>/dev/null || true
fi

echo ""
echo -e "${GREEN}Benchmark complete!${NC} ${DIM}Results in ./output/benchmark.json${NC}"
