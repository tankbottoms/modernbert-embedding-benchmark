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
echo -e "${CYAN}║${NC}${BOLD}  Converting Model to ONNX for Transformers.js                                 ${NC}${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

cd "$(dirname "$0")/.."

# Create output directory
mkdir -p models/onnx

# Build conversion image
echo -e "${CYAN}Building conversion container...${NC}"
docker build -t onnx-converter -f scripts/Dockerfile.convert scripts/

# Run conversion
echo ""
echo -e "${YELLOW}Converting model (this may take a few minutes)...${NC}"
docker run --rm -v "$(pwd)/models/onnx:/app/models/onnx" onnx-converter

echo ""
echo -e "${GREEN}✓ Conversion complete!${NC}"
echo -e "${DIM}ONNX model saved to: models/onnx/${NC}"
echo ""
ls -la models/onnx/
