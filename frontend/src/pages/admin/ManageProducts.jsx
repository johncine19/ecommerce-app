import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API = import.meta.env.VITE_API_URL;

const CATEGORIES = [
  { id: 1, name: 'Smartphones' }, { id: 2, name: 'Laptops' }, { id: 3, name: 'Audio' },
  { id: 4, name: 'Accessories' }, { id: 5, name: 'Wearables' }, { id: 6, name: 'Gaming' },
  { id: 7, name: 'Cameras' }, { id: 8, name: 'Networking' },
];

const EMPTY_FORM = { name: '', description: '', price: '', stock_quantity: '', category_id: '', image_url: '', is_active: 1 };

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null); // null = add mode
  const [form,     setForm]     = useState(EMPTY_FORM);
  const [errors,   setErrors]   = useState({});
  const [saving,   setSaving]   = useState(false);
  const [search,   setSearch]   = useState('');

  const fetchProducts = useCallback(() => {
    setLoading(true);
    axios.get(`${API}/api/products`)
      .then(res => setProducts(res.data.data || []))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      name:           p.name,
      description:    p.description || '',
      price:          p.price,
      stock_quantity: p.stock_quantity,
      category_id:    p.category_id || '',
      image_url:      p.image_url || '',
      is_active:      p.is_active,
    });
    setErrors({});
    setShowForm(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Product name is required.';
    if (!form.price || parseFloat(form.price) <= 0) e.price = 'Enter a valid price.';
    if (form.stock_quantity === '' || parseInt(form.stock_quantity) < 0) e.stock_quantity = 'Stock cannot be negative.';
    if (!form.category_id) e.category_id = 'Select a category.';
    return e;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSaving(true);
    try {
      const payload = { ...form, price: parseFloat(form.price), stock_quantity: parseInt(form.stock_quantity), category_id: parseInt(form.category_id) };
      if (editing) {
        await axios.put(`${API}/api/products/${editing}`, payload);
        toast.success('Product updated!');
      } else {
        await axios.post(`${API}/api/products`, payload);
        toast.success('Product created!');
      }
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await axios.delete(`${API}/api/products/${id}`);
      toast.success('Product deleted.');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category_name?.toLowerCase().includes(search.toLowerCase())
  );

  const inp = (key, label, type = 'text', extra = {}) => (
    <div>
      <label className="label">{label}</label>
      <input type={type} className={`input ${errors[key] ? 'border-red-500' : ''}`}
        value={form[key]} onChange={e => { setForm(f => ({ ...f, [key]: e.target.value })); setErrors(er => ({ ...er, [key]: '' })); }}
        {...extra}
      />
      {errors[key] && <p className="text-red-400 text-xs mt-1">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">Manage Products</h1>
          <p className="text-white/40 text-sm mt-1">{products.length} products total</p>
        </div>
        <button onClick={openAdd} className="btn-primary">+ Add Product</button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input type="text" className="input max-w-sm" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 bg-dark-900 rounded-xl animate-pulse" />)}</div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-dark-800">
                <tr className="text-white/40 text-left">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(p => (
                  <tr key={p.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.image_url || 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100'} alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover bg-dark-800 shrink-0"
                          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100'; }} />
                        <span className="font-medium line-clamp-1">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white/60">{p.category_name}</td>
                    <td className="px-4 py-3 font-semibold text-primary-400">₱{parseFloat(p.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${p.stock_quantity === 0 ? 'bg-red-900/60 text-red-400' : p.stock_quantity <= 5 ? 'bg-amber-900/60 text-amber-400' : 'bg-green-900/60 text-green-400'}`}>
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge ${p.is_active ? 'bg-green-900/60 text-green-400' : 'bg-red-900/60 text-red-400'}`}>
                        {p.is_active ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="btn-secondary text-xs px-3 py-1.5">Edit</button>
                        <button onClick={() => handleDelete(p.id, p.name)} className="btn-danger text-xs px-3 py-1.5">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="text-center py-12 text-white/40">No products found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-dark-900 border border-white/15 rounded-2xl max-w-lg w-full p-6 my-8 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white text-2xl transition-colors">✕</button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {inp('name', 'Product Name', 'text', { placeholder: 'e.g. Samsung Galaxy A55' })}
              <div>
                <label className="label">Category</label>
                <select className={`input ${errors.category_id ? 'border-red-500' : ''}`}
                  value={form.category_id} onChange={e => { setForm(f => ({ ...f, category_id: e.target.value })); setErrors(er => ({ ...er, category_id: '' })); }}>
                  <option value="">Select category</option>
                  {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {errors.category_id && <p className="text-red-400 text-xs mt-1">{errors.category_id}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {inp('price', 'Price (₱)', 'number', { placeholder: '0.00', step: '0.01', min: '0' })}
                {inp('stock_quantity', 'Stock Quantity', 'number', { placeholder: '0', min: '0' })}
              </div>
              {inp('image_url', 'Image URL', 'url', { placeholder: 'https://...' })}
              <div>
                <label className="label">Description</label>
                <textarea className="input resize-none" rows={3} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Product description..." />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: parseInt(e.target.value) }))}>
                  <option value={1}>Active</option>
                  <option value={0}>Hidden</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? '…' : editing ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
