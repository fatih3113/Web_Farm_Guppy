# GuppyHub — Premium Guppy E-Commerce, Farm Management & AI Health Platform

GuppyHub adalah platform e-commerce dan operasional bisnis digital komersial untuk peternakan ikan hias Guppy. Platform ini menghubungkan penghobi dan pembiak (*breeders*) dengan katalog galur murni (*pure strain*), sistem reservasi stok otomatis, validasi rute transit ikan hidup (*live fish express*), pembayaran digital Midtrans, notifikasi WhatsApp Business, serta layanan computer vision untuk penapisan awal kesehatan ikan Guppy.

---

## 1. Arsitektur Sistem & Direktori

GuppyHub dirancang dengan arsitektur **Modular Monolith**:

```
d:/FarmGuppy/
├── backend/                  # NestJS Modular Backend
│   ├── prisma/
│   │   ├── schema.prisma     # Skema database lengkap (PostgreSQL)
│   │   └── seed.ts           # Seeding admin terproteksi, strain, shipping zone
│   └── src/
│       ├── auth/             # JWT Auth (Customer & Admin), Role-Based Guard
│       ├── products/         # Manajemen katalog, strain, stok, galeri ikan
│       ├── cart/             # Keranjang belanja dengan validasi stok unik
│       ├── orders/           # Checkout, kalkulasi atomic, reservasi stok 1 jam
│       ├── payments/         # Integrasi Midtrans Snap & webhook signature verifier
│       ├── shipping/         # Validasi ketahanan rute pengiriman ikan hidup (DOA)
│       ├── whatsapp/         # Notifikasi pesanan via WhatsApp Business Cloud API
│       ├── ai/               # HTTP client internal ke microservice FastAPI
│       ├── admin/            # Dashboard metrik bisnis, orders, customer list
│       └── common/           # Filter error, roles guard, HTTP exceptions
│
├── frontend/                 # React 18 + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/customer/   # Homepage editorial, Catalog, Detail, Cart, Checkout
│   │   ├── pages/admin/      # Dashboard manajemen pesanan, stok, pelanggan
│   │   ├── pages/ai/         # AI Guppy Health Inspection dropzone & result
│   │   ├── pages/auth/       # Login & Register
│   │   ├── components/       # CustomerNavbar, ProductCard, UI components
│   │   ├── stores/           # Zustand Auth Store
│   │   └── services/         # Axios API Client dengan bearer interceptor
│
├── ai-service/               # Python 3.11/3.12 FastAPI Computer Vision
│   ├── app/
│   │   ├── main.py           # FastAPI REST endpoints (/predict, /classes, /health)
│   │   ├── model.py          # PyTorch CNN Inference Engine
│   │   └── dataset_config.py # Taksonomi penyakit, gejala, dan rekomendasi
│   ├── training/             # Script training dataset PyTorch (train.py)
│   └── requirements.txt
│
├── docker-compose.yml        # Orkestrasi PostgreSQL, Redis, Backend, AI, Frontend
├── .env.example              # Template variabel environment
└── README.md
```

---

## 2. Fitur Utama yang Telah Diimplementasikan

### 🐟 E-Commerce & Katalog Galur Murni
- Tampilan editorial bertema **Premium Aquatic** (*Deep Navy, Ocean Blue, Aqua Accent*).
- Menampilkan informasi strain, format pembelian (*Single, Show Pair, Trio*), umur, kondisi karantina, dan identifikasi spesimen individu unik (*unique individual 1 ekor*).
- Pencarian dan filter dinamis berdasarkan strain dan rentang harga.

### 📦 Validasi Khusus Pengiriman Ikan Hidup (Live Fish Transit)
- Ikan hidup memerlukan penanganan khusus: tidak semua ekspedisi dan kota tujuan diizinkan.
- Modul backend memvalidasi kota tujuan saat checkout. Jika rute melebihi batas waktu aman oksigen (misal Papua Barat tanpa cargo udara langsung), checkout ditolak demi keselamatan fauna.
- Komponen biaya transparan: Subtotal Ikan + Ongkir Express + Biaya Packing Khusus (Box Styrofoam tebal + Oksigen Medis Murni).

### 💳 Integrasi Pembayaran Midtrans & Idempotency
- Menggunakan Midtrans Snap Token & Redirect URL.
- Webhook listener dengan verifikasi `SHA512(order_id + status_code + gross_amount + ServerKey)`.
- **Idempotency Guard**: Pembayaran yang sudah berstatus `PAID` tidak akan memicu pengurangan stok atau notifikasi berulang.
- Pelepasan stok otomatis (*stock release*) kembali ke inventaris jika transaksi dibatalkan atau kadaluarsa.

### 📱 Notifikasi WhatsApp Business Cloud API
- Begitu webhook Midtrans menyatakan pembayaran sah, adapter WhatsApp memformat rincian pesanan dan mengirimkannya ke nomor WhatsApp Admin untuk segera dipersiapkan tim farm.
- Dilengkapi mode **Dry-Run Transparan**: jika token WhatsApp belum diisi, payload tercatat di server log tanpa memalsukan status pengiriman.

### 🔬 AI Guppy Health Detection (Tanpa Prediksi Palsu / Anti-Fake AI)
- Microservice Python FastAPI + PyTorch CNN yang siap menerima foto ikan Guppy.
- Kategori terdefinisi: `HEALTHY`, `FIN_ROT`, `ICH_WHITE_SPOT`, `FUNGAL_INFECTION`, `VELVET_DISEASE`, `TAIL_DAMAGE`, `UNCERTAIN`.
- **Prinsip Kejujuran AI**: Jika bobot model `.pth` belum dilatih pada dataset spesifik, sistem secara transparan mengembalikan status `MODEL_UNCONFIGURED` dengan panduan penyiapan dataset, bukan memberikan skor keyakinan acak/palsu.

### 📊 Admin Business Dashboard
- Menampilkan total pendapatan bersih, total pesanan, produk aktif, total stok fisik, pelanggan terdaftar, dan riwayat transaksi.
- Hak akses dilindungi guard backend: Customer tidak dapat mengakses endpoint admin.

---

## 3. Akun Bawaan (Default Seed Accounts)

Setelah menjalankan `prisma db seed`:

| Role | Email | Password | Akses |
|---|---|---|---|
| **ADMIN** | `admin@guppyhub.id` | `AdminGuppyHub2026!` | Dashboard Operasional & Seluruh Manajemen Toko |
| **CUSTOMER** | `budi@example.com` | `Customer2026!` | Belanja Ikan, Keranjang, Checkout, AI Health |

> Catatan: Akun Admin tidak dapat didaftarkan melalui form registrasi publik demi alasan keamanan.

---

## 4. Cara Menjalankan Sistem Secara Lokal

### Prasyarat
- Node.js (v18+) & npm
- Python (3.11 atau 3.12)
- PostgreSQL & Redis (atau jalankan melalui Docker)

### Langkah 1: Setup Backend
```bash
cd backend
npm install
# Salin konfigurasi environment
cp ../.env.example .env
# Jalankan migration & seeding database
npx prisma db push
npm run prisma:seed
# Jalankan NestJS development server
npm run start:dev
```
Backend berjalan di: `http://localhost:4000/api/v1`  
Swagger API Docs: `http://localhost:4000/docs`

### Langkah 2: Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di: `http://localhost:5173`

### Langkah 3: Setup AI Service (FastAPI)
```bash
cd ai-service
python -m venv venv
# Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000 --reload
```
AI Service berjalan di: `http://localhost:8000`  
Docs Swagger AI: `http://localhost:8000/docs`

### Opsi Docker Lengkap (One-Command Startup)
```bash
docker-compose up --build
```
