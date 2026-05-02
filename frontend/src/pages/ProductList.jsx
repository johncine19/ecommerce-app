import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';

const API = import.meta.env.VITE_API_URL;

const ALL_CATEGORIES = [
  { label: 'All', slug: '' },
  { label: 'Smartphones', slug: 'smartphones' },
  { label: 'Laptops',     slug: 'laptops' },
  { label: 'Audio',       slug: 'audio' },
  { label: 'Accessories', slug: 'accessories' },
  { label: 'Wearables',   slug: 'wearables' },
  { label: 'Gaming',      slug: 'gaming' },
  { label: 'Cameras',     slug: 'cameras' },
  { label: 'Networking',  slug: 'networking' },
];

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const category = searchParams.get('category') || '';
  const search   = searchParams.get('search')   || '';

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category  = category;
    if (search)   params.search    = search;
    if (minPrice) params.min_price = minPrice;
    if (maxPrice) params.max_price = maxPrice;

    axios.get(`${API}/api/products`, { params })
      .then(res => setProducts(res.data.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [category, search, minPrice, maxPrice]);

  const setCategory = (slug) => {
    const p = new URLSearchParams(searchParams);
    if (slug) p.set('category', slug);
    else p.delete('category');
    p.delete('search');
    setSearchParams(p);
  };

  const clearFilters = () => {
    setSearchParams({});
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar filters */}
        <aside className="md:w-56 shrink-0">
          <div className="card sticky top-20">
            <h3 className="font-bold mb-4 text-white/80">Filters</h3>

            {/* Category filter */}
            <div className="mb-6">
              <p className="label">Category</p>
              <div className="space-y-1">
                {ALL_CATEGORIES.map(c => (
                  <button
                    key={c.slug}
                    onClick={() => setCategory(c.slug)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${
                      category === c.slug
                        ? 'bg-primary-600 text-white font-semibold'
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Price filter */}
            <div className="mb-4">
              <p className="label">Price Range (₱)</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={e => setMinPrice(e.target.value)}
                  className="input text-sm px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={e => setMaxPrice(e.target.value)}
                  className="input text-sm px-3 py-2"
                />
              </div>
            </div>

            <button onClick={clearFilters} className="btn-secondary w-full text-sm py-2">
              Clear Filters
            </button>
          </div>
        </aside>

        {/* Products grid */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">
                {search ? `Results for "${search}"` : category ? ALL_CATEGORIES.find(c => c.slug === category)?.label : 'All Products'}
              </h1>
              {!loading && <p className="text-white/40 text-sm mt-1">{products.length} product{products.length !== 1 ? 's' : ''} found</p>}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-dark-900 rounded-2xl aspect-[3/4] animate-pulse border border-white/5" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-white/50 text-lg">No products found</p>
              <button onClick={clearFilters} className="btn-primary mt-6">Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
