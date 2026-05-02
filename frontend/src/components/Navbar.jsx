import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems }   = useCart();
  const navigate         = useNavigate();
  const [search, setSearch]   = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const categories = [
    { label: 'Smartphones', slug: 'smartphones' },
    { label: 'Laptops',     slug: 'laptops' },
    { label: 'Audio',       slug: 'audio' },
    { label: 'Accessories', slug: 'accessories' },
    { label: 'Wearables',   slug: 'wearables' },
    { label: 'Gaming',      slug: 'gaming' },
    { label: 'Cameras',     slug: 'cameras' },
    { label: 'Networking',  slug: 'networking' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setSearch('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-dark-900/80 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4">
        {/* Top row */}
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white font-black text-sm">TN</div>
            <span className="font-extrabold text-lg hidden sm:block bg-gradient-to-r from-primary-400 to-primary-200 bg-clip-text text-transparent">TechNest PH</span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:flex">
            <div className="relative w-full">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search gadgets..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 pr-10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-primary-400 transition-colors">
                🔍
              </button>
            </div>
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 rounded-xl hover:bg-white/10 transition-colors">
              <span className="text-xl">🛒</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full animate-fade-in">
                  {totalItems > 9 ? '9+' : totalItems}
                </span>
              )}
            </Link>

            {/* User menu */}
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 rounded-xl transition-colors text-sm font-medium">
                  <span className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center text-xs font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:block max-w-[100px] truncate">{user.name}</span>
                  <span className="text-white/40">▾</span>
                </button>
                <div className="absolute right-0 top-full mt-2 w-48 bg-dark-900 border border-white/10 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 overflow-hidden">
                  <div className="px-4 py-2 border-b border-white/10">
                    <p className="text-xs text-white/40">Signed in as</p>
                    <p className="text-sm font-semibold truncate">{user.name}</p>
                    <span className="badge bg-primary-900 text-primary-300 capitalize">{user.role}</span>
                  </div>
                  {(user.role === 'admin' || user.role === 'seller') && (
                    <Link to="/admin" className="block px-4 py-2 text-sm hover:bg-white/5 transition-colors">⚙️ Admin Panel</Link>
                  )}
                  <Link to="/orders" className="block px-4 py-2 text-sm hover:bg-white/5 transition-colors">📦 My Orders</Link>
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-white/5 transition-colors">
                    🚪 Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm px-4 py-2">Sign In</Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="md:hidden p-2 rounded-xl hover:bg-white/10 transition-colors"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Category bar */}
        <div className="hidden md:flex items-center gap-1 pb-2 overflow-x-auto scrollbar-hide">
          <Link to="/products" className="text-xs text-white/50 hover:text-white px-3 py-1 rounded-lg hover:bg-white/5 transition-colors whitespace-nowrap">
            All Products
          </Link>
          {categories.map(c => (
            <Link
              key={c.slug}
              to={`/products?category=${c.slug}`}
              className="text-xs text-white/50 hover:text-white px-3 py-1 rounded-lg hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/10 px-4 py-4 space-y-3 animate-slide-up">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search gadgets..."
              className="input text-sm"
            />
            <button type="submit" className="btn-primary px-4 py-2 text-sm">Go</button>
          </form>
          <div className="flex flex-wrap gap-2">
            <Link to="/products" onClick={() => setMenuOpen(false)} className="badge bg-white/10 text-white/70">All</Link>
            {categories.map(c => (
              <Link
                key={c.slug}
                to={`/products?category=${c.slug}`}
                onClick={() => setMenuOpen(false)}
                className="badge bg-white/10 text-white/70"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
