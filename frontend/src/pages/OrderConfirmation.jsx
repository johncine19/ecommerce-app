import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL;

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/api/orders/${id}`)
      .then(res => setOrder(res.data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-green-900/40 border border-green-500/30 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 animate-fade-in">
        ✅
      </div>
      <h1 className="text-3xl font-bold mb-2">Order Placed!</h1>
      <p className="text-white/50 mb-1">Your order has been placed successfully.</p>
      <p className="text-primary-400 font-bold text-2xl mb-8">Order #{id}</p>

      {order && (
        <div className="card text-left mb-8 animate-slide-up">
          <h2 className="font-bold mb-4 text-lg">Order Details</h2>

          {/* Items */}
          <div className="space-y-3 mb-4">
            {order.items?.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                {item.image_url && (
                  <img src={item.image_url} alt={item.product_name} className="w-12 h-12 rounded-xl object-cover bg-dark-800" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.product_name}</p>
                  <p className="text-xs text-white/40">×{item.quantity}</p>
                </div>
                <p className="font-semibold text-sm">₱{parseFloat(item.subtotal).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 space-y-2 text-sm">
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span className="text-primary-400">₱{parseFloat(order.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between text-white/50">
              <span>Payment</span>
              <span>Cash on Delivery</span>
            </div>
            <div className="flex justify-between text-white/50">
              <span>Status</span>
              <span className="badge bg-amber-900/60 text-amber-400">{order.order_status}</span>
            </div>
            <div className="flex justify-between text-white/50">
              <span>Deliver to</span>
              <span className="text-right">{order.recipient_name}, {order.city}</span>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link to="/orders" className="btn-primary px-8 py-3">📦 Track My Order</Link>
        <Link to="/products" className="btn-secondary px-8 py-3">Continue Shopping</Link>
      </div>
    </div>
  );
}
