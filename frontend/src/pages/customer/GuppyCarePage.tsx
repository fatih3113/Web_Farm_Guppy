import React, { useState } from 'react';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Droplets, ShieldCheck, Thermometer, Wind, AlertCircle } from 'lucide-react';

export const GuppyCarePage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-aquatic-ocean">
            Edukasi Farm GuppyHub
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-aquatic-navy tracking-tight">
            Panduan Perawatan Ikan Guppy & Garansi Transit
          </h1>
          <p className="text-xs sm:text-sm text-aquatic-muted leading-relaxed">
            Standar aklimatisasi, pemeliharaan air berkualitas, dan ketentuan garansi 100% Dead on Arrival (DOA).
          </p>
        </div>

        {/* 4 Pillars of Water Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-aquatic-border space-y-2">
            <div className="w-10 h-10 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
              <Thermometer className="w-5 h-5 text-aquatic-accent" />
            </div>
            <h3 className="font-heading font-bold text-sm text-aquatic-navy">Suhu Air Optimal</h3>
            <p className="text-xs text-aquatic-muted">25°C – 27°C. Suhu stabil menjaga sistem imun ikan dari serangan parasit White Spot (Ich).</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-aquatic-border space-y-2">
            <div className="w-10 h-10 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
              <Droplets className="w-5 h-5 text-aquatic-accent" />
            </div>
            <h3 className="font-heading font-bold text-sm text-aquatic-navy">Tingkat Derajat Keasaman</h3>
            <p className="text-xs text-aquatic-muted">pH 7.0 – 7.6. Air netral hingga agak basa sangat ideal untuk pertumbuhan sirip ekor Guppy.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-aquatic-border space-y-2">
            <div className="w-10 h-10 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
              <Wind className="w-5 h-5 text-aquatic-accent" />
            </div>
            <h3 className="font-heading font-bold text-sm text-aquatic-navy">Filtrasi Lembut</h3>
            <p className="text-xs text-aquatic-muted">Gunakan spons filter (sponge filter) beraerasi lembut agar arus tidak merusak ekor delta lebar.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-aquatic-border space-y-2">
            <div className="w-10 h-10 rounded-xl bg-aquatic-sand flex items-center justify-center text-aquatic-ocean">
              <ShieldCheck className="w-5 h-5 text-aquatic-accent" />
            </div>
            <h3 className="font-heading font-bold text-sm text-aquatic-navy">Water Change Rutin</h3>
            <p className="text-xs text-aquatic-muted">Ganti 20-30% volume air setiap 5-7 hari dengan air yang sudah diendapkan minimal 24 jam.</p>
          </div>
        </div>

        {/* Step by step unboxing & acclimatization */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-aquatic-border space-y-6">
          <h2 className="font-heading font-extrabold text-2xl text-aquatic-navy">
            Prosedur Aklimatisasi Ikan Baru Datang
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-aquatic-muted">
            <div className="space-y-2">
              <span className="font-heading font-extrabold text-lg text-aquatic-ocean">01. Apungkan Plastik</span>
              <p className="leading-relaxed">
                Letakkan kantong ikan tertutup mengapung di permukaan akuarium karantina selama 15-20 menit untuk menyamakan suhu air.
              </p>
            </div>
            <div className="space-y-2">
              <span className="font-heading font-extrabold text-lg text-aquatic-ocean">02. Campurkan Air Bertahap</span>
              <p className="leading-relaxed">
                Buka plastik, masukkan sedikit air akuarium ke dalam kantong secara bertahap setiap 5 menit agar ikan beradaptasi dengan parameter pH.
              </p>
            </div>
            <div className="space-y-2">
              <span className="font-heading font-extrabold text-lg text-aquatic-ocean">03. Serok Ikan Tanpa Air</span>
              <p className="leading-relaxed">
                Serok ikan secara lembut ke akuarium karantina. Jangan memasukkan air bekas pengiriman ke dalam akuarium utama Anda.
              </p>
            </div>
          </div>
        </div>

        {/* Live Fish Guarantee Policy (DOA) */}
        <div className="p-8 rounded-3xl bg-aquatic-sand/60 border border-aquatic-border space-y-4">
          <div className="flex items-center gap-2 text-aquatic-navy font-heading font-bold text-lg">
            <AlertCircle className="w-5 h-5 text-aquatic-ocean" />
            Ketentuan Kebijakan Garansi 100% Dead on Arrival (DOA)
          </div>
          <p className="text-xs text-aquatic-muted leading-relaxed">
            GuppyHub memberikan garansi penggantian ikan atau pengembalian dana penuh jika ikan mati saat tiba di lokasi pembeli dengan ketentuan:
          </p>
          <ul className="list-disc list-inside text-xs text-aquatic-muted space-y-1.5 pl-2 leading-relaxed">
            <li>Menyertakan video rekaman pembukaan paket (unboxing) tanpa jeda (no cut / no edit) saat kantong oksigen masih dalam keadaan tersegel.</li>
            <li>Laporan dan bukti video dikirimkan maksimal 2 (dua) jam setelah status pengiriman dinyatakan telah diterima oleh kurir.</li>
            <li>Pengiriman menggunakan layanan kilat satu hari (Over Night Service / KIB Cepat Stasiun).</li>
          </ul>
        </div>
      </main>
    </div>
  );
};
