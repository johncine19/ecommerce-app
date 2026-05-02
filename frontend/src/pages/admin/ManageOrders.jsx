import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL;

const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];
const STATUS_COLORS = {
  Pending:   'bg-amber-900/60 text-amber-400',
  Shipped:   'bg-blue-900/60 text-blue-400',
  Delivered: 'bg-green-900/60 text-green-400',
  Cancelled: 'bg-red-900/60 text-red-400',
};
const PAYMENT_COLORS = {
  Pending:              'bg-amber-900/50 text-amber-300',
  'To Pay on Delivery': 'bg-blue-900/50 text-blue-300',
  Paid:                 'bg-green-900/50 text-green-400',
  Failed:               'bg-red-900/50 text-red-400',
};

export default function ManageOrders() {
  const [orders,   setOrders]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [detail,   setDetail]   = useState({});
  const [filter,   setFilter]   = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchOrders = useCallback(() => {
    setLoading(true);
    axios.get(`${API}/api/orders`)
      .then(res => setOrders(res.data.data || []))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const toggleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detail[id]) {
      try {
        const res = await axios.get(`${API}/api/orders/${id}`);
        setDetail(d => ({ ...d, [id]: res.data.data }));
      } catch {}
    }
  };

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      await axios.put(`${API}/api/orders/${id}/status`, { status });
      toast.success(`Order #${id} → ${status}`);
      setOrders(prev => prev.map(o => o.id === id ? { ...o, order_status: status } : o));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = orders.filter(o => {
    if (!filter) return true;
    return o.order_status === filter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Orders</h1>
          <p className="text-white/40 text-sm mt-1">{orders.length} orders total</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('')} className={`badge text-sm px-3 py-1.5 cursor-pointer ${!filter ? 'bg-primary-600 text-white' : 'bg-white/10 text-white/60 hover:bg-white/20'}`}>All</button>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`badge text-sm px-3 py-1.5 cursor-pointer ${filter === s ? 'bg-primary-600 text-white' : `${STATUS_COLORS[s]} hover:opacity-80`}`}>{s}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 bg-dark-900 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 text-white/40">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map(o => (
            <div key={o.id} className="card p-0 overflow-hidden">
              <div className="flex flex-wrap items-center gap-4 p-5">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-primary-400">#{o.id}</span>
                    <span className="font-semibold text-white/90">{o.customer_name || 'Customer'}</span>
                    <span className="text-white/40 text-sm">{o.customer_email}</span>
                  </div>
                  <p className="text-sm text-white/40 mt-1">
                    {new Date(o.placed_at).toLocaleString('en-PH')} · {o.city}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-wrap shrink-0">
                  <span className={`badge ${STATUS_COLORS[o.order_status] || ''}`}>{o.order_status}</span>
                  <span className={`badge ${PAYMENT_COLORS[o.payment_status] || ''}`}>{o.payment_status}</span>
                  <span className="font-bold text-white">₱{parseFloat(o.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>

                  {/* Status Dropdown */}
                  <select
                    value={o.order_status}
                    onChange={e => updateStatus(o.id, e.target.value)}
                    disabled={updating === o.id || o.order_status === 'Delivered' || o.order_status === 'Cancelled'}
                    className="bg-dark-800 border border-white/15 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:opacity-50"
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>

                  <button onClick={() => toggleExpand(o.id)} className="text-xs text-white/40 hover:text-white transition-colors">
                    {expanded === o.id ? '▲ Hide' : '▼ Details'}
                  </button>
                </div>
              </div>

              {/* Order items detail */}
              {expanded === o.id && (
                <div className="border-t border-white/10 p-5 animate-slide-up">
                  {detail[o.id] ? (
                    <>
                      <div className="grid sm:grid-cols-2 gap-4 mb-4 text-sm">
                        <div className="bg-dark-800 rounded-xl p-3 space-y-1 text-white/60">
                          <p className="font-semibold text-white mb-2">📦 Delivery Info</p>
                          <p>{detail[o.id].recipient_name}</p>
                          <p>{detail[o.id].address}</p>
                          <p>{detail[o.id].city}, {detail[o.id].province} {detail[o.id].postal_code}</p>
                          <p>📞 {detail[o.id].phone}</p>
                        </div>
                        <div className="bg-dark-800 rounded-xl p-3 space-y-1 text-white/60">
                          <p className="font-semibold text-white mb-2">💵 Payment</p>
                          <p>Method: Cash on Delivery</p>
                          <p>Status: <span className={`badge ${PAYMENT_COLORS[detail[o.id].payment_status] || ''}`}>{detail[o.id].payment_status}</span></p>
                          <p>Total: <span className="text-primary-400 font-bold">₱{parseFloat(detail[o.id].total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span></p>
                          {detail[o.id].notes && <p>Note: {detail[o.id].notes}</p>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        {detail[o.id].items?.map(item => (
                          <div key={item.id} className="flex items-center gap-3 bg-dark-800 rounded-xl p-3 text-sm">
                            {item.image_url && <img src={item.image_url} alt={item.product_name} className="w-10 h-10 rounded-lg object-cover" />}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium line-clamp-1">{item.product_name}</p>
                              <p className="text-white/40">×{item.quantity} @ ₱{parseFloat(item.unit_price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                            </div>
                            <p className="font-bold">₱{parseFloat(item.subtotal).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-center py-4">
                      <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
