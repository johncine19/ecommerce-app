import { useCart } from '../context/CartContext';

export default function CartItem({ item }) {
  const { updateQty, removeItem } = useCart();

  const decrement = () => {
    if (item.quantity > 1) updateQty(item.id, item.quantity - 1);
    else removeItem(item.id);
  };

  const increment = () => {
    if (item.quantity < item.stock_quantity) updateQty(item.id, item.quantity + 1);
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-dark-900 border border-white/10 rounded-2xl animate-fade-in">
      {/* Image */}
      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-dark-800">
        <img
          src={item.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200'}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=200'; }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-white/90 line-clamp-2 text-sm">{item.name}</p>
        <p className="text-primary-400 font-bold mt-1">₱{parseFloat(item.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
      </div>

      {/* Quantity controls */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={decrement}
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold transition-colors"
        >
          −
        </button>
        <span className="w-8 text-center font-semibold">{item.quantity}</span>
        <button
          onClick={increment}
          disabled={item.quantity >= item.stock_quantity}
          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold transition-colors disabled:opacity-30"
        >
          +
        </button>
      </div>

      {/* Subtotal */}
      <div className="text-right shrink-0 hidden sm:block">
        <p className="text-xs text-white/40">Subtotal</p>
        <p className="font-bold text-white">₱{(parseFloat(item.price) * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
      </div>

      {/* Remove */}
      <button
        onClick={() => removeItem(item.id)}
        className="text-white/30 hover:text-red-400 transition-colors ml-2 shrink-0"
        title="Remove item"
      >
        ✕
      </button>
    </div>
  );
}
