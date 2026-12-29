import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CustomerNavbar } from '../../components/CustomerNavbar';
import { Order } from '../../types';
import api from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { Package, Clock, ArrowRight, ExternalLink } from 'lucide-react';

export const MyOrdersPage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        setOrders(res.data || []);
      } catch (err) {
        console.error('Failed to load my orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen flex flex-col bg-aquatic-bg">
      <CustomerNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        <div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-aquatic-navy">
            Riwayat Pesanan Ikan
          </h1>
          <p className="text-xs text-aquatic-muted mt-1">
            Pantau status verifikasi pembayaran, nomor resi pengiriman, dan riwayat pesanan Anda.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-xs text-aquatic-muted animate-pulse">
            Memuat riwayat transaksi pesanan...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-aquatic-border p-12 text-center space-y-4">
            <Package className="w-10 h-10 text-aquatic-muted mx-auto" />
            <h3 className="font-heading font-bold text-base text-aquatic-navy">Belum ada pesanan</h3>
            <p className="text-xs text-aquatic-muted">Anda belum memiliki transaksi pesanan ikan.</p>
            <Link
              to="/catalog"
              className="inline-flex px-5 py-2.5 rounded-xl bg-aquatic-navy text-white text-xs font-semibold"
            >
              Mulai Belanja Ikan
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-2xl border border-aquatic-border p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-bold text-sm text-aquatic-navy">
                      {ord.orderNumber}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        ord.status === 'PAID' || ord.status === 'DELIVERED'
                          ? 'bg-abyss text-white'
                          : ord.status === 'PENDING_PAYMENT' || ord.status === 'CANCELLED'
                          ? 'bg-coral-soft text-coral border border-coral/30'
                          : 'bg-abyss-soft text-abyss'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-aquatic-muted">
                    {new Date(ord.createdAt).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <div className="text-xs font-semibold text-aquatic-navy pt-1">
                    Total: Rp {Number(ord.totalAmount).toLocaleString('id-ID')}
                  </div>
                </div>

                <Link
                  to={`/orders/${ord.id}`}
                  className="px-4 py-2.5 rounded-xl border border-aquatic-border text-xs font-bold text-aquatic-navy hover:bg-aquatic-sand flex items-center gap-1.5 transition-colors"
                >
                  Detail & Status Pembayaran
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
