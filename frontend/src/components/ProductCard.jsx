import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

/** Status badge color helpers */
function stockBadge(qty) {
  if (qty === 0) return <span className="badge bg-red-900/60 text-red-400">Out of Stock</span>;
  if (qty <= 5)  return <span className="badge bg-amber-900/60 text-amber-400">Only {qty} left</span>;
  return <span className="badge bg-green-900/60 text-green-400">In Stock</span>;
}

export default function ProductCard({ product }) {
  const { addItem }  = useCart();
  const { user }     = useAuth();
  const isOutOfStock = product.stock_quantity === 0;

  return (
    <div className="group bg-dark-900 border border-white/10 rounded-2xl overflow-hidden hover:border-primary-500/50 hover:shadow-lg hover:shadow-primary-900/20 transition-all duration-300 animate-fade-in flex flex-col">
      {/* Product image */}
      <Link to={`/products/${product.id}`} className="block overflow-hidden aspect-square bg-dark-800 relative">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500'; }}
        />
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="badge bg-red-600 text-white text-sm px-4 py-2">Out of Stock</span>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <div className="mb-2">{stockBadge(product.stock_quantity)}</div>
        <p className="text-xs text-white/40 mb-1">{product.category_name}</p>
        <Link
          to={`/products/${product.id}`}
          className="font-semibold text-white/90 hover:text-primary-400 transition-colors line-clamp-2 mb-2 flex-1 leading-tight"
        >
          {product.name}
        </Link>
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
          <p className="text-lg font-bold text-primary-400">₱{parseFloat(product.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
          {/* Only customers or guests can add to cart */}
          {(!user || user.role === 'customer') && (
            <button
              onClick={() => !isOutOfStock && addItem(product, 1)}
              disabled={isOutOfStock}
              className="btn-primary text-xs px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              + Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
