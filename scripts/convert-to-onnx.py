#!/usr/bin/env python3
"""
Convert HuggingFace model to ONNX format for Transformers.js
Uses torch.onnx.export directly for compatibility
"""

import os
import json
import shutil
from pathlib import Path

import torch
from transformers import AutoModel, AutoTokenizer, AutoConfig

MODEL_ID = "freelawproject/modernbert-embed-base_finetune_512"
OUTPUT_DIR = Path("./models/onnx")
ONNX_DIR = OUTPUT_DIR / "onnx"  # Transformers.js expects onnx/ subdirectory


def main():
    print(f"Converting {MODEL_ID} to ONNX format...")
    print(f"Output directory: {OUTPUT_DIR}")

    # Create output directories
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ONNX_DIR.mkdir(parents=True, exist_ok=True)

    # Load model and tokenizer
    print("\nLoading model...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID, trust_remote_code=True)
    model = AutoModel.from_pretrained(MODEL_ID, trust_remote_code=True)
    config = AutoConfig.from_pretrained(MODEL_ID, trust_remote_code=True)

    model.eval()

    # Save tokenizer and config
    print("Saving tokenizer and config...")
    tokenizer.save_pretrained(str(OUTPUT_DIR))
    config.save_pretrained(str(OUTPUT_DIR))

    # Create dummy input
    dummy_text = "This is a sample text for ONNX export."
    inputs = tokenizer(dummy_text, return_tensors="pt", padding=True, truncation=True)

    # Export to ONNX (in onnx/ subdirectory for Transformers.js compatibility)
    print("\nExporting to ONNX...")
    onnx_path = ONNX_DIR / "model.onnx"

    # Get dynamic axes
    dynamic_axes = {
        "input_ids": {0: "batch_size", 1: "sequence_length"},
        "attention_mask": {0: "batch_size", 1: "sequence_length"},
        "last_hidden_state": {0: "batch_size", 1: "sequence_length"},
    }

    with torch.no_grad():
        torch.onnx.export(
            model,
            (inputs["input_ids"], inputs["attention_mask"]),
            str(onnx_path),
            input_names=["input_ids", "attention_mask"],
            output_names=["last_hidden_state"],
            dynamic_axes=dynamic_axes,
            opset_version=14,
            do_constant_folding=True,
        )

    # Verify the export
    print("\nVerifying ONNX model...")
    import onnx
    onnx_model = onnx.load(str(onnx_path))
    onnx.checker.check_model(onnx_model)

    # Create a config file for Transformers.js
    # This tells Transformers.js how to load the model
    tjs_config = {
        "model_type": config.model_type if hasattr(config, "model_type") else "bert",
        "architectures": getattr(config, "architectures", ["BertModel"]),
    }

    print(f"\n✓ Model successfully converted to ONNX!")
    print(f"  Location: {OUTPUT_DIR.absolute()}")
    print(f"\nFiles created:")
    for f in sorted(OUTPUT_DIR.iterdir()):
        if f.is_dir():
            print(f"  {f.name}/")
            for sub in sorted(f.iterdir()):
                size = sub.stat().st_size / 1024 / 1024
                print(f"    {sub.name}: {size:.2f} MB")
        else:
            size = f.stat().st_size / 1024 / 1024
            print(f"  {f.name}: {size:.2f} MB")


if __name__ == "__main__":
    main()
