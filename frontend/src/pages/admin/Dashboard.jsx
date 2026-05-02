import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ orders: 0, products: 0, users: 0, revenue: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/api/orders`),
      axios.get(`${API}/api/products`),
      user.role === 'admin' ? axios.get(`${API}/api/users`) : Promise.resolve({ data: { data: [] } }),
    ]).then(([ord, prod, usr]) => {
      const orders = ord.data.data || [];
      const products = prod.data.data || [];
      const users = usr.data.data || [];
      const revenue = orders.filter(o => o.order_status !== 'Cancelled')
                            .reduce((s, o) => s + parseFloat(o.total_amount), 0);
      setStats({ orders: orders.length, products: products.length, users: users.length, revenue });
      setRecentOrders(orders.slice(0, 5));
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, [user.role]);

  const STATUS_COLORS = {
    Pending:   'bg-amber-900/60 text-amber-400',
    Shipped:   'bg-blue-900/60 text-blue-400',
    Delivered: 'bg-green-900/60 text-green-400',
    Cancelled: 'bg-red-900/60 text-red-400',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-white/40 mt-1">Welcome back, {user.name} <span className="badge bg-primary-900 text-primary-300 capitalize ml-2">{user.role}</span></p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total Orders',   value: stats.orders,   icon: '📦', color: 'from-blue-600 to-blue-800' },
          { label: 'Products',       value: stats.products, icon: '🏷️',  color: 'from-purple-600 to-purple-800' },
          { label: 'Total Users',    value: stats.users,    icon: '👥',  color: 'from-green-600 to-green-800' },
          { label: 'Revenue',        value: `₱${stats.revenue.toLocaleString('en-PH', { minimumFractionDigits: 0 })}`, icon: '💰', color: 'from-amber-600 to-amber-800' },
        ].map(s => (
          <div key={s.label} className={`card bg-gradient-to-br ${s.color} border-0 text-white`}>
            <div className="text-3xl mb-2">{s.icon}</div>
            <p className="text-3xl font-black">{loading ? '…' : s.value}</p>
            <p className="text-white/70 text-sm mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        <Link to="/admin/products" className="card hover:border-primary-500/50 hover:bg-dark-800 transition-all group">
          <div className="text-3xl mb-2">🏷️</div>
          <p className="font-bold group-hover:text-primary-400 transition-colors">Manage Products</p>
          <p className="text-white/40 text-sm">Add, edit, delete products</p>
        </Link>
        <Link to="/admin/orders" className="card hover:border-primary-500/50 hover:bg-dark-800 transition-all group">
          <div className="text-3xl mb-2">📦</div>
          <p className="font-bold group-hover:text-primary-400 transition-colors">Manage Orders</p>
          <p className="text-white/40 text-sm">Update order statuses</p>
        </Link>
        {user.role === 'admin' && (
          <Link to="/admin/users" className="card hover:border-primary-500/50 hover:bg-dark-800 transition-all group">
            <div className="text-3xl mb-2">👥</div>
            <p className="font-bold group-hover:text-primary-400 transition-colors">Manage Users</p>
            <p className="text-white/40 text-sm">View and manage accounts</p>
          </Link>
        )}
      </div>

      {/* Recent Orders */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Recent Orders</h2>
          <Link to="/admin/orders" className="text-primary-400 text-sm hover:text-primary-300 transition-colors">View all →</Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="text-white/40 text-center py-8">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 text-left border-b border-white/10">
                  <th className="pb-3 font-medium">Order #</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Total</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentOrders.map(o => (
                  <tr key={o.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 font-semibold text-primary-400">#{o.id}</td>
                    <td className="py-3 text-white/70">{o.customer_name || 'N/A'}</td>
                    <td className="py-3 font-semibold">₱{parseFloat(o.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                    <td className="py-3"><span className={`badge ${STATUS_COLORS[o.order_status] || ''}`}>{o.order_status}</span></td>
                    <td className="py-3 text-white/40">{new Date(o.placed_at).toLocaleDateString('en-PH')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
