// client/src/pages/auth/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Leaf, ShieldCheck, Store, Bike, ShoppingBag, Lock, Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('customer@fruitdash.pk');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRedirect = (user) => {
    if ((user.role === 'vendor' || user.role === 'rider') && user.accountStatus !== 'approved') {
      navigate('/pending-approval');
      return;
    }
    if (user.role === 'customer') navigate('/customer/home');
    else if (user.role === 'vendor') navigate('/vendor/dashboard');
    else if (user.role === 'rider') navigate('/rider/dashboard');
    else if (user.role === 'admin') navigate('/admin/overview');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (!res.success) {
      setError(res.message);
    } else {
      handleRedirect(res.user);
    }
  };

  const quickLogin = async (demoEmail) => {
    setError('');
    setLoading(true);
    setEmail(demoEmail);
    setPassword('Password@123');

    const res = await login(demoEmail, 'Password@123');
    setLoading(false);

    if (!res.success) {
      setError(res.message);
    } else {
      handleRedirect(res.user);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-10 px-4">
      <div className="max-w-md w-full mx-auto bg-white rounded-3xl shadow-sm border border-slate-200/80 p-8">
        {/* Brand Header */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-[#065F46] flex items-center justify-center text-white">
            <Leaf className="w-6 h-6" />
          </div>
          <span className="text-2xl font-extrabold text-[#065F46] tracking-tight">
            Fruit Dash<span className="text-[#C2410C]">+</span>
          </span>
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#C2410C] text-white">
            LIVE
          </span>
        </div>
        <p className="text-center text-xs text-slate-500 mb-6">
          Multan Farm-Direct Marketplace & AI Nutrition Engine
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
                placeholder="you@fruitdash.pk"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#065F46] hover:bg-[#047857] disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
          >
            {loading ? 'Authenticating with Supabase...' : 'Sign In to Dashboard'}
          </button>
        </form>

        {/* Quick Demo Access for 4 Panels */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center mb-3">
            Instant 1-Click Panel Access (Demo)
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => quickLogin('customer@fruitdash.pk')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-50 text-[#065F46] text-xs font-semibold hover:bg-emerald-100 disabled:opacity-60 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Customer
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => quickLogin('vendor@fruitdash.pk')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" /> Seller Hub
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => quickLogin('rider@fruitdash.pk')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-orange-50 text-[#C2410C] text-xs font-semibold hover:bg-orange-100 disabled:opacity-60 cursor-pointer"
            >
              <Bike className="w-3.5 h-3.5" /> Rider Dash
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => quickLogin('admin@fruitdash.pk')}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Only
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 mt-6">
          New to Fruit Dash+?{' '}
          <Link to="/register" className="text-[#065F46] font-bold hover:underline">
            Create Account (Customer / Seller / Rider)
          </Link>
        </p>
      </div>
    </div>
  );
}