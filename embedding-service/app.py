"""
Sentence-Transformers Embedding Service
ARM64-compatible alternative to TEI for ModernBERT embeddings
"""

import os
import time
from contextlib import asynccontextmanager
from typing import Union

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer

MODEL_ID = os.getenv("MODEL_ID", "freelawproject/modernbert-embed-base_finetune_512")

# Global model instance
model: SentenceTransformer = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load model on startup"""
    global model
    print(f"Loading model: {MODEL_ID}")
    start = time.time()
    model = SentenceTransformer(MODEL_ID, trust_remote_code=True)
    print(f"Model loaded in {time.time() - start:.2f}s")
    print(f"Embedding dimension: {model.get_sentence_embedding_dimension()}")
    yield
    print("Shutting down...")


app = FastAPI(
    title="Embedding Service",
    description="ARM64-compatible embedding service using sentence-transformers",
    lifespan=lifespan,
)


class EmbedRequest(BaseModel):
    """Request body for embedding endpoint - TEI compatible"""
    inputs: Union[str, list[str]]
    truncate: bool = True


class EmbedResponse(BaseModel):
    """Response for embedding endpoint"""
    embeddings: list[list[float]]


@app.get("/health")
async def health():
    """Health check endpoint"""
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {"status": "ok", "model": MODEL_ID}


@app.post("/embed")
async def embed(request: EmbedRequest) -> list[list[float]]:
    """
    Generate embeddings for input text(s).
    Returns embeddings in TEI-compatible format.
    """
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    # Handle both single string and list of strings
    texts = request.inputs if isinstance(request.inputs, list) else [request.inputs]

    try:
        embeddings = model.encode(
            texts,
            convert_to_numpy=True,
            normalize_embeddings=True,
        )
        return embeddings.tolist()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/info")
async def info():
    """Model information endpoint"""
    if model is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return {
        "model_id": MODEL_ID,
        "embedding_dimension": model.get_sentence_embedding_dimension(),
        "max_seq_length": model.max_seq_length,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
