import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL;

const STATUS_COLORS = {
  Pending:   'bg-amber-900/60 text-amber-400',
  Shipped:   'bg-blue-900/60 text-blue-400',
  Delivered: 'bg-green-900/60 text-green-400',
  Cancelled: 'bg-red-900/60 text-red-400',
};

const PAYMENT_COLORS = {
  Pending:            'bg-amber-900/50 text-amber-400',
  'To Pay on Delivery': 'bg-blue-900/50 text-blue-300',
  Paid:               'bg-green-900/50 text-green-400',
  Failed:             'bg-red-900/50 text-red-400',
};

export default function OrderTracking() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [detail,   setDetail]   = useState({});

  useEffect(() => {
    axios.get(`${API}/api/orders`)
      .then(res => setOrders(res.data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const toggleOrder = async (id) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detail[id]) {
      try {
        const res = await axios.get(`${API}/api/orders/${id}`);
        setDetail(d => ({ ...d, [id]: res.data.data }));
      } catch {}
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (orders.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="text-8xl mb-6">📦</div>
      <h1 className="text-2xl font-bold mb-3">No Orders Yet</h1>
      <p className="text-white/50 mb-8">You haven't placed any orders. Start shopping!</p>
      <Link to="/products" className="btn-primary px-8 py-3">Shop Now</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      <div className="space-y-4">
        {orders.map(o => (
          <div key={o.id} className="card p-0 overflow-hidden">
            {/* Order header */}
            <button
              onClick={() => toggleOrder(o.id)}
              className="w-full flex flex-wrap items-center justify-between gap-4 p-5 hover:bg-white/5 transition-colors text-left"
            >
              <div>
                <p className="font-bold text-lg">Order #{o.id}</p>
                <p className="text-sm text-white/40">{new Date(o.placed_at).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`badge ${STATUS_COLORS[o.order_status] || 'bg-white/10 text-white'}`}>
                  {o.order_status}
                </span>
                <span className={`badge ${PAYMENT_COLORS[o.payment_status] || 'bg-white/10 text-white'}`}>
                  {o.payment_status}
                </span>
                <p className="font-bold text-primary-400">₱{parseFloat(o.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                <span className="text-white/40 text-sm">{expanded === o.id ? '▲' : '▼'}</span>
              </div>
            </button>

            {/* Order detail */}
            {expanded === o.id && (
              <div className="border-t border-white/10 p-5 animate-slide-up">
                {/* Tracking steps */}
                <div className="flex items-center gap-2 mb-6">
                  {['Pending', 'Shipped', 'Delivered'].map((s, idx) => {
                    const statuses = ['Pending', 'Shipped', 'Delivered'];
                    const currentIdx = statuses.indexOf(o.order_status);
                    const active = idx <= currentIdx;
                    return (
                      <div key={s} className="flex items-center flex-1">
                        <div className={`flex flex-col items-center gap-1 flex-1 ${idx > 0 ? '' : ''}`}>
                          {idx > 0 && <div className={`h-0.5 w-full mb-3 ${active ? 'bg-primary-500' : 'bg-white/10'}`} />}
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${active ? 'bg-primary-600 text-white' : 'bg-white/10 text-white/30'}`}>
                            {active ? '✓' : idx + 1}
                          </div>
                          <span className={`text-xs ${active ? 'text-primary-400 font-semibold' : 'text-white/30'}`}>{s}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Items */}
                {detail[o.id]?.items && (
                  <div className="space-y-3 mb-4">
                    {detail[o.id].items.map(item => (
                      <div key={item.id} className="flex items-center gap-3 bg-dark-800 rounded-xl p-3">
                        {item.image_url && (
                          <img src={item.image_url} alt={item.product_name} className="w-12 h-12 rounded-xl object-cover" />
                        )}
                        <div className="flex-1 text-sm">
                          <p className="font-medium">{item.product_name}</p>
                          <p className="text-white/40">×{item.quantity} @ ₱{parseFloat(item.unit_price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                        </div>
                        <p className="font-bold text-sm">₱{parseFloat(item.subtotal).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Delivery info */}
                <div className="text-sm text-white/50 space-y-1">
                  <p>📍 {o.city}, {o.province}</p>
                  <p>📞 {o.phone}</p>
                  <p>💵 Cash on Delivery</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
