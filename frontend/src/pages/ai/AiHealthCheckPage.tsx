import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import {
  UploadCloud,
  ShieldAlert,
  AlertCircle,
  FileSearch,
  Activity,
  Hash,
} from 'lucide-react';

interface AiHealthCheckPageProps {
  defaultMode?: 'health' | 'counter';
}

export const AiHealthCheckPage: React.FC<AiHealthCheckPageProps> = ({
  defaultMode = 'health',
}) => {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  const [mode, setMode] = useState<'health' | 'counter'>(defaultMode);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sensitivity, setSensitivity] = useState<'low' | 'medium' | 'high'>('medium');
  const [analyzing, setAnalyzing] = useState(false);
  const [healthResult, setHealthResult] = useState<any | null>(null);
  const [countResult, setCountResult] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHistory = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/ai/guppy-health/history');
      setHistory(res.data || []);
    } catch {
      // ignore silently if offline or unauthorized
    }
  };

  useEffect(() => {
    loadHistory();
  }, [isAuthenticated]);

  useEffect(() => {
    if (location.pathname === '/ai-counter') {
      setMode('counter');
    } else {
      setMode(defaultMode);
    }
  }, [location.pathname, defaultMode]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setHealthResult(null);
      setCountResult(null);
      setErrorMsg(null);
    }
  };

  const handleModeSwitch = (nextMode: 'health' | 'counter') => {
    setMode(nextMode);
    setErrorMsg(null);
  };

  const handleRunAi = async () => {
    if (!selectedFile) {
      setErrorMsg('Pilih foto ikan Guppy terlebih dahulu.');
      return;
    }

    if (!isAuthenticated) {
      setErrorMsg('Silakan login terlebih dahulu untuk menggunakan fitur AI GuppyHub.');
      return;
    }

    setAnalyzing(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      if (mode === 'health') {
        const res = await api.post('/ai/guppy-health/analyze', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setHealthResult(res.data);
        await loadHistory();
      } else {
        const res = await api.post(`/ai/fish-counter/count?sensitivity=${sensitivity}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setCountResult(res.data);
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'Gagal memproses gambar pada microservice AI.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-pearl text-abyss">
      <CustomerNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-coral">
            Laboratorium Visual Akuarium
          </div>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-abyss mt-1 tracking-tight">
            {mode === 'health' ? 'AI Guppy Health Detection' : 'AI Penghitung Jumlah Ikan'}
          </h1>
          <p className="text-xs sm:text-sm text-abyss-muted mt-2 leading-relaxed">
            {mode === 'health'
              ? 'Deteksi indikasi visual penyakit Guppy (Fin Rot, Ich/White Spot, Jamur, Velvet) melalui foto akuarium.'
              : 'Hitung otomatis jumlah ikan Guppy di dalam wadah, ember sortir, atau akuarium menggunakan segmentasi Computer Vision.'}
          </p>
        </div>

        {/* Mode Switcher Tabs (3-color) */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 rounded-xl bg-pearl-surface border border-abyss/15 gap-1">
            <button
              onClick={() => handleModeSwitch('health')}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                mode === 'health'
                  ? 'bg-abyss text-white'
                  : 'text-abyss-muted hover:text-abyss'
              }`}
            >
              <Activity className="w-4 h-4 text-coral" />
              Cek Kesehatan Ikan
            </button>
            <button
              onClick={() => handleModeSwitch('counter')}
              className={`px-5 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 transition-colors ${
                mode === 'counter'
                  ? 'bg-coral text-white'
                  : 'text-abyss-muted hover:text-abyss'
              }`}
            >
              <Hash className="w-4 h-4" />
              Hitung Jumlah Ikan
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-coral-soft border border-coral/30 text-coral text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        <div className="bg-pearl-surface rounded-2xl border border-abyss/15 p-6 sm:p-10 space-y-8">
          {/* File Upload Dropzone */}
          <div className="border-2 border-dashed border-abyss/20 hover:border-coral rounded-2xl p-8 text-center transition-colors bg-pearl">
            {previewUrl ? (
              <div className="space-y-4">
                <div className="max-h-72 rounded-xl overflow-hidden inline-block border border-abyss/15 bg-pearl-surface">
                  <img
                    src={previewUrl}
                    alt="Guppy Preview"
                    className="h-64 object-contain mx-auto"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-coral hover:underline cursor-pointer">
                    Ganti Foto Lain
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <label className="cursor-pointer block space-y-3">
                <div className="w-14 h-14 rounded-xl bg-abyss-soft flex items-center justify-center text-coral mx-auto">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-sm font-bold text-abyss">
                    {mode === 'health'
                      ? 'Klik untuk unggah foto ikan Guppy'
                      : 'Klik untuk unggah foto kumpulan ikan di wadah/akuarium'}
                  </div>
                  <div className="text-xs text-abyss-muted mt-0.5">
                    Mendukung JPEG, PNG, atau WebP (Maksimal 10 MB)
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Sensitivity Option for Fish Counter */}
          {mode === 'counter' && (
            <div className="bg-pearl rounded-xl border border-abyss/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-abyss">Sensitivitas Ukuran Ikan</div>
                <div className="text-[11px] text-abyss-muted">
                  Sesuaikan dengan ukuran Guppy atau burayak pada foto.
                </div>
              </div>
              <select
                value={sensitivity}
                onChange={(e) => setSensitivity(e.target.value as any)}
                className="px-3.5 py-2 rounded-xl border border-abyss/20 text-xs font-bold text-abyss bg-pearl-surface focus:outline-none focus:border-coral"
              >
                <option value="low">Rendah — Ikan Dewasa / Indukan Besar</option>
                <option value="medium">Sedang — Standar Guppy Remaja/Dewasa</option>
                <option value="high">Tinggi — Burayak / Ikan Ukuran Kecil</option>
              </select>
            </div>
          )}

          <div className="text-center">
            <button
              onClick={handleRunAi}
              disabled={analyzing || !selectedFile}
              className="px-8 py-3.5 rounded-xl bg-coral text-white hover:bg-coral-hover font-heading font-bold text-xs transition-colors disabled:opacity-50 inline-flex items-center gap-2"
            >
              {mode === 'health' ? (
                <FileSearch className="w-4 h-4" />
              ) : (
                <Hash className="w-4 h-4" />
              )}
              {analyzing
                ? 'Memproses Gambar...'
                : mode === 'health'
                ? 'Mulai Analisis Kesehatan'
                : 'Hitung Jumlah Ikan'}
            </button>
          </div>

          {/* Result: Health Mode */}
          {mode === 'health' && healthResult && (
            <div className="pt-8 border-t border-abyss/15 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-lg text-abyss">
                  Hasil Pemeriksaan Visual
                </h3>
                <span className="text-[11px] font-semibold text-abyss-muted">
                  Model: {healthResult.modelVersion || 'guppy-cnn-v1.0'}
                </span>
              </div>

              {healthResult.status === 'MODEL_UNCONFIGURED' ||
              healthResult.status === 'AI_SERVICE_OFFLINE' ? (
                <div className="p-5 rounded-xl bg-coral-soft border border-coral/30 text-abyss space-y-2">
                  <div className="font-bold text-xs flex items-center gap-2 text-coral">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    Transparansi AI:{' '}
                    {healthResult.status === 'AI_SERVICE_OFFLINE'
                      ? 'Layanan AI Offline'
                      : 'Model Belum Dikonfigurasi'}
                  </div>
                  <p className="text-xs leading-relaxed text-abyss-muted">
                    {healthResult.detectedSymptoms || healthResult.message}
                  </p>
                  {healthResult.recommendations && (
                    <div className="text-[11px] text-abyss font-medium">
                      {healthResult.recommendations}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-pearl border border-abyss/15">
                      <span className="text-[10px] font-bold uppercase text-abyss-muted">
                        Kategori Terdeteksi
                      </span>
                      <div className="font-heading font-extrabold text-lg text-abyss mt-1">
                        {healthResult.predictedClass}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-pearl border border-abyss/15">
                      <span className="text-[10px] font-bold uppercase text-abyss-muted">
                        Confidence Score
                      </span>
                      <div className="font-heading font-extrabold text-lg text-coral mt-1">
                        {(Number(healthResult.confidenceScore) * 100).toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-pearl-surface border border-abyss/15 space-y-1.5">
                    <div className="text-xs font-bold text-abyss">Indikasi Visual:</div>
                    <p className="text-xs text-abyss-muted leading-relaxed">
                      {healthResult.detectedSymptoms}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-abyss text-white space-y-1.5">
                    <div className="text-xs font-bold text-coral">Rekomendasi Penanganan Farm:</div>
                    <p className="text-xs text-white/85 leading-relaxed">
                      {healthResult.recommendations}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-pearl border border-abyss/15 text-[11px] text-abyss-muted leading-relaxed">
                <span className="font-bold text-abyss">Disclaimer:</span> Hasil analisis di atas
                merupakan skrining visual berbasis computer vision dan bukan diagnosa veteriner resmi.
              </div>
            </div>
          )}

          {/* Result: Fish Counter Mode */}
          {mode === 'counter' && countResult && (
            <div className="pt-8 border-t border-abyss/15 space-y-6">
              {countResult.status === 'AI_SERVICE_OFFLINE' || countResult.status === 'ERROR' ? (
                <div className="p-5 rounded-xl bg-coral-soft border border-coral/30 text-coral text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {countResult.message}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-5 rounded-xl bg-abyss text-white">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-coral">
                        Total Ikan Terdeteksi
                      </div>
                      <div className="font-heading font-extrabold text-3xl mt-1">
                        {countResult.fish_count} <span className="text-base font-bold">Ekor</span>
                      </div>
                    </div>

                    <div className="p-5 rounded-xl bg-pearl border border-abyss/15">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-abyss-muted">
                        Latar Belakang Terdeteksi
                      </div>
                      <div className="font-heading font-bold text-sm text-abyss mt-2">
                        {countResult.background_detected}
                      </div>
                    </div>

                    <div className="p-5 rounded-xl bg-pearl border border-abyss/15">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-abyss-muted">
                        Mode Sensitivitas
                      </div>
                      <div className="font-heading font-bold text-sm text-abyss mt-2">
                        {countResult.sensitivity_label}
                      </div>
                    </div>
                  </div>

                  {countResult.annotated_image && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-heading font-bold text-sm text-abyss">
                          Visualisasi Penandaan Ikan (#1 – #{countResult.fish_count})
                        </h3>
                        <span className="text-[11px] font-semibold text-abyss-muted">
                          {countResult.method}
                        </span>
                      </div>
                      <div className="rounded-xl overflow-hidden border-2 border-abyss bg-abyss">
                        <img
                          src={countResult.annotated_image}
                          alt="Annotated Fish Count"
                          className="w-full max-h-[480px] object-contain mx-auto"
                        />
                      </div>
                    </div>
                  )}

                  <div className="p-4 rounded-xl bg-pearl border border-abyss/15 text-[11px] text-abyss-muted leading-relaxed">
                    <span className="font-bold text-abyss">Catatan Akurasi:</span> {countResult.note}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Customer AI Health Analysis History */}
        {mode === 'health' && isAuthenticated && history.length > 0 && (
          <section className="mt-10 bg-pearl-surface rounded-2xl border border-abyss/15 p-6 sm:p-8 space-y-5">
            <div className="pb-4 border-b border-abyss/15 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                  Riwayat Pemeriksaan
                </div>
                <h2 className="font-heading font-bold text-lg text-abyss mt-0.5">
                  Catatan Analisis Kesehatan Ikan Anda
                </h2>
              </div>
              <span className="text-xs font-bold text-abyss-muted">{history.length} Catatan</span>
            </div>

            <div className="space-y-3">
              {history.slice(0, 8).map((item: any) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-pearl border border-abyss/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-abyss text-white text-[10px] font-bold uppercase">
                        {item.predictedClass}
                      </span>
                      <span className="text-xs font-bold text-abyss">
                        {item.isRealInference
                          ? `Skor ${(Number(item.confidenceScore) * 100).toFixed(1)}%`
                          : 'Model Belum Aktif'}
                      </span>
                    </div>
                    <p className="text-xs text-abyss-muted line-clamp-2">{item.detectedSymptoms}</p>
                  </div>
                  <div className="text-[11px] text-abyss-muted whitespace-nowrap">
                    {new Date(item.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
