import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Cart, ShippingValidationResult } from '../../types';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { ShieldCheck, AlertTriangle, Truck, CheckCircle, Lock } from 'lucide-react';

export const CheckoutPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [shippingMethods, setShippingMethods] = useState<any[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');

  // Checkout Form State
  const [form, setForm] = useState({
    recipientName: user?.fullName || '',
    phone: user?.phoneNumber || '',
    province: 'DKI Jakarta',
    city: 'Jakarta Selatan',
    district: 'Kebayoran Baru',
    subDistrict: 'Gandaria Utara',
    postalCode: '12140',
    fullAddress: '',
    customerNotes: '',
    shippingMethodId: '',
  });

  const [shippingValidation, setShippingValidation] = useState<ShippingValidationResult | null>(null);
  const [validationLoading, setValidationLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }

    const initData = async () => {
      try {
        const [cartRes, methodsRes, addressesRes] = await Promise.all([
          api.get('/cart'),
          api.get('/shipping/methods'),
          api.get('/users/me/addresses').catch(() => ({ data: [] })),
        ]);

        setCart(cartRes.data);
        if (cartRes.data.items.length === 0) {
          navigate('/cart');
          return;
        }

        setShippingMethods(methodsRes.data || []);
        if (methodsRes.data.length > 0) {
          setForm((prev) => ({ ...prev, shippingMethodId: methodsRes.data[0].id }));
        }

        const addrList = addressesRes.data || [];
        setSavedAddresses(addrList);
        const defaultAddr = addrList.find((a: any) => a.isDefault) || addrList[0];
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
          setForm((prev) => ({
            ...prev,
            recipientName: defaultAddr.recipientName,
            phone: defaultAddr.phone,
            province: defaultAddr.province,
            city: defaultAddr.city,
            district: defaultAddr.district,
            subDistrict: defaultAddr.subDistrict,
            postalCode: defaultAddr.postalCode,
            fullAddress: defaultAddr.fullAddress,
          }));
        }
      } catch (err) {
        console.error('Failed to init checkout', err);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [isAuthenticated]);

  // Re-validate shipping zone on province/city change
  useEffect(() => {
    const validateZone = async () => {
      if (!form.province || !form.city) return;
      setValidationLoading(true);
      try {
        const res = await api.post('/shipping/validate', {
          province: form.province,
          city: form.city,
        });
        setShippingValidation(res.data);
      } catch (err) {
        console.error('Shipping validation failed', err);
      } finally {
        setValidationLoading(false);
      }
    };

    validateZone();
  }, [form.province, form.city]);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!shippingValidation?.isAllowed) {
      setErrorMessage(
        'Tujuan pengiriman belum terjangkau rute ekspres ikan hidup atau ditutup demi keselamatan fauna.',
      );
      return;
    }

    if (!form.fullAddress) {
      setErrorMessage('Alamat lengkap wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      const orderPayload = {
        address: {
          recipientName: form.recipientName,
          phone: form.phone,
          province: form.province,
          city: form.city,
          district: form.district,
          subDistrict: form.subDistrict,
          postalCode: form.postalCode,
          fullAddress: form.fullAddress,
        },
        shippingMethodId: form.shippingMethodId,
        customerNotes: form.customerNotes,
      };

      const res = await api.post('/orders/checkout', orderPayload);
      const createdOrder = res.data;

      // Navigate to order detail page / payment gateway
      navigate(`/orders/${createdOrder.id}`);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Gagal memproses pesanan. Silakan periksa kembali.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-aquatic-bg flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse text-aquatic-muted">
          Menyiapkan formulir checkout...
        </div>
      </div>
    );
  }

  const shippingCost = shippingValidation?.isAllowed ? shippingValidation.baseCost : 0;
  const packingFee = 15000;
  const subtotal = cart?.subtotal || 0;
  const totalAmount = subtotal + shippingCost + packingFee;

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar cartCount={cart?.totalQuantity || 0} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-aquatic-navy mb-8">
          Pengiriman Ikan Hidup & Pembayaran
        </h1>

        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Shipping Form Details */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-aquatic-border space-y-6">
            <div>
              <h3 className="font-heading font-bold text-lg text-aquatic-navy flex items-center gap-2">
                <Truck className="w-5 h-5 text-aquatic-ocean" />
                Alamat Tujuan Penerima Ikan
              </h3>
              <p className="text-xs text-aquatic-muted mt-1">
                Pastikan nama dan nomor WhatsApp aktif untuk koordinasi serah terima kurir ekspres fauna.
              </p>
            </div>

            {savedAddresses.length > 0 && (
              <div className="p-4 rounded-xl bg-pearl border border-abyss/15 space-y-2.5">
                <div className="text-xs font-bold text-abyss">
                  Pilih dari Buku Alamat Tersimpan
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {savedAddresses.map((addr: any) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        setForm((prev) => ({
                          ...prev,
                          recipientName: addr.recipientName,
                          phone: addr.phone,
                          province: addr.province,
                          city: addr.city,
                          district: addr.district,
                          subDistrict: addr.subDistrict,
                          postalCode: addr.postalCode,
                          fullAddress: addr.fullAddress,
                        }));
                      }}
                      className={`text-left p-3 rounded-xl border text-xs transition-colors ${
                        selectedAddressId === addr.id
                          ? 'border-coral bg-coral-soft/60'
                          : 'border-abyss/15 bg-pearl-surface hover:border-abyss'
                      }`}
                    >
                      <div className="font-bold text-abyss flex items-center justify-between">
                        <span>{addr.recipientName}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-abyss text-white">
                            Utama
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-abyss-muted mt-0.5 truncate">
                        {addr.city}, {addr.province}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Nama Penerima</label>
                <input
                  type="text"
                  required
                  value={form.recipientName}
                  onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Nomor WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean"
                  placeholder="08xxxxxxxxxx"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Provinsi</label>
                <select
                  value={form.province}
                  onChange={(e) => setForm({ ...form, province: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean bg-white"
                >
                  <option value="DKI Jakarta">DKI Jakarta</option>
                  <option value="Jawa Barat">Jawa Barat</option>
                  <option value="Jawa Timur">Jawa Timur</option>
                  <option value="DI Yogyakarta">DI Yogyakarta</option>
                  <option value="Papua Barat">Papua Barat (Contoh Luar Jangkauan Oksigen)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Kota / Kabupaten</label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean bg-white"
                >
                  {form.province === 'DKI Jakarta' && (
                    <>
                      <option value="Jakarta Selatan">Jakarta Selatan</option>
                      <option value="Jakarta Pusat">Jakarta Pusat</option>
                    </>
                  )}
                  {form.province === 'Jawa Barat' && (
                    <>
                      <option value="Bandung">Bandung</option>
                      <option value="Bogor">Bogor</option>
                    </>
                  )}
                  {form.province === 'Jawa Timur' && <option value="Surabaya">Surabaya</option>}
                  {form.province === 'DI Yogyakarta' && <option value="Yogyakarta">Yogyakarta</option>}
                  {form.province === 'Papua Barat' && <option value="Manokwari">Manokwari</option>}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Kecamatan</label>
                <input
                  type="text"
                  required
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Kode Pos</label>
                <input
                  type="text"
                  required
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-aquatic-navy mb-1.5">Alamat Lengkap</label>
              <textarea
                required
                rows={2}
                value={form.fullAddress}
                onChange={(e) => setForm({ ...form, fullAddress: e.target.value })}
                placeholder="Nama jalan, nomor rumah, RT/RW, patokan lokasi..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-aquatic-border text-xs focus:outline-none focus:border-aquatic-ocean"
              />
            </div>

            {/* Live Fish Transit Validation Status Box */}
            <div className="pt-2">
              <h4 className="text-xs font-bold text-aquatic-navy mb-2">Validasi Jalur Pengiriman Hewan Hidup</h4>
              {validationLoading ? (
                <div className="p-4 rounded-2xl bg-aquatic-sand animate-pulse text-xs text-aquatic-muted">
                  Memvalidasi toleransi rute transit oksigen...
                </div>
              ) : shippingValidation?.isAllowed ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Rute Pengiriman Live Fish Tersedia ({shippingValidation.city})
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    Estimasi tiba: {shippingValidation.estimatedDays}. {shippingValidation.guaranteeNote}
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 space-y-1">
                  <div className="flex items-center gap-2 font-bold text-xs text-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Rute Transit Ikan Hidup Tidak Didukung
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    {shippingValidation?.reason}
                  </p>
                </div>
              )}
            </div>

            {/* Shipping Courier Selector */}
            <div>
              <label className="block text-xs font-semibold text-aquatic-navy mb-2">Pilihan Layanan Ekspedisi Fauna</label>
              <div className="space-y-2">
                {shippingMethods.map((m) => (
                  <label
                    key={m.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      form.shippingMethodId === m.id
                        ? 'border-aquatic-ocean bg-aquatic-sand/40 ring-1 ring-aquatic-ocean'
                        : 'border-aquatic-border hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={m.id}
                      checked={form.shippingMethodId === m.id}
                      onChange={() => setForm({ ...form, shippingMethodId: m.id })}
                      className="mt-1"
                    />
                    <div>
                      <div className="text-xs font-bold text-aquatic-navy">{m.name}</div>
                      <div className="text-[11px] text-aquatic-muted mt-0.5">{m.courier} — {m.description}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right Order Review & Midtrans Action */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-aquatic-border space-y-6">
            <h3 className="font-heading font-bold text-base text-aquatic-navy border-b border-aquatic-border pb-3">
              Rincian Biaya Transaksi
            </h3>

            {/* Items Mini List */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {cart?.items.map((item) => (
                <div key={item.id} className="flex justify-between text-xs py-1 border-b border-slate-100">
                  <div className="pr-2">
                    <div className="font-semibold text-aquatic-navy">{item.name}</div>
                    <div className="text-[10px] text-aquatic-muted">{item.quantity} x Rp {item.price.toLocaleString('id-ID')}</div>
                  </div>
                  <div className="font-bold text-aquatic-navy">
                    Rp {item.itemSubtotal.toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing Ledger */}
            <div className="space-y-2.5 text-xs pt-2">
              <div className="flex justify-between text-aquatic-muted">
                <span>Subtotal Ikan ({cart?.totalQuantity} item)</span>
                <span className="font-semibold text-aquatic-navy">Rp {subtotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-aquatic-muted">
                <span>Ongkos Kirim Express Fauna:</span>
                <span className="font-semibold text-aquatic-navy">Rp {shippingCost.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-aquatic-muted">
                <span>Packing Khusus (Box Styrofoam + Oksigen):</span>
                <span className="font-semibold text-aquatic-navy">Rp {packingFee.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-aquatic-border flex justify-between items-center">
              <div>
                <span className="block text-[10px] uppercase text-aquatic-muted font-bold tracking-wider">Total Pembayaran</span>
                <span className="font-heading font-extrabold text-xl text-aquatic-navy">
                  Rp {totalAmount.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !shippingValidation?.isAllowed}
              className="w-full py-4 px-4 rounded-xl bg-aquatic-navy text-white hover:bg-aquatic-ocean font-heading font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <Lock className="w-4 h-4 text-aquatic-accent" />
              {submitting ? 'Memproses Pesanan...' : 'Bayar Online via Midtrans'}
            </button>

            <div className="text-[10px] text-center text-aquatic-muted leading-relaxed">
              Transaksi dilindungi payment gateway Midtrans (QRIS, BCA/Mandiri/BRI Virtual Account, GoPay).
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};
