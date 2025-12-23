FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
RUN pip install --no-cache-dir \
    sentence-transformers \
    fastapi \
    uvicorn[standard] \
    pydantic

# Copy application code
COPY app.py .

# Pre-download model during build (optional, comment out to download at runtime)
# This makes the image larger but startup faster
ARG MODEL_ID=freelawproject/modernbert-embed-base_finetune_512
ENV MODEL_ID=${MODEL_ID}
RUN python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('${MODEL_ID}', trust_remote_code=True)"

EXPOSE 8080

# Health check
HEALTHCHECK --interval=10s --timeout=5s --start-period=120s --retries=30 \
    CMD curl -f http://localhost:8080/health || exit 1

CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8080"]
