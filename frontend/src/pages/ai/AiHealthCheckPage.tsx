import React, { useState } from 'react';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { UploadCloud, ShieldAlert, CheckCircle2, AlertCircle, FileSearch } from 'lucide-react';

export const AiHealthCheckPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setErrorMsg(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setErrorMsg('Pilih foto ikan Guppy terlebih dahulu.');
      return;
    }

    if (!isAuthenticated) {
      setErrorMsg('Silakan login terlebih dahulu untuk melakukan analisis kesehatan ikan.');
      return;
    }

    setAnalyzing(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await api.post('/ai/guppy-health/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(res.data);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Gagal memproses gambar pada microservice AI.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-aquatic-ocean">
            Pemeriksaan Visual Digital
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-aquatic-navy mt-1 tracking-tight">
            AI Guppy Health Detection
          </h1>
          <p className="text-xs sm:text-sm text-aquatic-muted mt-2 leading-relaxed">
            Gunakan teknologi computer vision untuk mendeteksi indikasi awal penyakit umum ikan Guppy
            (Fin Rot, Ich/White Spot, infeksi jamur, Velvet, atau kerusakan sirip).
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {errorMsg}
          </div>
        )}

        <div className="bg-white rounded-3xl border border-aquatic-border p-6 sm:p-10 shadow-sm space-y-8">
          {/* File Upload Dropzone */}
          <div className="border-2 border-dashed border-aquatic-border hover:border-aquatic-ocean rounded-2xl p-8 text-center transition-all bg-aquatic-sand/30">
            {previewUrl ? (
              <div className="space-y-4">
                <div className="max-h-64 rounded-xl overflow-hidden inline-block border border-aquatic-border shadow-sm">
                  <img src={previewUrl} alt="Guppy Preview" className="h-64 object-contain mx-auto" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-aquatic-ocean hover:underline cursor-pointer">
                    Ganti Foto Lain
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer block space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean mx-auto">
                  <UploadCloud className="w-7 h-7 text-aquatic-accent" />
                </div>
                <div>
                  <div className="text-sm font-bold text-aquatic-navy">Klik untuk unggah foto ikan Guppy</div>
                  <div className="text-xs text-aquatic-muted mt-0.5">Mendukung JPEG, PNG, atau WebP (Maksimal 10 MB)</div>
                </div>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
            )}
          </div>

          <div className="text-center">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !selectedFile}
              className="px-8 py-3.5 rounded-xl bg-aquatic-navy text-white hover:bg-aquatic-ocean font-heading font-bold text-xs transition-all shadow-md disabled:opacity-50 inline-flex items-center gap-2"
            >
              <FileSearch className="w-4 h-4 text-aquatic-accent" />
              {analyzing ? 'Menjalankan Analisis Visual AI...' : 'Mulai Analisis Visual'}
            </button>
          </div>

          {/* AI Result Card */}
          {result && (
            <div className="pt-8 border-t border-aquatic-border space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-lg text-aquatic-navy">
                  Hasil Pemeriksaan Visual
                </h3>
                <span className="text-[11px] font-semibold text-aquatic-muted">
                  Model: {result.modelVersion}
                </span>
              </div>

              {result.status === 'MODEL_UNCONFIGURED' ? (
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
                  <div className="font-bold text-xs flex items-center gap-2 text-amber-800">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    Transparansi AI: Model Belum Dikonfigurasi
                  </div>
                  <p className="text-xs leading-relaxed text-amber-800">
                    {result.detectedSymptoms}
                  </p>
                  <div className="text-[11px] text-amber-700 italic">
                    {result.recommendations}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-aquatic-sand border border-aquatic-border">
                      <span className="text-[10px] font-semibold uppercase text-aquatic-muted">
                        Kategori Terdeteksi
                      </span>
                      <div className="font-heading font-extrabold text-lg text-aquatic-navy mt-1">
                        {result.predictedClass}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-aquatic-sand border border-aquatic-border">
                      <span className="text-[10px] font-semibold uppercase text-aquatic-muted">
                        Confidence Score
                      </span>
                      <div className="font-heading font-extrabold text-lg text-aquatic-ocean mt-1">
                        {(Number(result.confidenceScore) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-white border border-aquatic-border space-y-1.5">
                    <div className="text-xs font-bold text-aquatic-navy">Indikasi Visual:</div>
                    <p className="text-xs text-aquatic-muted leading-relaxed">
                      {result.detectedSymptoms}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                    <div className="text-xs font-bold text-emerald-900">Rekomendasi Penanganan Farm:</div>
                    <p className="text-xs text-emerald-800 leading-relaxed">
                      {result.recommendations}
                    </p>
                  </div>
                </div>
              )}

              {/* Medical Disclaimer */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
                <span className="font-semibold text-slate-700">Disclaimer:</span> Hasil analisis di atas merupakan pemeriksaan visual berbasis computer vision dan bukan diagnosa veteriner atau resep obat resmi dokter hewan.
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
