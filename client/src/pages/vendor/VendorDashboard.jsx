// client/src/pages/vendor/VendorDashboard.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Store,
  Plus,
  Minus,
  AlertTriangle,
  TrendingUp,
  ShoppingBag,
  Clock,
  LogOut,
  CheckCircle2,
  X,
  Wallet,
} from 'lucide-react';
import { INITIAL_FRUITS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

export default function VendorDashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('roster'); // 'roster' | 'orders' | 'payouts'
  const [fruits, setFruits] = useState(() => {
    const saved = localStorage.getItem('fd_vendor_fruits');
    return saved ? JSON.parse(saved) : INITIAL_FRUITS;
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [payoutRequested, setPayoutRequested] = useState(false);
 const [newBatch, setNewBatch] = useState({
  name: '',
  subtitle: 'Multan Direct Orchard • Fresh Harvest',
  batchCode: '#MNG-501',
  farmOrigin: 'Multan Orchards',
  gradeBadge: 'Grade A',
  category: 'Seasonal Mangoes',
  pricePerKg: 250,
  stockKg: 50,
  brixSweetness: 'Brix 20°',
  usdaId: '#169915',
  glycemicIndex: 48,
});

  const saveFruits = (updated) => {
    setFruits(updated);
    localStorage.setItem('fd_vendor_fruits', JSON.stringify(updated));
  };

  const adjustStock = (id, delta) => {
    const updated = fruits.map((f) =>
      f.id === id ? { ...f, stockKg: Math.max(0, Number((f.stockKg + delta).toFixed(1))) } : f
    );
    saveFruits(updated);
  };

  const handleCreateBatch = (e) => {
    e.preventDefault();
    const created = {
      ...newBatch,
      id: Date.now(),
      vendorShopId: 104,
      vendorName: currentUser?.shopDetails?.shopName || 'Multan Fresh Mandi Store',
      pricePerKg: Number(newBatch.pricePerKg),
      stockKg: Number(newBatch.stockKg),
      harvestedHoursAgo: 2,
      ripenessStage: 'Optimal Sweetness',
      energyKcal: 55,
      naturalFructoseG: 11.2,
      dietaryFiberG: 2.2,
      vitaminCMg: 42.0,
      vitaminCDvPercent: 70,
      glycemicIndex: Number(newBatch.glycemicIndex),
      giStatus: Number(newBatch.glycemicIndex) < 55 ? 'Low GI' : 'Moderate',
      clinicalVerdict: 'Freshly lab-logged Multan batch verified for cold-chain dispatch.',
      image:
        'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=800&q=80',
      isActive: true,
    };
  saveFruits([created, ...fruits]);
    setNewBatch((prev) => ({
      ...prev,
      name: '',
      batchCode: `#MNG-${Math.floor(500 + Math.random() * 400)}`,
    }));
    setShowAddModal(false);
  };

  const allOrders = JSON.parse(localStorage.getItem('fd_all_orders') || '[]');
  const shopName = currentUser?.shopDetails?.shopName || 'Multan Fresh Mandi Store';
  const vendorCode = currentUser?.shopDetails?.vendorCode || '#V-104';

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* Top Seller Hub Header (Matches Screenshot 5) */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#065F46] text-white flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-slate-900">{shopName}</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#065F46]">
                  {vendorCode}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {currentUser?.shopDetails?.hubLocation || 'Multan Express Hub'} • Mandi Seller Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Open for Orders Live Toggle */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-2 border transition cursor-pointer ${
                isOpen
                  ? 'bg-emerald-50 text-[#065F46] border-emerald-300'
                  : 'bg-slate-100 text-slate-500 border-slate-300'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${isOpen ? 'bg-emerald-500' : 'bg-slate-400'}`}
              />
              {isOpen ? 'Open for Orders' : 'Store Paused'}
            </button>

            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {/* 3 KPI Metrics Row (Matches Screenshot 5) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Today&apos;s Revenue</span>
              <TrendingUp className="w-4 h-4 text-[#065F46]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">PKR 24,800</div>
            <div className="text-[11px] font-bold text-[#065F46] mt-1">+18.4% vs yesterday</div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Active Orders</span>
              <ShoppingBag className="w-4 h-4 text-[#C2410C]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{14 + allOrders.length}</div>
            <div className="text-[11px] font-semibold text-slate-500 mt-1">
              Ready for 6°C pouch dispatch
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-5">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>Avg. Dispatch Time</span>
              <Clock className="w-4 h-4 text-[#065F46]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">11 Mins</div>
            <div className="text-[11px] font-bold text-emerald-700 mt-1">SLA Target: &lt; 15m</div>
          </div>
        </div>

        {/* Navigation Tabs + Add Batch CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80">
            {[
              { id: 'roster', label: 'Stock Roster' },
              { id: 'orders', label: `Incoming Orders (${allOrders.length || 2})` },
              { id: 'payouts', label: 'JazzCash Wallet' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#065F46] text-white'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-[#065F46] hover:bg-[#047857] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New Fruit / Batch
          </button>
        </div>

        {/* TAB 1: Stock Roster (Matches Screenshot 5) */}
        {activeTab === 'roster' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 divide-y divide-slate-100">
            {fruits.map((fruit) => {
              const isLowStock = fruit.stockKg <= 10;
              return (
                <div
                  key={fruit.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <img
                      src={fruit.image}
                      alt={fruit.name}
                      className="w-16 h-16 rounded-2xl object-cover bg-slate-100"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-slate-900">{fruit.name}</h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {fruit.batchCode}
                        </span>
                        {isLowStock && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                            <AlertTriangle className="w-3 h-3" /> CRITICAL: LOW STOCK
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        PKR {fruit.pricePerKg}/kg • {fruit.brixSweetness} • USDA {fruit.usdaId}
                      </p>
                    </div>
                  </div>

                  {/* Quick - / + kg Stock Adjustments */}
                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <div className="text-right mr-2">
                      <div className="text-[10px] uppercase font-bold text-slate-400">Available</div>
                      <div
                        className={`text-sm font-extrabold ${
                          isLowStock ? 'text-red-600' : 'text-[#065F46]'
                        }`}
                      >
                        {fruit.stockKg} kg
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl">
                      <button
                        type="button"
                        onClick={() => adjustStock(fruit.id, -5)}
                        className="px-2.5 py-1.5 rounded-lg bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-0.5"
                      >
                        <Minus className="w-3 h-3" /> 5kg
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustStock(fruit.id, 5)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#065F46] text-xs font-bold text-white hover:bg-[#047857] cursor-pointer flex items-center gap-0.5"
                      >
                        <Plus className="w-3 h-3" /> 5kg
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 2: Incoming Orders */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">Active Mandi Dispatch Queue</h2>
            {(allOrders.length > 0
              ? allOrders
              : [
                  {
                    orderCode: '#FD-4821',
                    customerName: 'Bilal Siddiqui',
                    deliveryAddress: 'Gulgasht Colony, Multan',
                    totalPkr: 1075,
                    payment: { transactionRef: '#JC-88219', status: 'Paid & Verified' },
                  },
                ]
            ).map((ord) => (
              <div
                key={ord.orderCode}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    {ord.orderCode} • {ord.customerName}
                  </div>
                  <div className="text-[11px] text-slate-500">{ord.deliveryAddress}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-[#065F46]">PKR {ord.totalPkr}</div>
                  <div className="text-[10px] font-bold text-emerald-700">
                    {ord.payment?.transactionRef} ({ord.payment?.status})
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Payout Wallet */}
        {activeTab === 'payouts' && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#065F46]">
                <Wallet className="w-4 h-4" /> Connected Payout Account
              </div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                Available Balance: PKR 24,800
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser?.shopDetails?.payoutMethod || 'JazzCash'}:{' '}
                {currentUser?.shopDetails?.payoutAccount || '0301-2223344'}
              </p>
            </div>

            {payoutRequested ? (
              <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-100 text-[#065F46] text-xs font-extrabold">
                <CheckCircle2 className="w-4 h-4" /> Payout Sent to Admin Queue
              </span>
            ) : (
              <button
                onClick={() => setPayoutRequested(true)}
                className="px-5 py-3 rounded-2xl bg-[#065F46] text-white text-xs font-bold hover:bg-[#047857] cursor-pointer"
              >
                Withdraw to JazzCash
              </button>
            )}
          </div>
        )}
      </main>

      {/* Add New Fruit / Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">Add New Fruit / Batch</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fruit Name</label>
                <input
                  required
                  value={newBatch.name}
                  onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })}
                  placeholder="e.g. Chaunsa Honey Mango"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price (PKR/kg)</label>
                  <input
                    type="number"
                    required
                    value={newBatch.pricePerKg}
                    onChange={(e) => setNewBatch({ ...newBatch, pricePerKg: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stock (kg)</label>
                  <input
                    type="number"
                    required
                    value={newBatch.stockKg}
                    onChange={(e) => setNewBatch({ ...newBatch, stockKg: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brix Sweetness</label>
                  <input
                    value={newBatch.brixSweetness}
                    onChange={(e) => setNewBatch({ ...newBatch, brixSweetness: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">USDA Lab ID</label>
                  <input
                    value={newBatch.usdaId}
                    onChange={(e) => setNewBatch({ ...newBatch, usdaId: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#065F46] text-white text-xs font-bold hover:bg-[#047857] cursor-pointer"
              >
                Publish Batch to Customer Marketplace
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}