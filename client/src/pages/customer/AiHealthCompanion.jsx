// client/src/pages/customer/AiHealthCompanion.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, ShoppingBag, Activity } from 'lucide-react';
import { INITIAL_FRUITS } from '../../data/mockData';
import { useCart } from '../../context/CartContext';

const HEALTH_GOALS = [
  {
    id: 'diabetic',
    title: 'Diabetic & Blood Sugar Control',
    desc: 'Prioritizes Ultra-Low GI (< 45) & high pectin fiber fruits to prevent glucose spikes.',
    aiExplanation:
      'Selected Multan Farm Guavas (GI 12) and Blood Red Oranges (GI 42) for slow fructose release and cellular insulin support.',
    basket: [
      { fruitId: 3, weightKg: 1.5 },
      { fruitId: 2, weightKg: 1.0 },
    ],
  },
  {
    id: 'immunity',
    title: 'Immunity & Vitamin C Surge',
    desc: 'Maximizes daily Vitamin C (> 200% DV) and anthocyanin antioxidants.',
    aiExplanation:
      'Combined Sargodha Blood Red Oranges (88% DV) with Multan Pink Guavas (250% DV) for peak immune cell defense.',
    basket: [
      { fruitId: 2, weightKg: 2.0 },
      { fruitId: 3, weightKg: 1.0 },
    ],
  },
  {
    id: 'energy',
    title: 'Post-Workout & Natural Energy',
    desc: 'Balanced natural fructose, hydration, and mangiferin recovery nutrients.',
    aiExplanation:
      'Paired Grade-A Sindhri Mangoes (Brix 21°) with Kashmiri Gala Apples for sustained glycogen replenishment.',
    basket: [
      { fruitId: 1, weightKg: 1.5 },
      { fruitId: 4, weightKg: 1.0 },
    ],
  },
];

export default function AiHealthCompanion() {
  const [selectedGoal, setSelectedGoal] = useState(HEALTH_GOALS[0]);
  const { setCustomBasket } = useCart();
  const navigate = useNavigate();

  const recommendedItems = selectedGoal.basket.map((item) => ({
    fruit: INITIAL_FRUITS.find((f) => f.id === item.fruitId),
    weightKg: item.weightKg,
  }));

  const totalCost = recommendedItems.reduce(
    (sum, item) => sum + Math.round(item.fruit.pricePerKg * item.weightKg),
    0
  );

  const handleApplyAiBasket = () => {
    setCustomBasket(recommendedItems);
    navigate('/customer/checkout');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-linear-to-r from-[#065F46] to-[#047857] rounded-3xl p-6 text-white">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-200">
          <Sparkles className="w-4 h-4" /> AI Nutrition Engine
        </div>
        <h1 className="text-2xl font-extrabold mt-1">AI Health Diet Companion</h1>
        <p className="text-xs text-emerald-100 mt-1">
          Choose your clinical wellness goal — our AI curates an optimal basket from today&apos;s Multan harvest.
        </p>
      </div>

      {/* Goal Selection Cards */}
      <div className="space-y-2.5">
        {HEALTH_GOALS.map((goal) => {
          const active = selectedGoal.id === goal.id;
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => setSelectedGoal(goal)}
              className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                active
                  ? 'bg-emerald-50/70 border-[#065F46] ring-1 ring-[#065F46]'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-slate-900">{goal.title}</span>
                {active && <CheckCircle2 className="w-5 h-5 text-[#065F46]" />}
              </div>
              <p className="text-xs text-slate-500 mt-1">{goal.desc}</p>
            </button>
          );
        })}
      </div>

      {/* AI Generated Prescription Basket */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-extrabold text-[#065F46] uppercase">
          <Activity className="w-4 h-4" /> AI Clinical Recommendation
        </div>
        <p className="text-xs text-slate-600 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
          {selectedGoal.aiExplanation}
        </p>

        <div className="divide-y divide-slate-100">
          {recommendedItems.map(({ fruit, weightKg }) => (
            <div key={fruit.id} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={fruit.image}
                  alt={fruit.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div>
                  <div className="text-sm font-bold text-slate-900">{fruit.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {weightKg} kg • GI {fruit.glycemicIndex} • Vit-C {fruit.vitaminCDvPercent}% DV
                  </div>
                </div>
              </div>
              <div className="text-sm font-extrabold text-[#065F46]">
                PKR {Math.round(fruit.pricePerKg * weightKg)}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleApplyAiBasket}
          className="w-full py-3.5 rounded-2xl bg-[#065F46] hover:bg-[#047857] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          Load AI Basket into Checkout • PKR {totalCost}
        </button>
      </div>
    </div>
  );
}