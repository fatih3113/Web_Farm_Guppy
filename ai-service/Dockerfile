# ─────────────────────────────────────────────
# GuppyHub AI Health Detection — FastAPI Service
# ─────────────────────────────────────────────
# Uses python:3.11-slim for smaller image size.
# PyTorch CPU-only variant keeps image < 1 GB.
# ─────────────────────────────────────────────
FROM python:3.11-slim AS base

WORKDIR /app

# Install OS-level deps (OpenCV headless needs libgl)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 \
    libsm6 \
    libxrender1 \
    libxext6 \
    && rm -rf /var/lib/apt/lists/*

# ─────────────────────────────────────────────
# Install Python dependencies
# ─────────────────────────────────────────────
COPY requirements.txt .

# Install PyTorch CPU-only first (saves ~1 GB vs full CUDA build)
# Then install remaining deps from requirements.txt
RUN pip install --no-cache-dir \
    torch==2.2.1+cpu \
    torchvision==0.17.1+cpu \
    --index-url https://download.pytorch.org/whl/cpu \
  && pip install --no-cache-dir \
    fastapi==0.110.0 \
    "uvicorn[standard]==0.28.0" \
    pydantic==2.6.4 \
    python-multipart==0.0.9 \
    numpy==1.26.4 \
    pillow==10.2.0 \
    "opencv-python-headless==4.9.0.80" \
    scikit-learn==1.4.1.post1 \
    huggingface-hub==0.23.2 \
    transformers==4.40.2

# ─────────────────────────────────────────────
# Copy application code
# ─────────────────────────────────────────────
COPY app ./app

# Models directory — trained .pth weights are mounted here at runtime
# or baked in during a custom build. Empty dir is fine: service will
# report MODEL_UNCONFIGURED transparently.
RUN mkdir -p /app/models

VOLUME ["/app/models"]

# Non-root user
RUN useradd -m -u 1001 aiservice && chown -R aiservice:aiservice /app
USER aiservice

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
