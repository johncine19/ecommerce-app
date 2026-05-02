import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Login() {
  const { login } = useAuth();
  const { syncWithServer } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [form, setForm]     = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.password) e.password = 'Password is required.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      await syncWithServer();
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin' || user.role === 'seller') navigate('/admin');
      else navigate(redirect);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-4">TN</div>
          <h1 className="text-3xl font-bold">Welcome Back</h1>
          <p className="text-white/40 mt-2">Sign in to your TechNest PH account</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Email Address</label>
            <input
              type="email"
              className={`input ${errors.email ? 'border-red-500' : ''}`}
              value={form.email}
              onChange={e => { setForm(f => ({ ...f, email: e.target.value })); setErrors(er => ({ ...er, email: '' })); }}
              placeholder="you@example.com"
              autoFocus
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className={`input ${errors.password ? 'border-red-500' : ''}`}
              value={form.password}
              onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(er => ({ ...er, password: '' })); }}
              placeholder="••••••••"
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing in…
              </span>
            ) : 'Sign In'}
          </button>

          <p className="text-center text-sm text-white/40 pt-2">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-semibold transition-colors">
              Register here
            </Link>
          </p>
        </form>

        {/* Demo accounts */}
        <div className="mt-6 card bg-dark-800/50 border-white/5">
          <p className="text-xs text-white/40 mb-3 font-semibold uppercase tracking-wide">Demo Accounts (Password: Password@123)</p>
          <div className="space-y-1">
            {[
              { label: '🔑 Admin', email: 'admin@technestph.com' },
              { label: '🏪 Seller', email: 'juan@technestph.com' },
              { label: '👤 Customer', email: 'carlo@gmail.com' },
            ].map(a => (
              <button
                key={a.email}
                type="button"
                onClick={() => setForm({ email: a.email, password: 'Password@123' })}
                className="w-full text-left text-xs text-white/60 hover:text-white hover:bg-white/5 px-3 py-2 rounded-lg transition-colors"
              >
                {a.label} — {a.email}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
