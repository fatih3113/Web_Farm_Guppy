import os
import io
import torch
import torch.nn as nn
from PIL import Image
import torchvision.transforms as transforms
from app.dataset_config import GUPPY_HEALTH_CLASSES, CLASS_SYMPTOMS, CLASS_RECOMMENDATIONS

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "guppy_classifier_v1.pth")
HF_HEALTH_MODEL_ID = os.getenv("HF_HEALTH_MODEL_ID", "").strip()
HF_TOKEN = os.getenv("HF_TOKEN", "").strip() or None

class GuppyHealthCNN(nn.Module):
    def __init__(self, num_classes=len(GUPPY_HEALTH_CLASSES)):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
        )
        self.classifier = nn.Sequential(
            nn.AdaptiveAvgPool2d((4, 4)),
            nn.Flatten(),
            nn.Linear(128 * 4 * 4, 128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, num_classes)
        )

    def forward(self, x):
        return self.classifier(self.features(x))

class InferenceEngine:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.is_model_loaded = False
        self.backend_type = None  # "local_cnn" | "huggingface"
        self.model = None
        self.hf_pipeline = None

        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

        self._load_model()

    def _map_hf_label(self, raw_label: str) -> str:
        upper = raw_label.upper()
        if any(k in upper for k in ["HEALTHY", "SEHAT", "NORMAL"]):
            return "HEALTHY"
        if any(k in upper for k in ["SICK", "SAKIT", "DISEASE", "ROT", "ICH", "SPOT", "FUNGUS", "VELVET", "DROPSY"]):
            return "SICK"
        return "UNCERTAIN"

    def _load_model(self):
        # Priority 1: Local trained PyTorch .pth weights
        if os.path.exists(MODEL_PATH):
            try:
                self.model = GuppyHealthCNN()
                state_dict = torch.load(MODEL_PATH, map_location=self.device)
                self.model.load_state_dict(state_dict)
                self.model.to(self.device)
                self.model.eval()
                self.is_model_loaded = True
                self.backend_type = "local_cnn"
                return
            except Exception as e:
                print(f"[Warning] Failed loading local model: {e}")

        # Priority 2: Hugging Face Hub image-classification model via HF_HEALTH_MODEL_ID
        if HF_HEALTH_MODEL_ID:
            try:
                from transformers import pipeline
                self.hf_pipeline = pipeline(
                    "image-classification",
                    model=HF_HEALTH_MODEL_ID,
                    token=HF_TOKEN,
                    device=0 if torch.cuda.is_available() else -1,
                )
                self.is_model_loaded = True
                self.backend_type = "huggingface"
                return
            except Exception as e:
                print(f"[Warning] Failed loading Hugging Face model '{HF_HEALTH_MODEL_ID}': {e}")

        self.is_model_loaded = False

    def predict(self, image_bytes: bytes) -> dict:
        """
        Runs real PyTorch or Hugging Face inference if configured.
        If neither local weights nor HF_HEALTH_MODEL_ID is configured, returns honest
        MODEL_UNCONFIGURED status WITHOUT faking predictions or confidence scores.
        """
        if not self.is_model_loaded:
            return {
                "status": "MODEL_UNCONFIGURED",
                "is_model_loaded": False,
                "message": (
                    "Model AI Guppy Health Detection belum dikonfigurasi (file .pth tidak ditemukan dan HF_HEALTH_MODEL_ID kosong). "
                    "Sesuai prinsip transparansi, sistem tidak menghasilkan skor acak atau diagnosa palsu."
                ),
                "model_version": "guppy-cnn-v1.0 (uninitialized)",
                "classes_supported": GUPPY_HEALTH_CLASSES,
            }

        try:
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

            if self.backend_type == "huggingface" and self.hf_pipeline is not None:
                preds = self.hf_pipeline(image)
                top = preds[0]
                raw_label = str(top["label"])
                pred_class = self._map_hf_label(raw_label)
                confidence = float(top["score"])
                return {
                    "status": "SUCCESS",
                    "is_model_loaded": True,
                    "predicted_class": pred_class,
                    "confidence_score": round(confidence, 4),
                    "detected_symptoms": f"Klasifikasi Hugging Face ({HF_HEALTH_MODEL_ID}): {raw_label}",
                    "recommendations": CLASS_RECOMMENDATIONS.get(pred_class, "Pantau kondisi ikan dan kualitas air."),
                    "model_version": f"hf:{HF_HEALTH_MODEL_ID}",
                    "disclaimer": (
                        "Hasil analisis berbasis computer vision merupakan skrining visual awal "
                        "dan bukan pengganti diagnosa definitif dokter hewan atau praktisi perikanan."
                    ),
                }

            tensor = self.transform(image).unsqueeze(0).to(self.device)

            with torch.no_grad():
                outputs = self.model(tensor)
                probabilities = torch.softmax(outputs, dim=1)[0]
                conf, pred_idx = torch.max(probabilities, dim=0)

                pred_class = GUPPY_HEALTH_CLASSES[pred_idx.item()]
                confidence = float(conf.item())

            return {
                "status": "SUCCESS",
                "is_model_loaded": True,
                "predicted_class": pred_class,
                "confidence_score": round(confidence, 4),
                "detected_symptoms": CLASS_SYMPTOMS.get(pred_class, "Analisis visual ikan Guppy"),
                "recommendations": CLASS_RECOMMENDATIONS.get(pred_class, "Konsultasikan dengan pakar ikan hias."),
                "model_version": "guppy-cnn-v1.0-real",
                "disclaimer": (
                    "Hasil analisis berbasis computer vision merupakan skrining visual awal "
                    "dan bukan pengganti diagnosa definitif dokter hewan atau praktisi perikanan."
                ),
            }
        except Exception as e:
            return {
                "status": "ERROR",
                "is_model_loaded": True,
                "message": f"Gagal memproses gambar: {str(e)}",
            }

engine = InferenceEngine()
