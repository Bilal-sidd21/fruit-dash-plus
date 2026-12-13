// client/src/pages/customer/ProductDetail.jsx
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Activity, Sparkles, Minus, Plus, ShoppingBag } from 'lucide-react';
import { INITIAL_FRUITS } from '../../data/mockData';
import { useCart } from '../../context/CartContext';

const RIPENESS_STAGES = [
  { label: 'Firm (2–3 Days)', brix: 'Brix 17°' },
  { label: 'Optimal Sweetness', brix: 'Brix 21°' },
  { label: 'Ultra Honey', brix: 'Brix 24°' },
];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const fruit = INITIAL_FRUITS.find((f) => f.id === Number(id)) || INITIAL_FRUITS[0];

  const [selectedStage, setSelectedStage] = useState(fruit.ripenessStage);
  const [weightKg, setWeightKg] = useState(1.0);

  const handleAddBasket = () => {
    addToCart(fruit, weightKg);
    navigate('/customer/checkout');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top Back Button */}
      <button
        onClick={() => navigate('/customer/home')}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#065F46] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Today&apos;s Harvest
      </button>

      {/* Hero Product Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-2xs">
        <div className="relative h-60 bg-slate-100">
          <img src={fruit.image} alt={fruit.name} className="w-full h-full object-cover" />
          <span className="absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full bg-[#065F46] text-white">
            {fruit.gradeBadge} • Batch {fruit.batchCode}
          </span>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{fruit.name}</h1>
              <p className="text-xs text-slate-500 mt-0.5">{fruit.subtitle}</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-[#065F46]">
                PKR {fruit.pricePerKg}
                <span className="text-xs font-normal text-slate-400"> / kg</span>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700">
                In Stock: {fruit.stockKg} kg
              </span>
            </div>
          </div>

          {/* Interactive Ripeness Profile */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                Ripeness Profile
              </span>
              <span className="text-xs font-bold text-[#C2410C]">{fruit.brixSweetness}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {RIPENESS_STAGES.map((stage) => {
                const active = selectedStage === stage.label;
                return (
                  <button
                    key={stage.label}
                    type="button"
                    onClick={() => setSelectedStage(stage.label)}
                    className={`p-2.5 rounded-xl border text-center transition cursor-pointer ${
                      active
                        ? 'bg-[#065F46] text-white border-[#065F46]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-[11px] font-bold">{stage.label}</div>
                    <div className={`text-[10px] mt-0.5 ${active ? 'text-emerald-200' : 'text-slate-400'}`}>
                      {stage.brix}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI & USDA Lab Data (Per 100g) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#065F46]" />
                <h2 className="text-sm font-extrabold text-slate-900">
                  AI &amp; USDA Lab Data (Per 100g)
                </h2>
              </div>
              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#065F46]" />
                USDA ID {fruit.usdaId}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                <div className="text-[11px] text-slate-500">Energy</div>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {fruit.energyKcal} kcal
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
                <div className="text-[11px] text-slate-500">Natural Fructose</div>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {fruit.naturalFructoseG} g
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="text-[11px] text-slate-500">Dietary Fiber</div>
                <div className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {fruit.dietaryFiberG} g
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-100">
                <div className="text-[11px] text-slate-500">Vitamin C</div>
                <div className="text-lg font-extrabold text-[#C2410C] mt-0.5">
                  {fruit.vitaminCMg} mg
                </div>
                <div className="text-[10px] font-semibold text-slate-500">
                  {fruit.vitaminCDvPercent}% DV
                </div>
              </div>
            </div>

            {/* Glycemic Index Bar */}
            <div className="mt-3 p-3.5 rounded-2xl bg-white border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-700">Glycemic Index (GI)</span>
                <span className="text-[#065F46]">
                  {fruit.glycemicIndex} — {fruit.giStatus}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-[#065F46] rounded-full"
                  style={{ width: `${Math.min(100, fruit.glycemicIndex)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Clinical Nutrition Verdict */}
          <div className="p-4 rounded-2xl bg-[#065F46] text-white space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
              <Sparkles className="w-4 h-4" /> Clinical Nutrition Verdict
            </div>
            <p className="text-xs leading-relaxed text-emerald-50">{fruit.clinicalVerdict}</p>
          </div>

          {/* Weight Selector & Add to Cart */}
          <div className="pt-2 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-slate-100 px-3 py-2 rounded-2xl">
              <button
                type="button"
                onClick={() => setWeightKg((w) => Math.max(0.5, Number((w - 0.5).toFixed(1))))}
                className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-slate-900 w-14 text-center">
                {weightKg} kg
              </span>
              <button
                type="button"
                onClick={() => setWeightKg((w) => Number((w + 0.5).toFixed(1)))}
                className="w-8 h-8 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-2xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddBasket}
              className="flex-1 py-3.5 px-5 rounded-2xl bg-[#065F46] hover:bg-[#047857] text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Basket • PKR {Math.round(fruit.pricePerKg * weightKg)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}