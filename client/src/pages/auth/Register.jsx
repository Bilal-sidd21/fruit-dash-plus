// client/src/pages/auth/Register.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Leaf, ShoppingBag, Store, Bike } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    address: '',
    // Vendor fields
    shopName: '',
    hubLocation: 'Multan Express Hub',
    cnicOrLicense: '',
    payoutMethod: 'JazzCash',
    payoutAccount: '',
    // Rider fields
    cnicNumber: '',
    bikePlate: '',
    licenseNumber: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await registerUser({ ...form, role });
    setSubmitting(false);

    if (!res.success) {
      setError(res.message);
      return;
    }

    if (role === 'customer') {
      navigate('/customer/home');
    } else {
      // Vendor & Rider go to Pending Admin Approval screen
      navigate('/pending-approval');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-sm border border-slate-200/80 p-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-9 h-9 rounded-xl bg-[#065F46] flex items-center justify-center text-white">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="text-xl font-extrabold text-[#065F46]">
            Join Fruit Dash<span className="text-[#C2410C]">+</span>
          </span>
        </div>
        <p className="text-center text-xs text-slate-500 mb-6">
          Select your account role to get started in Multan, PK
        </p>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {[
            { id: 'customer', label: 'Customer', icon: ShoppingBag, desc: 'Buy Fresh Fruits' },
            { id: 'vendor', label: 'Seller Shop', icon: Store, desc: 'Register Mandi Store' },
            { id: 'rider', label: 'Dash Rider', icon: Bike, desc: 'Deliver & Earn' },
          ].map((item) => {
            const Icon = item.icon;
            const active = role === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-[#065F46] bg-emerald-50/70 ring-1 ring-[#065F46]'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Icon className={`w-5 h-5 mb-1.5 ${active ? 'text-[#065F46]' : 'text-slate-400'}`} />
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <div className="text-[10px] text-slate-500">{item.desc}</div>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Common Account Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                name="fullName"
                required
                value={form.fullName}
                onChange={handleChange}
                placeholder="e.g. Muhammad Bilal"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
              <input
                name="phone"
                required
                value={form.phone}
                onChange={handleChange}
                placeholder="0301-XXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="name@email.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Create password"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
              />
            </div>
          </div>

          {role === 'customer' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Multan Delivery Address
              </label>
              <input
                name="address"
                required
                value={form.address}
                onChange={handleChange}
                placeholder="House #, Street, Gulgasht Colony, Multan"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
              />
            </div>
          )}

          {/* Vendor Shop Registration Details */}
          {role === 'vendor' && (
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-3">
              <div className="text-xs font-bold text-[#065F46] uppercase tracking-wide">
                Seller Shop Registration (Admin Verification Required)
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Shop / Mandi Store Name</label>
                <input
                  name="shopName"
                  required
                  value={form.shopName}
                  onChange={handleChange}
                  placeholder="e.g. Multan Fresh Mandi Store"
                  className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Hub / Mandi Location</label>
                  <input
                    name="hubLocation"
                    required
                    value={form.hubLocation}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Owner CNIC / License #</label>
                  <input
                    name="cnicOrLicense"
                    required
                    value={form.cnicOrLicense}
                    onChange={handleChange}
                    placeholder="36302-XXXXXXX-1"
                    className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Payout Wallet</label>
                  <select
                    name="payoutMethod"
                    value={form.payoutMethod}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-sm bg-white rounded-xl border border-slate-200"
                  >
                    <option value="JazzCash">JazzCash</option>
                    <option value="EasyPaisa">EasyPaisa</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Payout Account #</label>
                  <input
                    name="payoutAccount"
                    required
                    value={form.payoutAccount}
                    onChange={handleChange}
                    placeholder="0301-XXXXXXX"
                    className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Rider Self-Registration Details */}
          {role === 'rider' && (
            <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-3">
              <div className="text-xs font-bold text-[#C2410C] uppercase tracking-wide">
                Dash Partner Registration (Admin Verification Required)
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">CNIC Number</label>
                  <input
                    name="cnicNumber"
                    required
                    value={form.cnicNumber}
                    onChange={handleChange}
                    placeholder="36302-XXXXXXX-5"
                    className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bike Plate #</label>
                  <input
                    name="bikePlate"
                    required
                    value={form.bikePlate}
                    onChange={handleChange}
                    placeholder="MNT-4821"
                    className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Driving License Number</label>
                <input
                  name="licenseNumber"
                  required
                  value={form.licenseNumber}
                  onChange={handleChange}
                  placeholder="DL-MLT-90812"
                  className="w-full px-3.5 py-2 text-sm bg-white rounded-xl border border-slate-200"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-[#065F46] hover:bg-[#047857] disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
          >
            {submitting
              ? 'Submitting to Supabase...'
              : role === 'customer'
              ? 'Create Customer Account'
              : `Submit ${role === 'vendor' ? 'Shop' : 'Rider'} Application for Admin Approval`}
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 mt-5">
          Already registered?{' '}
          <Link to="/login" className="text-[#065F46] font-bold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}