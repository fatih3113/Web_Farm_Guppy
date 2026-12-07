from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from app.model import engine
from app.fish_counter import fish_counter
from app.dataset_config import GUPPY_HEALTH_CLASSES, CLASS_SYMPTOMS, CLASS_RECOMMENDATIONS

app = FastAPI(
    title="GuppyHub AI Health Detection API",
    version="1.0.0",
    description="Internal Computer Vision Service for Guppy Fish Health Inspection"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {
        "service": "GuppyHub AI Health Detection",
        "status": "healthy",
        "is_model_loaded": engine.is_model_loaded,
        "classes_count": len(GUPPY_HEALTH_CLASSES)
    }

@app.get("/classes")
def get_supported_classes():
    return {
        "classes": GUPPY_HEALTH_CLASSES,
        "symptoms": CLASS_SYMPTOMS,
        "recommendations": CLASS_RECOMMENDATIONS
    }

@app.post("/predict")
async def predict_guppy_health(file: UploadFile = File(...)):
    # Validate content type
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(
            status_code=400,
            detail="Format file tidak didukung. Harap upload gambar berekstensi JPEG, PNG, atau WebP."
        )

    # Read bytes
    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Ukuran gambar maksimal adalah 10 MB."
        )

    result = engine.predict(image_bytes)
    return result

@app.post("/count-fish")
async def count_fish_in_image(
    file: UploadFile = File(...),
    sensitivity: str = Query("medium", regex="^(low|medium|high)$"),
):
    if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(
            status_code=400,
            detail="Format file tidak didukung. Harap upload gambar berekstensi JPEG, PNG, atau WebP.",
        )

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Ukuran gambar maksimal adalah 10 MB.",
        )

    return fish_counter.count(image_bytes, sensitivity=sensitivity)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
