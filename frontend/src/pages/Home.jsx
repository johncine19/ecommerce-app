import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const API = import.meta.env.VITE_API_URL;

const HERO_CATEGORIES = [
  { label: 'Smartphones', slug: 'smartphones', icon: '📱', color: 'from-blue-600 to-blue-800' },
  { label: 'Laptops',     slug: 'laptops',     icon: '💻', color: 'from-purple-600 to-purple-800' },
  { label: 'Audio',       slug: 'audio',       icon: '🎧', color: 'from-green-600 to-green-800' },
  { label: 'Accessories', slug: 'accessories', icon: '🖱️', color: 'from-orange-600 to-orange-800' },
  { label: 'Wearables',   slug: 'wearables',   icon: '⌚', color: 'from-pink-600 to-pink-800' },
  { label: 'Gaming',      slug: 'gaming',      icon: '🎮', color: 'from-red-600 to-red-800' },
  { label: 'Cameras',     slug: 'cameras',     icon: '📷', color: 'from-yellow-600 to-yellow-800' },
  { label: 'Networking',  slug: 'networking',  icon: '📡', color: 'from-teal-600 to-teal-800' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    axios.get(`${API}/api/products`)
      .then(res => setFeatured((res.data.data || []).slice(0, 8)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-dark-950 via-dark-900 to-primary-950 py-24 px-4">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-900/30 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary-900/50 text-primary-300 text-xs font-semibold px-4 py-2 rounded-full mb-6 border border-primary-700/50">
            🇵🇭 Philippines' #1 Gadgets Shop
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 bg-gradient-to-r from-white via-primary-200 to-primary-400 bg-clip-text text-transparent leading-tight">
            TechNest PH
          </h1>
          <p className="text-white/60 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
            Premium gadgets, unbeatable prices. Shop the latest smartphones, laptops, audio gear & more — delivered to your doorstep.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/products" className="btn-primary text-base px-8 py-3">
              Shop Now →
            </Link>
            <Link to="/products?category=smartphones" className="btn-secondary text-base px-8 py-3">
              View Smartphones
            </Link>
          </div>
        </div>
        {/* Floating circles decoration */}
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary-700/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-primary-900/20 rounded-full blur-3xl" />
      </section>

      {/* Category Grid */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Browse Categories</h2>
          <Link to="/products" className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {HERO_CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="group flex flex-col items-center gap-2 p-4 rounded-2xl border border-white/10 hover:border-primary-500/50 bg-dark-900 hover:bg-dark-800 transition-all duration-200"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-200`}>
                {cat.icon}
              </div>
              <span className="text-xs font-medium text-white/70 group-hover:text-white transition-colors text-center leading-tight">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Featured Products</h2>
          <Link to="/products" className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors">
            View all →
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-dark-900 rounded-2xl aspect-[3/4] animate-pulse border border-white/5" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </section>

      {/* Features Banner */}
      <section className="bg-dark-900 border-t border-b border-white/10 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: '🚚', title: 'Cash on Delivery', desc: 'Pay when it arrives' },
            { icon: '🔒', title: 'Secure Checkout', desc: 'JWT-protected orders' },
            { icon: '📦', title: 'Order Tracking', desc: 'Real-time status updates' },
            { icon: '💬', title: '24/7 Support', desc: 'We\'re always here' },
          ].map(f => (
            <div key={f.title} className="text-center">
              <div className="text-3xl mb-2">{f.icon}</div>
              <p className="font-semibold text-sm">{f.title}</p>
              <p className="text-white/40 text-xs mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
