import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

const FIELD_LABELS = {
  full_name:   'Full Name',
  phone:       'Phone Number',
  address:     'Address',
  city:        'City',
  province:    'Province',
  postal_code: 'Postal Code',
};

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.name || '', phone: '', address: '',
    city: '', province: '', postal_code: '', notes: '',
  });
  const [errors,   setErrors]   = useState({});
  const [placing,  setPlacing]  = useState(false);
  const [showModal, setShowModal] = useState(false);

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="text-8xl mb-6">🛒</div>
        <p className="text-xl text-white/50 mb-6">Your cart is empty. Add items before checking out.</p>
        <Link to="/products" className="btn-primary px-8 py-3">Shop Now</Link>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    Object.entries(FIELD_LABELS).forEach(([key, label]) => {
      if (!form[key]?.trim()) e[key] = `${label} is required.`;
    });
    if (form.phone && !/^[\d\s+\-()]{7,20}$/.test(form.phone))
      e.phone = 'Enter a valid phone number.';
    if (form.postal_code && !/^\d{4,10}$/.test(form.postal_code))
      e.postal_code = 'Enter a valid postal code.';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    setErrors(e2);
    if (Object.keys(e2).length === 0) setShowModal(true);
  };

  const confirmOrder = async () => {
    setPlacing(true);
    try {
      const res = await axios.post(`${API}/api/orders`, form);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${res.data.order_id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
      setShowModal(false);
    }
  };

  const inputClass = (field) =>
    `input ${errors[field] ? 'border-red-500 focus:ring-red-500' : ''}`;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Delivery form */}
        <form onSubmit={handleSubmit} className="flex-1">
          <div className="card mb-6">
            <h2 className="font-bold text-lg mb-5">📦 Delivery Information</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(FIELD_LABELS).map(([key, label]) => (
                <div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
                  <label className="label">{label}</label>
                  <input
                    type={key === 'phone' ? 'tel' : key === 'postal_code' ? 'number' : 'text'}
                    className={inputClass(key)}
                    value={form[key]}
                    onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: '' })); }}
                    placeholder={label}
                  />
                  {errors[key] && <p className="text-red-400 text-xs mt-1">{errors[key]}</p>}
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="label">Order Notes (optional)</label>
                <textarea
                  className="input resize-none"
                  rows={2}
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Special instructions, landmarks, etc."
                />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="card mb-6">
            <h2 className="font-bold text-lg mb-4">💵 Payment Method</h2>
            <div className="flex items-center gap-3 bg-primary-900/30 border border-primary-700/50 rounded-xl p-4">
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-xl">💵</div>
              <div>
                <p className="font-semibold">Cash on Delivery</p>
                <p className="text-xs text-white/50">Pay when your order arrives at your doorstep</p>
              </div>
              <div className="ml-auto w-5 h-5 border-2 border-primary-500 rounded-full flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-primary-500 rounded-full" />
              </div>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full py-4 text-base">
            Review Order →
          </button>
        </form>

        {/* Order Summary */}
        <div className="lg:w-80 shrink-0">
          <div className="card sticky top-24">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 mb-4 text-sm max-h-60 overflow-y-auto">
              {items.map(i => (
                <div key={i.id} className="flex justify-between text-white/60">
                  <span className="truncate mr-2">{i.name} ×{i.quantity}</span>
                  <span className="shrink-0">₱{(i.price * i.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary-400">₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
              <p className="text-xs text-white/40 mt-1">Payment: Cash on Delivery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark-900 border border-white/15 rounded-2xl max-w-md w-full p-6 animate-slide-up">
            <h3 className="text-xl font-bold mb-4">Confirm Your Order</h3>
            <div className="bg-dark-800 rounded-xl p-4 mb-4 text-sm space-y-1">
              <p><span className="text-white/40">Deliver to:</span> {form.full_name}</p>
              <p><span className="text-white/40">Address:</span> {form.address}, {form.city}</p>
              <p><span className="text-white/40">Phone:</span> {form.phone}</p>
              <p><span className="text-white/40">Payment:</span> Cash on Delivery</p>
              <p><span className="text-white/40">Total:</span> <span className="text-primary-400 font-bold">₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span></p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Edit</button>
              <button onClick={confirmOrder} disabled={placing} className="btn-primary flex-1">
                {placing ? (
                  <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Placing...</span>
                ) : '✓ Confirm Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
