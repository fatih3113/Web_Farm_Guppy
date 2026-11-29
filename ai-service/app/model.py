import os
import io
import torch
import torch.nn as nn
from PIL import Image
import torchvision.transforms as transforms
from app.dataset_config import GUPPY_HEALTH_CLASSES, CLASS_SYMPTOMS, CLASS_RECOMMENDATIONS

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "guppy_classifier_v1.pth")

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
        self.model = None

        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

        self._load_model()

    def _load_model(self):
        if os.path.exists(MODEL_PATH):
            try:
                self.model = GuppyHealthCNN()
                state_dict = torch.load(MODEL_PATH, map_location=self.device)
                self.model.load_state_dict(state_dict)
                self.model.to(self.device)
                self.model.eval()
                self.is_model_loaded = True
            except Exception as e:
                print(f"[Warning] Failed loading model: {e}")
                self.is_model_loaded = False
        else:
            self.is_model_loaded = False

    def predict(self, image_bytes: bytes) -> dict:
        """
        Runs real PyTorch inference if weights exist.
        If model weights are not yet trained/available, returns honest UNCONFIGURED status
        WITHOUT faking predictions or confidence scores.
        """
        if not self.is_model_loaded:
            return {
                "status": "MODEL_UNCONFIGURED",
                "is_model_loaded": False,
                "message": (
                    "Model AI Guppy Health Detection belum dilatih dengan dataset bobot final (.pth). "
                    "Sesuai prinsip transparansi, sistem tidak menghasilkan skor acak atau diagnosa palsu."
                ),
                "model_version": "guppy-cnn-v1.0 (uninitialized)",
                "classes_supported": GUPPY_HEALTH_CLASSES,
            }

        try:
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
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
