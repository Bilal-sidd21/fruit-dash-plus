// client/src/pages/rider/RiderDashboard.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bike,
  ThermometerSnowflake,
  Navigation,
  CheckCircle2,
  Star,
  LogOut,
  ShieldCheck,
  Banknote,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, socket } from '../../api/client';

const FALLBACK_ORDER = {
  orderCode: '#FD-4821',
  customerName: 'Bilal Siddiqui',
  deliveryAddress: 'House 42-B, Street 7, Gulgasht Colony, Multan',
  totalPkr: 1075,
  payment: { method: 'JazzCash Mobile Account', status: 'Paid & Verified' },
  statusStep: 2,
  otp: '4829',
};

const normalizeOrder = (raw) => {
  if (!raw) return null;
  return {
    orderCode: raw.order_code || raw.orderCode,
    customerName: raw.customer_name || raw.customerName || 'Customer',
    deliveryAddress: raw.delivery_address || raw.deliveryAddress,
    totalPkr: Number(raw.total_pkr ?? raw.totalPkr ?? 0),
    payment: raw.payment || FALLBACK_ORDER.payment,
    statusStep: Number(raw.status_step ?? raw.statusStep ?? 2),
    otp: String(raw.otp || '4829'),
  };
};

export default function RiderDashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [isOnline, setIsOnline] = useState(true);
  const [pouchChecked, setPouchChecked] = useState(true);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [activeOrder, setActiveOrder] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('fd_active_order') || 'null');
    return normalizeOrder(saved) || FALLBACK_ORDER;
  });

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      try {
        const res = await api.get('/orders');
        if (!isMounted || !Array.isArray(res.data) || res.data.length === 0) return;

        // Pick latest undelivered order, or fallback to the most recent order
        const pendingOrder = res.data.find((o) => Number(o.status_step) < 3) || res.data[0];
        const normalized = normalizeOrder(pendingOrder);
        if (normalized) {
          setActiveOrder(normalized);
          localStorage.setItem('fd_active_order', JSON.stringify(normalized));
        }
      } catch (err) {
        console.error('Failed to fetch orders for rider:', err.message);
      }
    };

    loadOrders();

    const handleNewOrder = (newRow) => {
      const normalized = normalizeOrder(newRow);
      if (normalized) {
        setActiveOrder(normalized);
        setOtpInput('');
        setOtpError('');
        localStorage.setItem('fd_active_order', JSON.stringify(normalized));
      }
    };

    const handleStepUpdated = (updatedRow) => {
      const normalized = normalizeOrder(updatedRow);
      if (!normalized) return;
      setActiveOrder((prev) =>
        prev.orderCode === normalized.orderCode ? normalized : prev
      );
    };

    socket.on('new_order_placed', handleNewOrder);
    socket.on('order_step_updated', handleStepUpdated);

    return () => {
      isMounted = false;
      socket.off('new_order_placed', handleNewOrder);
      socket.off('order_step_updated', handleStepUpdated);
    };
  }, []);

  const handleCompleteDelivery = async (e) => {
    e.preventDefault();
    if (otpInput.trim() !== String(activeOrder.otp).trim()) {
      setOtpError('Invalid OTP! Ask customer for the 4-digit doorstep OTP shown on their tracking screen.');
      return;
    }

    setOtpError('');
    setVerifying(true);

    try {
      const res = await api.patch(
        `/orders/${encodeURIComponent(activeOrder.orderCode)}/step`,
        { statusStep: 3 }
      );
      const updated = normalizeOrder(res.data) || { ...activeOrder, statusStep: 3 };
      setActiveOrder(updated);
      localStorage.setItem('fd_active_order', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to update delivery status in Supabase:', err.message);
      const fallbackUpdated = { ...activeOrder, statusStep: 3 };
      setActiveOrder(fallbackUpdated);
      localStorage.setItem('fd_active_order', JSON.stringify(fallbackUpdated));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* Top Rider Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C2410C] text-white flex items-center justify-center">
              <Bike className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900">
                {currentUser?.fullName || 'Tariq Mehmood'}
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> 4.9
                </span>
                <span>• Bike {currentUser?.riderDetails?.bikePlate || 'MNT-4821'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsOnline(!isOnline)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                isOnline
                  ? 'bg-emerald-100 text-[#065F46]'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              {isOnline ? '● Online Duty' : '○ Offline'}
            </button>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="p-2 rounded-xl border border-slate-200 text-slate-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-5">
        {/* Cold-Chain Thermal Pouch Check */}
        <div className="bg-[#065F46] text-white rounded-3xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ThermometerSnowflake className="w-8 h-8 text-emerald-300" />
            <div>
              <div className="text-xs font-bold uppercase text-emerald-200">
                Cold-Chain Telemetry
              </div>
              <div className="text-lg font-extrabold">Thermal Pouch: 6.0°C Optimal</div>
            </div>
          </div>
          <button
            onClick={() => setPouchChecked(!pouchChecked)}
            className="px-3.5 py-2 rounded-xl bg-white/15 text-xs font-bold cursor-pointer"
          >
            {pouchChecked ? '✓ Calibrated' : 'Verify Seal'}
          </button>
        </div>

        {/* Active Dash Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase px-3 py-1 rounded-full bg-orange-100 text-[#C2410C]">
              Active Dash • {activeOrder.orderCode}
            </span>
            <span className="text-xs font-bold text-[#065F46]">Earnings: PKR 140</span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Navigation className="w-4 h-4 text-[#065F46]" />
              <span>Pickup: Multan Express Hub (Bosan Rd)</span>
            </div>
            <div className="text-xs text-slate-600 pl-6">
              <strong>Drop-off:</strong> {activeOrder.customerName} — {activeOrder.deliveryAddress}
            </div>
          </div>

          {/* Payment Collection Status */}
          <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#065F46]">
              {activeOrder.payment?.methodId === 'cod' ? (
                <Banknote className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>{activeOrder.payment?.method}</span>
            </div>
            <span className="font-extrabold text-slate-900">
              {activeOrder.payment?.methodId === 'cod'
                ? `Collect Cash: PKR ${activeOrder.totalPkr}`
                : `Pre-Paid (PKR ${activeOrder.totalPkr})`}
            </span>
          </div>

          {/* Doorstep OTP Verification */}
          {activeOrder.statusStep === 3 ? (
            <div className="p-4 rounded-2xl bg-emerald-100 text-[#065F46] text-center space-y-1">
              <CheckCircle2 className="w-7 h-7 mx-auto" />
              <div className="text-sm font-extrabold">Order Delivered &amp; Verified!</div>
              <p className="text-xs">PKR 140 added to your Dash Rider wallet.</p>
            </div>
          ) : (
            <form onSubmit={handleCompleteDelivery} className="space-y-3 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Enter Customer 4-Digit Doorstep OTP
              </label>
              {otpError && <p className="text-xs text-red-600 font-semibold">{otpError}</p>}
              <div className="flex gap-2.5">
                <input
                  type="text"
                  maxLength={4}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter OTP"
                  className="w-36 px-4 py-2.5 text-center tracking-widest font-extrabold text-sm rounded-xl border border-slate-300 focus:outline-none focus:border-[#065F46]"
                />
                <button
                  type="submit"
                  disabled={verifying}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#065F46] hover:bg-[#047857] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {verifying ? 'Verifying OTP...' : 'Verify OTP & Complete Drop'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}