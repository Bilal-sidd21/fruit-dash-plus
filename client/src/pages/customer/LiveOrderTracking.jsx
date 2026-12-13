// client/src/pages/customer/LiveOrderTracking.jsx
import { useState, useEffect } from 'react';
import {
  ThermometerSnowflake,
  Star,
  Phone,
  CheckCircle2,
  Circle,
  ShieldCheck,
  Navigation,
} from 'lucide-react';
import { api, socket } from '../../api/client';

const FALLBACK_ORDER = {
  orderCode: '#FD-4821',
  deliveryAddress: 'House 42-B, Street 7, Gulgasht Colony, Multan',
  totalPkr: 1075,
  payment: {
    method: 'JazzCash Mobile Account',
    transactionRef: '#JC-88219',
    status: 'Paid & Verified',
  },
  statusStep: 2,
  otp: '4829',
};

// Normalize both PostgreSQL snake_case rows and camelCase localStorage objects
const normalizeOrder = (raw) => {
  if (!raw) return null;
  return {
    orderCode: raw.order_code || raw.orderCode,
    deliveryAddress: raw.delivery_address || raw.deliveryAddress,
    totalPkr: Number(raw.total_pkr ?? raw.totalPkr ?? 0),
    payment: raw.payment || FALLBACK_ORDER.payment,
    statusStep: Number(raw.status_step ?? raw.statusStep ?? 2),
    otp: String(raw.otp || '4829'),
  };
};

export default function LiveOrderTracking() {
  const [order, setOrder] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('fd_active_order') || 'null');
    return normalizeOrder(saved) || FALLBACK_ORDER;
  });

  useEffect(() => {
    let isMounted = true;

    const loadLatestOrder = async () => {
      try {
        const res = await api.get('/orders');
        if (!isMounted || !Array.isArray(res.data) || res.data.length === 0) return;

        const saved = JSON.parse(localStorage.getItem('fd_active_order') || 'null');
        const targetCode = saved?.orderCode || saved?.order_code;
        const matched =
          res.data.find((o) => o.order_code === targetCode) || res.data[0];

        const normalized = normalizeOrder(matched);
        if (normalized) {
          setOrder(normalized);
          localStorage.setItem('fd_active_order', JSON.stringify(normalized));
        }
      } catch (err) {
        console.error('Failed to load order from Supabase:', err.message);
      }
    };

    loadLatestOrder();

    // Real-time Socket.io listener when Rider verifies OTP or updates step
    const handleStepUpdated = (updatedRow) => {
      const normalized = normalizeOrder(updatedRow);
      if (!normalized) return;

      setOrder((prev) => {
        if (prev.orderCode === normalized.orderCode || !prev.orderCode) {
          localStorage.setItem('fd_active_order', JSON.stringify(normalized));
          return normalized;
        }
        return prev;
      });
    };

    socket.on('order_step_updated', handleStepUpdated);

    return () => {
      isMounted = false;
      socket.off('order_step_updated', handleStepUpdated);
    };
  }, []);

  const currentStep = order.statusStep ?? 2;

  const steps = [
    { title: 'Order Confirmed & Mandi Picked', time: '12:30 PM', desc: 'Multan Express Hub (#V-104)' },
    { title: 'Brix & Grade-A Quality Inspected', time: '12:34 PM', desc: 'Verified fresh batch sealed' },
    { title: 'Out for Delivery (6°C Pouch)', time: '12:38 PM', desc: 'En route via Bosan Rd -> Gulgasht' },
    { title: 'Delivered at Doorstep', time: 'Est. 12:48 PM', desc: `Share OTP ${order.otp} with rider` },
  ];

  const handleSimulateNextStep = async () => {
    const nextStep = Math.min(3, currentStep + 1);
    setOrder((prev) => {
      const updated = { ...prev, statusStep: nextStep };
      localStorage.setItem('fd_active_order', JSON.stringify(updated));
      return updated;
    });

    try {
      await api.patch(`/orders/${encodeURIComponent(order.orderCode)}/step`, {
        statusStep: nextStep,
      });
    } catch (err) {
      console.error('Failed to sync step to backend:', err.message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top Status Banner */}
      <div className="bg-[#065F46] text-white rounded-3xl p-5 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15">
            Order {order.orderCode} • LIVE GPS
          </span>
          <h1 className="text-xl font-extrabold mt-2">
            {currentStep === 3 ? 'Order Delivered!' : 'Arriving in 11 Mins'}
          </h1>
          <p className="text-xs text-emerald-100 mt-0.5">{order.deliveryAddress}</p>
        </div>

        <div className="text-right bg-white/10 px-3.5 py-2.5 rounded-2xl">
          <div className="text-[10px] text-emerald-200 uppercase font-bold">Doorstep OTP</div>
          <div className="text-xl font-extrabold tracking-widest">{order.otp}</div>
        </div>
      </div>

      {/* Interactive Multan Route Visual Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-2xs">
        <div className="relative h-48 bg-emerald-950/90 p-5 flex flex-col justify-between text-white overflow-hidden">
          {/* Decorative Route SVG */}
          <svg
            className="absolute inset-0 w-full h-full opacity-35"
            viewBox="0 0 400 180"
            fill="none"
          >
            <path
              d="M 40 140 Q 150 30, 260 95 T 360 45"
              stroke="#34D399"
              strokeWidth="4"
              strokeDasharray="8 6"
            />
            <circle cx="40" cy="140" r="7" fill="#10B981" />
            <circle cx="245" cy="92" r="8" fill="#F97316" />
            <circle cx="360" cy="45" r="7" fill="#FFFFFF" />
          </svg>

          <div className="relative z-10 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 text-xs font-bold text-emerald-300">
              <Navigation className="w-3.5 h-3.5" /> Bosan Rd → Gulgasht Colony
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-xs font-bold text-emerald-200">
              <ThermometerSnowflake className="w-3.5 h-3.5" /> 6°C Pouch Verified
            </span>
          </div>

          <div className="relative z-10 flex items-center justify-between text-[11px] text-emerald-100">
            <span>Pickup: Multan Express Hub (#V-104)</span>
            <span>Distance: 2.4 km remaining</span>
          </div>
        </div>

        {/* Rider Info Bar */}
        <div className="p-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-[#065F46] font-extrabold flex items-center justify-center text-sm">
              TM
            </div>
            <div>
              <div className="text-sm font-extrabold text-slate-900">Tariq Mehmood</div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> 4.9
                </span>
                <span>• 410 drops • Bike MNT-4821</span>
              </div>
            </div>
          </div>

          <a
            href="tel:03029988776"
            className="p-2.5 rounded-xl bg-emerald-50 text-[#065F46] hover:bg-emerald-100"
          >
            <Phone className="w-4 h-4" />
          </a>
        </div>

        {/* Payment Receipt Strip */}
        <div className="px-4 py-3 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#065F46]" />
            <span>
              {order.payment?.method} •{' '}
              <strong className="text-slate-900">{order.payment?.transactionRef}</strong>
            </span>
          </div>
          <span className="font-extrabold text-[#065F46]">
            PKR {order.totalPkr} ({order.payment?.status})
          </span>
        </div>
      </div>

      {/* 4-Step Live Delivery Timeline */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">Live Delivery Timeline</h2>
          {currentStep < 3 && (
            <button
              type="button"
              onClick={handleSimulateNextStep}
              className="text-[11px] font-bold text-[#065F46] hover:underline cursor-pointer"
            >
              Simulate Next Step →
            </button>
          )}
        </div>

        <div className="space-y-4">
          {steps.map((step, index) => {
            const done = index <= currentStep;
            return (
              <div key={step.title} className="flex items-start gap-3">
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-[#065F46] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-extrabold ${
                        done ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="text-[11px] text-slate-400">{step.time}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}