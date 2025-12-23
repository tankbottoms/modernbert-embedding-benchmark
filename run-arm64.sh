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
echo -e "${CYAN}║${NC}${BOLD}  ModernBERT Embedding Demo - ARM64 Mode                                       ${NC}${CYAN}║${NC}"
echo -e "${CYAN}║${NC}${DIM}  Backend: sentence-transformers + FastAPI                                     ${NC}${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Clean up function
cleanup() {
    echo ""
    echo -e "${DIM}Cleaning up...${NC}"
    docker compose --profile arm64 down --remove-orphans 2>/dev/null || true
    echo -e "${GREEN}Done!${NC}"
}

trap cleanup EXIT

# Create necessary directories
mkdir -p models samples output

# Install deps if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    bun install
fi

# Generate sample files if needed
if [ ! -f samples/contract_law_basics.txt ]; then
    echo -e "${YELLOW}Generating sample text files...${NC}"
    bun run src/generate-samples.ts
fi

# Convert ONNX if needed
if [ ! -f models/onnx/onnx/model.onnx ]; then
    echo -e "${YELLOW}ONNX model not found. Converting for Transformers.js...${NC}"
    ./scripts/convert.sh
fi

echo ""
echo -e "${CYAN}Building ARM64 embedding service...${NC}"
echo -e "${DIM}This may take several minutes on first run (building + downloading model)${NC}"
echo ""

docker compose --profile arm64 up --build --abort-on-container-exit

echo ""
echo -e "${GREEN}Results saved to ./output/results.json${NC}"
