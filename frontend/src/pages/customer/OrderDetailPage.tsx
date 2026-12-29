import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Order } from '../../types';
import api from '../../services/api';
import { CheckCircle2, Clock, Truck, ShieldCheck, ExternalLink, AlertCircle } from 'lucide-react';

export const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data);
    } catch (err) {
      console.error('Failed to load order', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handlePayMidtrans = async () => {
    setPaying(true);
    setPaymentError(null);
    try {
      const res = await api.post(`/payments/create/${order?.id}`);
      const { snapToken, snapUrl } = res.data;

      // Check if Midtrans Snap popup is loaded in window
      if ((window as any).snap) {
        (window as any).snap.pay(snapToken, {
          onSuccess: () => {
            fetchOrder();
          },
          onPending: () => {
            fetchOrder();
          },
          onError: () => {
            setPaymentError('Pembayaran gagal atau dibatalkan.');
          },
          onClose: () => {
            fetchOrder();
          },
        });
      } else if (snapUrl) {
        window.open(snapUrl, '_blank');
      }
    } catch (err: any) {
      setPaymentError(err.response?.data?.error || 'Gagal memulai sesi pembayaran.');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-aquatic-bg flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse text-aquatic-muted">
          Memuat rincian pesanan...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-aquatic-bg flex flex-col">
        <CustomerNavbar />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h2 className="font-heading font-bold text-xl text-aquatic-navy">Pesanan tidak ditemukan</h2>
        </div>
      </div>
    );
  }

  const isPaid = order.status !== 'PENDING_PAYMENT' && order.status !== 'CANCELLED';

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {paymentError && (
          <div className="mb-6 p-4 rounded-xl bg-coral-soft border border-coral/30 text-coral text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{paymentError}</span>
          </div>
        )}
        {/* Header Status Card */}
        <div className="bg-white rounded-3xl border border-aquatic-border p-6 sm:p-8 mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-aquatic-border pb-6">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-aquatic-muted">
                Nomor Pesanan
              </span>
              <h1 className="font-heading font-extrabold text-2xl text-aquatic-navy">
                {order.orderNumber}
              </h1>
              <span className="text-xs text-aquatic-muted">
                Dibuat pada: {new Date(order.createdAt).toLocaleString('id-ID')}
              </span>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] uppercase font-bold tracking-widest text-aquatic-muted block">
                Status Pesanan
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold uppercase mt-1 ${
                  order.status === 'PAID' || order.status === 'DELIVERED'
                    ? 'bg-abyss text-white'
                    : order.status === 'PENDING_PAYMENT' || order.status === 'CANCELLED'
                    ? 'bg-coral-soft text-coral border border-coral/30'
                    : 'bg-abyss-soft text-abyss'
                }`}
              >
                {order.status === 'PENDING_PAYMENT' ? (
                  <Clock className="w-3.5 h-3.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                )}
                {order.status}
              </span>
            </div>
          </div>

          {/* Payment CTA for Pending Status */}
          {order.status === 'PENDING_PAYMENT' && (
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-aquatic-sand/40 p-4 rounded-2xl border border-aquatic-border mt-4">
              <div className="text-xs text-aquatic-navy">
                <span className="font-bold">Menunggu Pembayaran:</span> Selesaikan pembayaran sebelum batas waktu reservasi stok habis.
              </div>
              <button
                onClick={handlePayMidtrans}
                disabled={paying}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-coral text-white text-xs font-bold hover:bg-coral-hover transition-colors flex items-center justify-center gap-2"
              >
                {paying ? 'Menghubungkan Midtrans...' : 'Bayar Sekarang via Midtrans'}
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Order Details & Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-7 bg-white rounded-2xl border border-aquatic-border p-6 space-y-4">
            <h3 className="font-heading font-bold text-sm text-aquatic-navy border-b border-aquatic-border pb-3">
              Daftar Spesimen Ikan
            </h3>
            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-bold text-aquatic-navy">{item.productName}</h4>
                    <span className="text-[10px] text-aquatic-ocean font-medium">{item.strain}</span>
                    <div className="text-[11px] text-aquatic-muted mt-0.5">
                      {item.quantity} x Rp {Number(item.price).toLocaleString('id-ID')}
                    </div>
                  </div>
                  <div className="font-bold text-aquatic-navy">
                    Rp {Number(item.subtotal).toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-aquatic-border space-y-1.5 text-xs text-aquatic-muted">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-semibold text-aquatic-navy">Rp {Number(order.subtotal).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Ongkos Kirim Live Fish:</span>
                <span className="font-semibold text-aquatic-navy">Rp {Number(order.shippingCost).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>Packing Oksigen & Box Styrofoam:</span>
                <span className="font-semibold text-aquatic-navy">Rp {Number(order.packingFee).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-aquatic-navy pt-2 border-t border-slate-100">
                <span>Total Biaya:</span>
                <span>Rp {Number(order.totalAmount).toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 bg-white rounded-2xl border border-aquatic-border p-6 space-y-4">
            <h3 className="font-heading font-bold text-sm text-aquatic-navy border-b border-aquatic-border pb-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-aquatic-ocean" />
              Tujuan Pengiriman
            </h3>
            <div className="text-xs space-y-1 text-aquatic-navy">
              <div className="font-bold">{order.address?.recipientName}</div>
              <div className="text-aquatic-muted">{order.address?.phone}</div>
              <div className="text-aquatic-muted pt-1 leading-relaxed">
                {order.address?.fullAddress}, {order.address?.city}, {order.address?.province}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-aquatic-sand/60 border border-aquatic-border text-[11px] text-aquatic-muted leading-relaxed flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-aquatic-ocean flex-shrink-0 mt-0.5" />
              <span>
                Notifikasi WhatsApp otomatis akan dikirimkan kepada tim Farm begitu pembayaran Anda terverifikasi oleh Midtrans.
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
