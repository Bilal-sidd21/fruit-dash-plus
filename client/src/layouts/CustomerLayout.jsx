// client/src/layouts/CustomerLayout.jsx
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Home, Sparkles, ShoppingBag, PackageCheck, MapPin, LogOut, Leaf } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function CustomerLayout() {
  const { currentUser, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const totalItems = cartItems.length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#065F46] flex items-center justify-center text-white">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base text-[#065F46] tracking-tight">
                  Fruit Dash<span className="text-[#C2410C]">+</span>
                </span>
                <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-[#C2410C] text-white">
                  LIVE
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <MapPin className="w-3 h-3 text-[#065F46]" />
                <span>{currentUser?.city || 'Multan, PK'} • Express 12-35m</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs font-semibold text-slate-700">
              {currentUser?.fullName}
            </span>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Switch Role / Logout"
              className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="max-w-5xl mx-auto px-4 pt-5">
        <Outlet />
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200/90 px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-around">
          <NavLink
            to="/customer/home"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#065F46]' : 'text-slate-400'
              }`
            }
          >
            <Home className="w-5 h-5" />
            <span>Harvest</span>
          </NavLink>

          <NavLink
            to="/customer/ai-diet"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#065F46]' : 'text-slate-400'
              }`
            }
          >
            <Sparkles className="w-5 h-5" />
            <span>AI Diet</span>
          </NavLink>

          <NavLink
            to="/customer/checkout"
            className={({ isActive }) =>
              `relative flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#065F46]' : 'text-slate-400'
              }`
            }
          >
            <ShoppingBag className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-2 w-4 h-4 rounded-full bg-[#C2410C] text-white text-[10px] font-bold flex items-center justify-center">
                {totalItems}
              </span>
            )}
            <span>Basket</span>
          </NavLink>

          <NavLink
            to="/customer/tracking"
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
                isActive ? 'text-[#065F46]' : 'text-slate-400'
              }`
            }
          >
            <PackageCheck className="w-5 h-5" />
            <span>Track</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}