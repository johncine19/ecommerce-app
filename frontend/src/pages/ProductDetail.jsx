import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function ProductDetail() {
  const { id }           = useParams();
  const { addItem }      = useCart();
  const { user }         = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty]         = useState(1);

  useEffect(() => {
    axios.get(`${API}/api/products/${id}`)
      .then(res => setProduct(res.data.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="text-6xl">😕</div>
      <p className="text-white/50 text-xl">Product not found</p>
      <Link to="/products" className="btn-primary">Back to Products</Link>
    </div>
  );

  const isOutOfStock = product.stock_quantity === 0;
  const canBuy       = !user || user.role === 'customer';

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Link to="/products" className="inline-flex items-center gap-2 text-white/40 hover:text-white text-sm mb-8 transition-colors">
        ← Back to Products
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image */}
        <div className="aspect-square rounded-2xl overflow-hidden bg-dark-900 border border-white/10">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600'}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=600'; }}
          />
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-2">
            <span className="badge bg-primary-900/60 text-primary-300">{product.category_name}</span>
          </div>
          <h1 className="text-3xl font-bold mb-3 leading-tight">{product.name}</h1>
          <p className="text-4xl font-black text-primary-400 mb-2">
            ₱{parseFloat(product.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </p>

          {/* Stock status */}
          <div className="mb-4">
            {isOutOfStock ? (
              <span className="badge bg-red-900/60 text-red-400 text-sm px-3 py-1">Out of Stock</span>
            ) : product.stock_quantity <= 5 ? (
              <span className="badge bg-amber-900/60 text-amber-400 text-sm px-3 py-1">Only {product.stock_quantity} left!</span>
            ) : (
              <span className="badge bg-green-900/60 text-green-400 text-sm px-3 py-1">✓ In Stock ({product.stock_quantity} available)</span>
            )}
          </div>

          <p className="text-white/60 leading-relaxed mb-6">{product.description}</p>

          <div className="border-t border-white/10 pt-4 mb-6 text-sm text-white/40 space-y-1">
            <p>Seller: <span className="text-white/70">{product.seller_name}</span></p>
            <p>Category: <span className="text-white/70">{product.category_name}</span></p>
          </div>

          {/* Quantity + Add to Cart */}
          {canBuy && !isOutOfStock && (
            <div className="flex items-center gap-4 mt-auto">
              <div className="flex items-center gap-2 bg-dark-900 border border-white/10 rounded-xl p-1">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold transition-colors"
                >−</button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock_quantity, q + 1))}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold transition-colors"
                >+</button>
              </div>
              <button
                onClick={() => addItem(product, qty)}
                className="btn-primary flex-1 py-3"
              >
                🛒 Add to Cart
              </button>
            </div>
          )}
          {isOutOfStock && (
            <button disabled className="btn-primary w-full py-3 opacity-40 cursor-not-allowed mt-auto">
              Out of Stock
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
