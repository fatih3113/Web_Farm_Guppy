"""
Guppy Vision Dataset Specification & Evaluation Pipeline.
This module documents the dataset structure, annotation guidelines, and train/val/test splits
for Guppy Disease and Health Detection.
"""

from typing import List, Dict

GUPPY_HEALTH_CLASSES: List[str] = [
    "HEALTHY",
    "FIN_ROT",
    "ICH_WHITE_SPOT",
    "FUNGAL_INFECTION",
    "VELVET_DISEASE",
    "TAIL_DAMAGE",
    "UNCERTAIN"
]

CLASS_SYMPTOMS: Dict[str, str] = {
    "HEALTHY": "Sirip utuh jernih, sisik mengkilap tanpa bercak, warna cerah, mata bening, dan postur tubuh proporsional.",
    "FIN_ROT": "Tepi sirip ekor atau dorsal terlihat terkikis, bergerigi, menghitam atau memutih kemerahan akibat infeksi bakteri Aeromonas/Pseudomonas.",
    "ICH_WHITE_SPOT": "Terdapat bintik-bintik putih menyerupai butiran garam di sekujur badan, insang, atau sirip (parasit Ichthyophthirius multifiliis).",
    "FUNGAL_INFECTION": "Tumbuh lapisan putih seperti kapas (cotton-wool growth) pada luka permukaan tubuh atau sirip (Saprolegnia).",
    "VELVET_DISEASE": "Lapisan debu halus berwarna kekuningan/emas atau karat pada kulit dan sirip, ikan sering menggesekkan badan (Piscinoodinium).",
    "TAIL_DAMAGE": "Sirip sobek mekanis akibat perkelahian atau terjepit dekorasi, namun jaringan tepi tidak menunjukkan infeksi aktif.",
    "UNCERTAIN": "Indikasi visual tidak cukup jelas, pencahayaan foto kurang, atau sudut pandang tidak memperlihatkan bagian tubuh yang terinfeksi."
}

CLASS_RECOMMENDATIONS: Dict[str, str] = {
    "HEALTHY": "Pertahankan kualitas air dengan pergantian 20-30% air per minggu, berikan pakan hidup berkualitas (artemia/jentik steril), dan jaga stabilitas suhu 24-27°C.",
    "FIN_ROT": "Karantina ikan di wadah terpisah. Lakukan water change 50%, tambahkan garam ikan 1-2 gr/liter air, dan berikan obat antibakteri (seperti Acriflavine atau Tetracycline) sesuai dosis.",
    "ICH_WHITE_SPOT": "Tingkatkan suhu air akuarium karantina secara bertahap ke 28-30°C. Berikan pengobatan Methylene Blue atau Malachite Green serta aerasi oksigen maksimal selama 5-7 hari.",
    "FUNGAL_INFECTION": "Isolasi ikan. Berikan larutan antifungi (Methylene Blue / Blitz Icht) dikombinasikan dengan garam ikan. Pastikan wadah karantina bersih dan steril.",
    "VELVET_DISEASE": "Redupkan pencahayaan wadah karantina (parasit menyukai cahaya). Berikan obat khusus velvet berbahan aktif tembaga (copper sulfate) atau acriflavine dengan aerasi kuat.",
    "TAIL_DAMAGE": "Jaga air tetap steril, beri sedikit garam ikan (1 gr/liter) dan daun ketapang tua untuk mencegah infeksi sekunder bakteri selama proses regenerasi sirip.",
    "UNCERTAIN": "Ambil ulang foto dengan pencahayaan terang dari sisi samping (lateral view) saat ikan berenang tenang di dekat kaca depan."
}
