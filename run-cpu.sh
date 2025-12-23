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
echo -e "${CYAN}║${NC}${BOLD}  ModernBERT Embedding Demo - CPU Mode                                         ${NC}${CYAN}║${NC}"
echo -e "${CYAN}║${NC}${DIM}  Backend: sentence-transformers + FastAPI (cross-platform)                    ${NC}${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Clean up function
cleanup() {
    echo ""
    echo -e "${DIM}Cleaning up...${NC}"
    docker compose --profile arm64 down --remove-orphans 2>/dev/null || \
        docker rm -f embedding-cpu 2>/dev/null || true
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

# Generate sample files if not present
if [ ! -f samples/contract_law_basics.txt ]; then
    echo -e "${YELLOW}Generating sample text files...${NC}"
    bun run src/generate-samples.ts
fi

# Convert ONNX if needed
if [ ! -f models/onnx/onnx/model.onnx ]; then
    echo -e "${YELLOW}ONNX model not found. Converting from HuggingFace...${NC}"
    ./scripts/convert.sh
fi

echo ""
echo -e "${CYAN}Starting Python embedding service (CPU mode)...${NC}"
echo -e "${DIM}This may take a few minutes on first run (downloading model)...${NC}"
echo ""

# Start Python backend
docker compose --profile arm64 up embedding-arm64 -d 2>/dev/null || {
    echo -e "${YELLOW}Building Python embedding service...${NC}"
    docker build -t embedding-cpu ./embedding-service
    docker run -d --name embedding-cpu -p 8080:8080 embedding-cpu
}

# Wait for backend
echo -e "${DIM}Waiting for backend to be ready...${NC}"
until curl -sf http://localhost:8080/health > /dev/null 2>&1; do
    sleep 2
    echo -n "."
done
echo -e " ${GREEN}Ready!${NC}"
echo ""

# Run the main demo
echo -e "${CYAN}Running embedding demo...${NC}"
bun run src/index.ts

echo ""
echo -e "${GREEN}Results saved to ./output/results.json${NC}"
