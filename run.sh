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
echo -e "${CYAN}║${NC}${BOLD}  ModernBERT Embedding Demo                                                    ${NC}${CYAN}║${NC}"
echo -e "${CYAN}║${NC}${DIM}  Auto-detecting platform and backend...                                       ${NC}${CYAN}║${NC}"
echo -e "${CYAN}╚══════════════════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Detect architecture
ARCH=$(uname -m)
echo -e "${DIM}Architecture:${NC} ${CYAN}$ARCH${NC}"

# Detect GPU
HAS_NVIDIA=false
if command -v nvidia-smi &> /dev/null; then
    if nvidia-smi &> /dev/null; then
        HAS_NVIDIA=true
        echo -e "${DIM}NVIDIA GPU:${NC} ${GREEN}Detected${NC}"
    fi
fi

# Select profile based on platform
if [ "$ARCH" = "aarch64" ] || [ "$ARCH" = "arm64" ]; then
    echo -e "${DIM}Selected:${NC} ${CYAN}ARM64 (sentence-transformers)${NC}"
    echo ""
    exec ./run-arm64.sh
elif [ "$HAS_NVIDIA" = true ]; then
    echo -e "${DIM}Selected:${NC} ${CYAN}NVIDIA GPU (TEI)${NC}"
    echo ""
    echo -e "${YELLOW}Note: TEI NVIDIA profile requires x86_64 architecture${NC}"
    exec ./run-cpu.sh
else
    echo -e "${DIM}Selected:${NC} ${CYAN}CPU (sentence-transformers)${NC}"
    echo ""
    exec ./run-cpu.sh
fi
