// client/src/pages/customer/CustomerHome.jsx
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Plus,
  Clock,
  ShieldCheck,
  ArrowRight,
  Store,
  Check,
} from 'lucide-react';
import { INITIAL_FRUITS } from '../../data/mockData';
import { useCart } from '../../context/CartContext';

const FILTERS = [
  'All Harvest',
  'Low Sugar (Diabetic Friendly)',
  'Immunity Boost',
  'Seasonal Mangoes',
  'Citrus & Berries',
];

const getVendorKey = (fruit) =>
  String(fruit.vendorShopId || fruit.vendorName || fruit.farmOrigin || 'default-vendor');

export default function CustomerHome() {
  const navigate = useNavigate();
  const { addToCart, selectedVendors, setSelectedVendors } = useCart();

  const [search, setSearch] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All Harvest');
  const [browsingVendorId, setBrowsingVendorId] = useState(null);
  const [addedId, setAddedId] = useState(null);

  const vendors = useMemo(() => {
    const map = new Map();
    INITIAL_FRUITS.forEach((f) => {
      const id = getVendorKey(f);
      if (!map.has(id)) {
        map.set(id, {
          id,
          name: f.vendorName || f.farmOrigin || 'Multan Orchard',
          origin: f.farmOrigin || 'Multan Hub',
          count: 0,
        });
      }
      map.get(id).count += 1;
    });
    return Array.from(map.values());
  }, []);

  const toggleVendor = (vendorId) => {
    setSelectedVendors((prev) =>
      prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]
    );
  };

  const handleBrowseStore = (vendorId) => {
    setBrowsingVendorId(vendorId);
    setSelectedVendors((prev) => (prev.includes(vendorId) ? prev : [...prev, vendorId]));
  };

  const activeStore = vendors.find((v) => v.id === browsingVendorId) || null;

  const filteredFruits = INITIAL_FRUITS.filter((f) => {
    const vid = getVendorKey(f);
    const matchesSearch =
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.farmOrigin.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      selectedFilter === 'All Harvest' || f.category === selectedFilter;
    const matchesStore = browsingVendorId ? vid === browsingVendorId : true;
    const matchesSelectedVendors =
      browsingVendorId || selectedVendors.length === 0 ? true : selectedVendors.includes(vid);

    return matchesSearch && matchesCat && matchesStore && matchesSelectedVendors;
  });

  const handleQuickAdd = (e, fruit) => {
    e.stopPropagation();
    addToCart(fruit, 1.0);
    setAddedId(fruit.id);
    setTimeout(() => setAddedId(null), 900);
  };

  return (
    <div className="space-y-5">
      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Sindhri mangoes, low-GI guavas, Multan orchards..."
          className="w-full pl-11 pr-4 py-3 text-sm bg-white rounded-2xl border border-slate-200/90 shadow-2xs focus:outline-none focus:border-[#065F46]"
        />
      </div>

      {/* Hero Flash Banner */}
      <div className="rounded-3xl bg-linear-to-r from-[#065F46] to-[#047857] p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15">
            12-Min Cold-Chain Dash • 6°C Pouch
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold mt-2">
            Multan Orchard Direct Harvest
          </h1>
          <p className="text-xs text-emerald-100 mt-1">
            USDA Lab-verified Brix sweetness &amp; Glycemic Index on every batch.
          </p>
        </div>
        <button
          onClick={() => navigate('/customer/ai-diet')}
          className="self-start sm:self-center shrink-0 px-4 py-2.5 rounded-xl bg-white text-[#065F46] text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-50 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#C2410C]" />
          Ask AI Diet Companion
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Vendor Select / Deselect & Store Browser */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
            <Store className="w-4 h-4 text-[#065F46]" />
            Select Vendors ({selectedVendors.length === 0 ? 'All' : selectedVendors.length})
          </span>
          {selectedVendors.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedVendors([]);
                setBrowsingVendorId(null);
              }}
              className="text-[11px] font-bold text-[#065F46] hover:underline cursor-pointer"
            >
              Show All Vendors
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {vendors.map((v) => {
            const active = selectedVendors.includes(v.id);
            return (
              <div
                key={v.id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition ${
                  active
                    ? 'border-[#065F46] bg-emerald-50 text-[#065F46]'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleVendor(v.id)}
                  className="flex items-center gap-1.5 font-bold cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border ${
                      active
                        ? 'bg-[#065F46] border-[#065F46] text-white'
                        : 'bg-white border-slate-300'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                  </span>
                  <span>{v.name}</span>
                  <span className="text-[10px] opacity-70">({v.count})</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleBrowseStore(v.id)}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#065F46] text-white hover:bg-[#047857] cursor-pointer"
                >
                  Browse Store
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Storefront Banner */}
      {activeStore && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#065F46]">
              Vendor Storefront
            </div>
            <h3 className="text-sm font-extrabold text-slate-900">{activeStore.name}</h3>
            <p className="text-[11px] text-slate-600">
              {activeStore.origin} • {filteredFruits.length} verified batches
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBrowsingVendorId(null)}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
          >
            ← Back to Selected Vendors
          </button>
        </div>
      )}

      {/* Biometric Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTERS.map((filter) => {
          const active = selectedFilter === filter;
          return (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-[#065F46] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Today's Harvest Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-extrabold text-slate-900">
            {activeStore ? `${activeStore.name} Harvest` : "Today's Harvest"}
          </h2>
          <span className="text-xs font-semibold text-[#065F46]">
            {filteredFruits.length} Verified Batches
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFruits.map((fruit) => (
            <div
              key={fruit.id}
              onClick={() => navigate(`/customer/fruit/${fruit.id}`)}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-2xs hover:shadow-md transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-slate-100">
                  <img
                    src={fruit.image}
                    alt={fruit.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#065F46] text-white">
                    {fruit.gradeBadge}
                  </span>
                  <span className="absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/95 text-slate-800">
                    {fruit.brixSweetness}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <Clock className="w-3 h-3 text-[#C2410C]" />
                    <span>
                      Harvested {fruit.harvestedHoursAgo}h ago • {fruit.farmOrigin}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-slate-900 mt-1">{fruit.name}</h3>
                  <p className="text-xs text-slate-500">{fruit.subtitle}</p>

                  {/* Quick Bio-Metric Badges */}
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-[#065F46] border border-emerald-200">
                      GI: {fruit.glycemicIndex} ({fruit.giStatus})
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                      Vit-C {fruit.vitaminCDvPercent}% DV
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-lg font-extrabold text-[#065F46]">
                    PKR {fruit.pricePerKg}
                  </span>
                  <span className="text-xs text-slate-400"> / kg</span>
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <ShieldCheck className="w-3 h-3 text-[#065F46]" />
                    USDA {fruit.usdaId}
                  </div>
                </div>

                <button
                  onClick={(e) => handleQuickAdd(e, fruit)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer ${
                    addedId === fruit.id
                      ? 'bg-emerald-100 text-[#065F46]'
                      : 'bg-[#065F46] hover:bg-[#047857] text-white'
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  {addedId === fruit.id ? 'Added 1kg' : 'Add'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}