// client/src/pages/admin/AdminCommandCenter.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Store,
  Bike,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Layers,
  Wallet,
  LogOut,
  Clock,
  Activity,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { INITIAL_FRUITS } from '../../data/mockData';

export default function AdminCommandCenter() {
  const { currentUser, usersList, updateUserStatus, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('approvals'); // 'approvals' | 'catalog' | 'payments'
  const [catalog, setCatalog] = useState(() => {
    const saved = localStorage.getItem('fd_vendor_fruits');
    return saved ? JSON.parse(saved) : INITIAL_FRUITS;
  });

  const allOrders = JSON.parse(localStorage.getItem('fd_all_orders') || '[]');

  // Filter Vendors & Riders from AuthContext
  const partnerAccounts = usersList.filter(
    (u) => u.role === 'vendor' || u.role === 'rider'
  );
  const pendingCount = partnerAccounts.filter(
    (u) => u.accountStatus === 'pending'
  ).length;

  const toggleFruitStatus = (id) => {
    const updated = catalog.map((f) =>
      f.id === id ? { ...f, isActive: !f.isActive } : f
    );
    setCatalog(updated);
    localStorage.setItem('fd_vendor_fruits', JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* Admin Top Header */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#065F46] flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight">
                  Fruit Dash<span className="text-[#C2410C]">+</span> Command Center
                </h1>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ADMIN ONLY
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Multan Regional Operations • {currentUser?.email}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* 4 Platform KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Multan Hub GMV</span>
              <TrendingUp className="w-4 h-4 text-[#065F46]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">
              PKR {142500 + allOrders.reduce((s, o) => s + (o.totalPkr || 0), 0)}
            </div>
            <div className="text-[11px] font-bold text-[#065F46] mt-1">
              +22.6% Weekly Growth
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Pending Approvals</span>
              <Clock className="w-4 h-4 text-[#C2410C]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">
              {pendingCount}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1">
              Vendor Shops &amp; Riders
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Verified USDA Batches</span>
              <Layers className="w-4 h-4 text-[#065F46]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">
              {catalog.length}
            </div>
            <div className="text-[11px] font-bold text-emerald-700 mt-1">
              100% Lab Authenticated
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Cold-Chain 6°C SLA</span>
              <Activity className="w-4 h-4 text-[#065F46]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">99.2%</div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1">
              Avg. Delivery: 14 Mins
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 w-fit">
          {[
            {
              id: 'approvals',
              label: `Partner Approvals (${partnerAccounts.length})`,
              badge: pendingCount > 0 ? `${pendingCount} New` : null,
            },
            { id: 'catalog', label: 'Master USDA Catalog' },
            { id: 'payments', label: 'Payments & Payouts' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-2 py-0.5 rounded-full bg-[#C2410C] text-white text-[10px]">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: Vendor & Rider Approval Queue */}
        {activeTab === 'approvals' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">
                  Vendor Shops &amp; Dash Riders Verification Queue
                </h2>
                <p className="text-xs text-slate-500">
                  Approve newly registered sellers and riders before they can access their dashboards.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {partnerAccounts.map((user) => {
                const isVendor = user.role === 'vendor';
                return (
                  <div
                    key={user.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                          isVendor
                            ? 'bg-emerald-100 text-[#065F46]'
                            : 'bg-orange-100 text-[#C2410C]'
                        }`}
                      >
                        {isVendor ? (
                          <Store className="w-5 h-5" />
                        ) : (
                          <Bike className="w-5 h-5" />
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">
                            {isVendor
                              ? user.shopDetails?.shopName || user.fullName
                              : user.fullName}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {user.role}
                          </span>
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                              user.accountStatus === 'approved'
                                ? 'bg-emerald-100 text-[#065F46]'
                                : user.accountStatus === 'rejected'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {user.accountStatus}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 mt-1">
                          Owner/Contact: <strong>{user.fullName}</strong> ({user.phone}) •{' '}
                          {isVendor
                            ? `Hub: ${user.shopDetails?.hubLocation} • CNIC/Lic: ${user.shopDetails?.cnicOrLicense}`
                            : `Bike: ${user.riderDetails?.bikePlate} • License: ${user.riderDetails?.licenseNumber}`}
                        </p>
                      </div>
                    </div>

                    {/* Approve / Reject Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateUserStatus(user.id, 'approved')}
                        disabled={user.accountStatus === 'approved'}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          user.accountStatus === 'approved'
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-[#065F46] hover:bg-[#047857] text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve
                      </button>

                      <button
                        type="button"
                        onClick={() => updateUserStatus(user.id, 'rejected')}
                        disabled={user.accountStatus === 'rejected'}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          user.accountStatus === 'rejected'
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                        }`}
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Master USDA Catalog */}
        {activeTab === 'catalog' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100">
            {catalog.map((fruit) => (
              <div
                key={fruit.id}
                className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={fruit.image}
                    alt={fruit.name}
                    className="w-14 h-14 rounded-2xl object-cover"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {fruit.name}{' '}
                      <span className="text-xs font-semibold text-slate-400">
                        ({fruit.batchCode})
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      USDA {fruit.usdaId} • {fruit.brixSweetness} • GI {fruit.glycemicIndex} • Stock:{' '}
                      {fruit.stockKg} kg
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => toggleFruitStatus(fruit.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                    fruit.isActive !== false
                      ? 'bg-emerald-100 text-[#065F46]'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {fruit.isActive !== false ? '● Live on Marketplace' : '○ Hidden'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Payments & Payouts Ledger */}
        {activeTab === 'payments' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <Wallet className="w-4 h-4 text-[#065F46]" />
              <span>Transaction &amp; Escrow Ledger</span>
            </div>

            {(allOrders.length > 0
              ? allOrders
              : [
                  {
                    orderCode: '#FD-4821',
                    customerName: 'Bilal Siddiqui',
                    totalPkr: 1075,
                    payment: {
                      method: 'JazzCash Mobile Account',
                      transactionRef: '#JC-88219',
                      status: 'Paid & Verified',
                    },
                  },
                ]
            ).map((ord) => (
              <div
                key={ord.orderCode}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-extrabold text-slate-900">{ord.orderCode}</span> •{' '}
                  <span>{ord.customerName}</span>
                  <div className="text-slate-500 mt-0.5">
                    {ord.payment?.method} ({ord.payment?.transactionRef})
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#065F46]">
                    PKR {ord.totalPkr}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#065F46]">
                    {ord.payment?.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}