#!/bin/bash
set -e

# Colors
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
DIM='\033[2m'
NC='\033[0m'
BOLD='\033[1m'

echo ""
echo -e "${CYAN}╔══════════════════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║${NC}${BOLD}  ModernBERT Embedding Demo - Local Development Mode                          ${NC}${CYAN}║${NC}"
echo -e "${CYAN}║${NC}${DIM}  Requires a running embedding backend (Python or TEI)                        ${NC}${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Set backend URL (default to localhost)
export PYTHON_URL="${PYTHON_URL:-http://localhost:8080}"

echo -e "${DIM}Backend URL:${NC} ${CYAN}$PYTHON_URL${NC}"
echo ""

# Check if backend is running
echo -e "${DIM}Checking backend connection...${NC}"
if curl -sf "$PYTHON_URL/health" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Backend is running${NC}"
else
    echo -e "${RED}✗ Backend not available at $PYTHON_URL${NC}"
    echo ""
    echo -e "${YELLOW}To start a backend, run one of:${NC}"
    echo -e "  ${DIM}# Start Python sentence-transformers backend:${NC}"
    echo -e "  docker compose --profile arm64 up embedding-arm64 -d"
    echo ""
    echo -e "  ${DIM}# Or start TEI backend (x86 only):${NC}"
    echo -e "  docker compose --profile cpu up tei-cpu -d"
    echo ""
    echo -e "  ${DIM}# Or set a custom URL:${NC}"
    echo -e "  PYTHON_URL=http://your-server:8080 ./run-local.sh"
    echo ""
    exit 1
fi
echo ""

# Create directories
mkdir -p samples output

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    bun install
    echo ""
fi

# Generate sample files if not present
if [ ! -f samples/contract_law_basics.txt ]; then
    echo -e "${YELLOW}Generating sample text files...${NC}"
    bun run src/generate-samples.ts
    echo ""
fi

# Convert ONNX if needed (for Transformers.js support)
if [ ! -f models/onnx/onnx/model.onnx ]; then
    echo -e "${YELLOW}ONNX model not found. Converting for Transformers.js support...${NC}"
    mkdir -p models
    ./scripts/convert.sh
    echo ""
fi

echo -e "${CYAN}Running embedding and search demo...${NC}"
echo ""

# Run the main application
bun run src/index.ts

echo ""
echo -e "${GREEN}Results saved to ./output/results.json${NC}"
