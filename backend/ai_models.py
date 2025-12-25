import torch
from transformers import CLIPProcessor, CLIPModel, pipeline
from PIL import Image
import io
from typing import Dict, Any, Optional


class AIInspectionSystem:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"

        # Unified labels (snake_case for frontend compatibility)
        self.labels = ["crack", "damp", "exposed_wiring", "normal"]

        # Lazy-loaded models
        self.clip_model = None
        self.clip_processor = None
        self.text_classifier = None

        # Risk Mapping
        self.risk_map = {
            "normal": "LOW",
            "damp": "MEDIUM",
            "crack": "HIGH",
            "exposed_wiring": "CRITICAL"
        }

        # Suggestion Mapping
        self.suggestions_map = {
            "normal": ["No issues detected", "Maintain regular maintenance schedule"],
            "damp": ["Allow surface to dry", "Apply waterproof cement coating", "Repaint with anti-fungal paint"],
            "crack": ["Seal crack with cement putty", "Repaint after curing", "Monitor for further movement"],
            "exposed_wiring": ["Electrical hazard detected", "Avoid touching the area", "Turn off main power if possible", "Contact a licensed electrician"]
        }

        # Professional Mapping
        self.pro_map = {
            "exposed_wiring": "electrician",
            "damp": "plumber",
            "crack": "mason",
            "normal": "none"
        }

    # ---------- Lazy Loaders ----------
    def load_clip(self):
        if self.clip_model is None:
            self.clip_model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32").to(self.device)
            self.clip_processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

    def load_text_model(self):
        if self.text_classifier is None:
            self.text_classifier = pipeline(
                "zero-shot-classification",
                model="facebook/bart-large-mnli",
                device=0 if self.device == "cuda" else -1
            )

    # ---------- Image Analysis ----------
    def analyze_image(self, image_bytes: bytes) -> Dict[str, float]:
        self.load_clip()

        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        prompts = [f"a photo of {label.replace('_',' ')}" for label in self.labels]

        inputs = self.clip_processor(
            text=prompts,
            images=image,
            return_tensors="pt",
            padding=True
        ).to(self.device)

        with torch.no_grad():
            outputs = self.clip_model(**inputs)
            probs = outputs.logits_per_image.softmax(dim=1)[0].cpu().numpy()

        return {label: float(score) for label, score in zip(self.labels, probs)}

    # ---------- Text Analysis ----------
    def analyze_text(self, text: str) -> Dict[str, float]:
        self.load_text_model()
        result = self.text_classifier(text, self.labels)
        return {label: float(score) for label, score in zip(result["labels"], result["scores"])}

    # ---------- Main Inference ----------
    def inspect(self, image_bytes: Optional[bytes] = None, text: Optional[str] = None) -> Dict[str, Any]:
        image_scores = self.analyze_image(image_bytes) if image_bytes else None
        text_scores = self.analyze_text(text) if text else None

        final_scores = {}

        for label in self.labels:
            i = image_scores.get(label, 0) if image_scores else 0
            t = text_scores.get(label, 0) if text_scores else 0

            if image_scores and text_scores:
                final_scores[label] = (i * 0.6) + (t * 0.4)
            elif image_scores:
                final_scores[label] = i
            elif text_scores:
                final_scores[label] = t
            else:
                final_scores[label] = 0

        best_label = max(final_scores, key=final_scores.get)
        confidence = round(float(final_scores[best_label]), 2)

        return {
            "issue": best_label,
            "confidence": confidence,
            "risk_level": self.risk_map[best_label],
            "suggestions": self.suggestions_map[best_label],
            "recommended_professional": self.pro_map[best_label]
        }
