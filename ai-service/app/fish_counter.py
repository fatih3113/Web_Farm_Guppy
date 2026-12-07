import base64
import io
import cv2
import numpy as np
from PIL import Image


SENSITIVITY_CONFIG = {
    "low": {
        "min_area_ratio": 0.0018,
        "max_area_ratio": 0.25,
        "canny_thresh": (50, 140),
        "morph_iter": 2,
        "label": "Rendah (Ikan Dewasa / Ukuran Besar)",
    },
    "medium": {
        "min_area_ratio": 0.0007,
        "max_area_ratio": 0.22,
        "canny_thresh": (35, 110),
        "morph_iter": 2,
        "label": "Sedang (Standar Guppy)",
    },
    "high": {
        "min_area_ratio": 0.00025,
        "max_area_ratio": 0.20,
        "canny_thresh": (25, 90),
        "morph_iter": 1,
        "label": "Tinggi (Burayak / Ikan Kecil)",
    },
}


class FishCounterEngine:
    """
    Deterministic Computer Vision fish counter using OpenCV.
    Detects fish silhouettes via adaptive background/foreground contrast,
    morphological cleanup, and contour area filtering, then returns an
    annotated image with numbered markers.
    """

    def count(self, image_bytes: bytes, sensitivity: str = "medium") -> dict:
        sens_key = sensitivity if sensitivity in SENSITIVITY_CONFIG else "medium"
        cfg = SENSITIVITY_CONFIG[sens_key]

        try:
            pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            img_rgb = np.array(pil_img)
            img_bgr = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR)

            # Resize large images for consistent contour scaling
            orig_h, orig_w = img_bgr.shape[:2]
            max_dim = 960
            if max(orig_h, orig_w) > max_dim:
                scale = max_dim / float(max(orig_h, orig_w))
                img_bgr = cv2.resize(
                    img_bgr,
                    (int(orig_w * scale), int(orig_h * scale)),
                    interpolation=cv2.INTER_AREA,
                )

            h, w = img_bgr.shape[:2]
            total_pixels = float(h * w)

            # Convert to grayscale & LAB lightness
            gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
            clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
            enhanced = clahe.apply(gray)
            blurred = cv2.GaussianBlur(enhanced, (7, 7), 0)

            # Determine if background is mostly bright (white bucket/styrofoam) or dark (aquarium)
            border_pixels = np.concatenate(
                [blurred[0, :], blurred[-1, :], blurred[:, 0], blurred[:, -1]]
            )
            is_light_bg = np.median(border_pixels) > 127

            # Adaptive threshold + Otsu combination for robust segmentation
            if is_light_bg:
                _, otsu_mask = cv2.threshold(
                    blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
                )
                adap_mask = cv2.adaptiveThreshold(
                    blurred,
                    255,
                    cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                    cv2.THRESH_BINARY_INV,
                    31,
                    7,
                )
            else:
                _, otsu_mask = cv2.threshold(
                    blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU
                )
                adap_mask = cv2.adaptiveThreshold(
                    blurred,
                    255,
                    cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                    cv2.THRESH_BINARY,
                    31,
                    -7,
                )

            combined = cv2.bitwise_and(otsu_mask, adap_mask)

            # Also incorporate strong color saturation (vivid Guppy fins/bodies)
            hsv = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)
            sat_mask = cv2.inRange(hsv[:, :, 1], 55, 255)
            mask = cv2.bitwise_or(combined, cv2.bitwise_and(sat_mask, otsu_mask))

            # Morphological cleanup to remove water-ripple noise & separate slight touches
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
            mask = cv2.morphologyEx(
                mask, cv2.MORPH_OPEN, kernel, iterations=cfg["morph_iter"]
            )
            mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=1)

            contours, _ = cv2.findContours(
                mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
            )

            min_area = total_pixels * cfg["min_area_ratio"]
            max_area = total_pixels * cfg["max_area_ratio"]

            detections = []
            annotated = img_bgr.copy()

            # Sort contours top-to-bottom, left-to-right for readable numbering
            valid_boxes = []
            for cnt in contours:
                area = cv2.contourArea(cnt)
                if area < min_area or area > max_area:
                    continue

                x, y, bw, bh = cv2.boundingRect(cnt)
                # Reject extreme thin border artifacts
                if bw < 6 or bh < 6:
                    continue
                aspect = max(bw / float(bh), bh / float(bw))
                if aspect > 9.0:
                    continue

                valid_boxes.append((x, y, bw, bh, int(area)))

            valid_boxes.sort(key=lambda b: (b[1] // 40, b[0]))

            # Draw Coral (#DF4A2E -> BGR 46, 74, 223) boxes & Abyssal (#0B2538 -> BGR 56, 37, 11) badges
            coral_bgr = (46, 74, 223)
            abyss_bgr = (56, 37, 11)

            for idx, (x, y, bw, bh, area) in enumerate(valid_boxes, start=1):
                cv2.rectangle(annotated, (x, y), (x + bw, y + bh), coral_bgr, 2)

                label = f"#{idx}"
                (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 2)
                badge_y = max(y - 6, th + 6)
                cv2.rectangle(
                    annotated,
                    (x, badge_y - th - 6),
                    (x + tw + 8, badge_y + 2),
                    abyss_bgr,
                    -1,
                )
                cv2.putText(
                    annotated,
                    label,
                    (x + 4, badge_y - 2),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (255, 255, 255),
                    2,
                    cv2.LINE_AA,
                )

                detections.append(
                    {
                        "id": idx,
                        "x": int(x),
                        "y": int(y),
                        "width": int(bw),
                        "height": int(bh),
                        "area_px": area,
                    }
                )

            _, buf = cv2.imencode(".jpg", annotated, [cv2.IMWRITE_JPEG_QUALITY, 90])
            encoded_img = base64.b64encode(buf).decode("utf-8")

            return {
                "status": "SUCCESS",
                "fish_count": len(detections),
                "sensitivity": sens_key,
                "sensitivity_label": cfg["label"],
                "method": "OpenCV Adaptive Contrast & Contour Segmentation",
                "background_detected": "Terang (Wadah/Bak Putih)"
                if is_light_bg
                else "Gelap (Akuarium)",
                "image_width": w,
                "image_height": h,
                "detections": detections,
                "annotated_image": f"data:image/jpeg;base64,{encoded_img}",
                "note": (
                    "Hasil perhitungan didasarkan pada deteksi kontur visual OpenCV. "
                    "Untuk akurasi terbaik, foto dari atas wadah terang dengan ikan tidak saling menumpuk."
                ),
            }
        except Exception as e:
            return {
                "status": "ERROR",
                "fish_count": 0,
                "message": f"Gagal memproses perhitungan ikan: {str(e)}",
            }


fish_counter = FishCounterEngine()
