import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/CartItem';

export default function Cart() {
  const { items, totalPrice, totalItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <div className="text-8xl mb-6">🛒</div>
      <h1 className="text-2xl font-bold mb-3">Your cart is empty</h1>
      <p className="text-white/50 mb-8">Looks like you haven't added any products yet.</p>
      <Link to="/products" className="btn-primary px-8 py-3">Start Shopping</Link>
    </div>
  );

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else if (user.role !== 'customer') {
      alert('Only customers can place orders.');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart <span className="text-white/40 text-xl font-normal">({totalItems} {totalItems === 1 ? 'item' : 'items'})</span></h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Items */}
        <div className="flex-1 space-y-3">
          {items.map(item => <CartItem key={item.id} item={item} />)}
          <button
            onClick={clearCart}
            className="text-red-400 hover:text-red-300 text-sm transition-colors mt-4"
          >
            🗑 Clear cart
          </button>
        </div>

        {/* Summary */}
        <div className="lg:w-80 shrink-0">
          <div className="card sticky top-24">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 mb-4 text-sm">
              {items.map(i => (
                <div key={i.id} className="flex justify-between text-white/60">
                  <span className="truncate mr-2">{i.name} ×{i.quantity}</span>
                  <span className="shrink-0">₱{(i.price * i.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-4 mb-6">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary-400">₱{totalPrice.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
              <p className="text-xs text-white/40 mt-1">💵 Cash on Delivery — pay when item arrives</p>
            </div>
            <button onClick={handleCheckout} className="btn-primary w-full py-3 text-base">
              Proceed to Checkout →
            </button>
            <Link to="/products" className="btn-secondary w-full py-3 mt-3 text-sm">
              ← Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
