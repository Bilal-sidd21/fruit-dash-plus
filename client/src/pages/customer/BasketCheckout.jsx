// client/src/pages/customer/BasketCheckout.jsx
import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  Minus,
  Plus,
  Trash2,
  Sparkles,
  Wallet,
  CreditCard,
  Banknote,
  Smartphone,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

const PAYMENT_METHODS = [
  { id: 'jazzcash', label: 'JazzCash Mobile Account', prefix: 'JC', icon: Smartphone },
  { id: 'easypaisa', label: 'EasyPaisa Wallet', prefix: 'EP', icon: Wallet },
  { id: 'card', label: 'Debit / Credit Card', prefix: 'CD', icon: CreditCard },
  { id: 'cod', label: 'Cash on Delivery (COD)', prefix: 'COD', icon: Banknote },
];

const getVendorKey = (fruit) =>
  String(fruit.vendorShopId || fruit.vendorName || fruit.farmOrigin || 'default-vendor');

export default function BasketCheckout() {
  const { cartItems, updateWeight, removeFromCart, clearCart, selectedVendors } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [deliverySlot, setDeliverySlot] = useState('35M FLASH');
  const [address, setAddress] = useState(
    currentUser?.address || 'House 42-B, Street 7, Gulgasht Colony, Multan'
  );
  const [paymentMethod, setPaymentMethod] = useState('jazzcash');
  const [walletAccount, setWalletAccount] = useState(currentUser?.phone || '0301-2470475');
  const [placingOrder, setPlacingOrder] = useState(false);

  const checkoutItems = useMemo(() => {
    if (selectedVendors.length === 0) return cartItems;
    return cartItems.filter(({ fruit }) => selectedVendors.includes(getVendorKey(fruit)));
  }, [cartItems, selectedVendors]);

  const activeMatrix = useMemo(() => {
    const base = checkoutItems.reduce(
      (acc, { fruit, weightKg }) => {
        const factor = weightKg * 10;
        acc.totalPkr += Math.round(fruit.pricePerKg * weightKg);
        acc.totalKcal += Math.round(fruit.energyKcal * factor);
        acc.totalSugarsG += Number((fruit.naturalFructoseG * factor).toFixed(1));
        acc.vitCQuotaPercent += Math.round(fruit.vitaminCDvPercent * (weightKg * 0.8));
        acc.hydrationMl += Math.round((fruit.hydrationMlPerKg || 800) * weightKg * 0.18);
        return acc;
      },
      { totalPkr: 0, totalKcal: 0, totalSugarsG: 0, vitCQuotaPercent: 0, hydrationMl: 0 }
    );
    const liveScore =
      checkoutItems.length === 0
        ? 0
        : Math.min(99, Math.max(78, Math.round(90 + checkoutItems.length * 1.5)));
    return {
      ...base,
      totalSugarsG: Math.round(base.totalSugarsG),
      liveScore,
    };
  }, [checkoutItems]);

  const deliveryFee = checkoutItems.length > 0 ? 80 : 0;
  const grandTotal = activeMatrix.totalPkr + deliveryFee;

  const handlePlaceOrder = async () => {
    if (checkoutItems.length === 0 || placingOrder) return;
    setPlacingOrder(true);

    const methodObj = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    const txRef = `#${methodObj.prefix}-${Math.floor(10000 + Math.random() * 89999)}`;
    const orderCode = `#FD-${Math.floor(4000 + Math.random() * 5999)}`;
    const generatedOtp = String(Math.floor(1000 + Math.random() * 9000));

    const newOrder = {
      orderCode,
      customerName: currentUser?.fullName || 'Bilal Siddiqui',
      deliveryAddress: address,
      deliverySlot,
      items: checkoutItems,
      totalPkr: grandTotal,
      matrix: activeMatrix,
      payment: {
        method: methodObj.label,
        methodId: paymentMethod,
        transactionRef: txRef,
        status: paymentMethod === 'cod' ? 'Pay on Arrival' : 'Paid & Verified',
      },
      statusStep: 2,
      otp: generatedOtp,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    let savedOrder = newOrder;
    try {
      const res = await api.post('/orders', newOrder);
      if (res.data) {
        savedOrder = {
          ...newOrder,
          otp: String(res.data.otp || newOrder.otp),
          orderCode: res.data.order_code || newOrder.orderCode,
        };
      }
    } catch (err) {
      console.error('Failed to save order to Supabase:', err.message);
    }

    localStorage.setItem('fd_active_order', JSON.stringify(savedOrder));
    const existingOrders = JSON.parse(localStorage.getItem('fd_all_orders') || '[]');
    localStorage.setItem('fd_all_orders', JSON.stringify([savedOrder, ...existingOrders]));

    setPlacingOrder(false);
    clearCart();
    navigate('/customer/tracking');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header & Express Delivery Slot */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Your Harvest Basket</h1>
            <p className="text-xs text-slate-500">Cold-chain insulated dispatch from Multan Hub</p>
          </div>
          <button
            type="button"
            onClick={() =>
              setDeliverySlot((s) => (s === '35M FLASH' ? '60M STANDARD' : '35M FLASH'))
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-[#C2410C] text-xs font-extrabold cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            {deliverySlot}
          </button>
        </div>

        {/* Delivery Address */}
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-[#065F46] shrink-0 mt-1" />
          <div className="flex-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase">Delivery Address</div>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full text-xs font-semibold text-slate-800 bg-transparent focus:outline-none mt-0.5"
            />
          </div>
        </div>

        {/* Cart Items List */}
        {checkoutItems.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-500">
              {cartItems.length > 0
                ? 'No basket items match your currently selected vendors.'
                : 'Your harvest basket is empty.'}
            </p>
            <button
              onClick={() => navigate('/customer/home')}
              className="px-4 py-2 rounded-xl bg-[#065F46] text-white text-xs font-bold cursor-pointer"
            >
              Browse Today&apos;s Harvest
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {checkoutItems.map(({ fruit, weightKg }) => (
              <div key={fruit.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={fruit.image}
                    alt={fruit.name}
                    className="w-14 h-14 rounded-2xl object-cover bg-slate-100"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">{fruit.name}</div>
                    <div className="text-[11px] text-slate-500">
                      PKR {fruit.pricePerKg}/kg • {fruit.brixSweetness} • GI {fruit.glycemicIndex}
                    </div>
                    <div className="text-xs font-bold text-[#065F46] mt-0.5">
                      PKR {Math.round(fruit.pricePerKg * weightKg)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 bg-slate-100 px-2.5 py-1.5 rounded-xl">
                    <button
                      type="button"
                      onClick={() => updateWeight(fruit.id, -0.5)}
                      className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-extrabold text-slate-900 w-10 text-center">
                      {weightKg}kg
                    </span>
                    <button
                      type="button"
                      onClick={() => updateWeight(fruit.id, 0.5)}
                      className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(fruit.id)}
                    className="p-2 text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dark-Green AI Nutrition Basket Matrix */}
      {checkoutItems.length > 0 && (
        <div className="rounded-3xl bg-[#065F46] text-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-100">
                AI Nutrition Basket Matrix
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-extrabold text-emerald-200">
              Live Score: {activeMatrix.liveScore}/100
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-2xl bg-white/10">
              <div className="text-[11px] text-emerald-200">Total Energy</div>
              <div className="text-lg font-extrabold mt-0.5">{activeMatrix.totalKcal} kcal</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10">
              <div className="text-[11px] text-emerald-200">Natural Sugars</div>
              <div className="text-lg font-extrabold mt-0.5">{activeMatrix.totalSugarsG} g</div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10">
              <div className="text-[11px] text-emerald-200">Vit-C Quota</div>
              <div className="text-lg font-extrabold text-amber-300 mt-0.5">
                {activeMatrix.vitCQuotaPercent}% DV
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-white/10">
              <div className="text-[11px] text-emerald-200">Hydration Index</div>
              <div className="text-lg font-extrabold mt-0.5">{activeMatrix.hydrationMl} ml</div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Method Selector & Final Checkout */}
      {checkoutItems.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900">Select Payment Method</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PAYMENT_METHODS.map((method) => {
              const Icon = method.icon;
              const active = paymentMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={`p-3 rounded-2xl border flex items-center gap-3 text-left transition cursor-pointer ${
                    active
                      ? 'border-[#065F46] bg-emerald-50/70 ring-1 ring-[#065F46]'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${active ? 'text-[#065F46]' : 'text-slate-400'}`}
                  />
                  <span className="text-xs font-bold text-slate-800">{method.label}</span>
                </button>
              );
            })}
          </div>

          {(paymentMethod === 'jazzcash' || paymentMethod === 'easypaisa') && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {paymentMethod === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'} Mobile Number
              </label>
              <input
                type="text"
                value={walletAccount}
                onChange={(e) => setWalletAccount(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-[#065F46]"
              />
            </div>
          )}

          {/* Bill Breakdown */}
          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Harvest Subtotal</span>
              <span className="font-semibold text-slate-800">PKR {activeMatrix.totalPkr}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>6°C Cold-Chain Express Delivery</span>
              <span className="font-semibold text-slate-800">PKR {deliveryFee}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2">
              <span>Total Payable</span>
              <span className="text-[#065F46]">PKR {grandTotal}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={placingOrder}
            onClick={handlePlaceOrder}
            className="w-full py-3.5 rounded-2xl bg-[#065F46] hover:bg-[#047857] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {placingOrder ? 'Dispatching Order...' : `Confirm & Pay PKR ${grandTotal}`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}