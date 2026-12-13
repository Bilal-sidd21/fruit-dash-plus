// client/src/pages/auth/PendingApproval.jsx
import { useNavigate } from 'react-router-dom';
import { Clock, ShieldAlert, LogOut, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PendingApproval() {
  const { currentUser, logout, login } = useAuth();
  const navigate = useNavigate();

  const handleTestAsAdmin = () => {
    const res = login('admin@fruitdash.pk', 'Password@123');
    if (res.success) navigate('/admin/vendors');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
          {currentUser?.accountStatus === 'rejected' ? (
            <ShieldAlert className="w-7 h-7 text-red-600" />
          ) : (
            <Clock className="w-7 h-7" />
          )}
        </div>

        <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800">
          Status: {currentUser?.accountStatus || 'PENDING'}
        </span>

        <h1 className="text-xl font-extrabold text-slate-900 mt-3">
          {currentUser?.role === 'vendor'
            ? 'Seller Shop Under Admin Review'
            : 'Rider Application Under Review'}
        </h1>

        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
          Assalam-o-Alaikum <span className="font-semibold text-slate-800">{currentUser?.fullName}</span>! Your{' '}
          {currentUser?.role === 'vendor'
            ? `shop "${currentUser?.shopDetails?.shopName}"`
            : `rider profile (${currentUser?.riderDetails?.bikePlate})`}{' '}
          has been submitted to the Fruit Dash+ Admin Command Center for verification.
        </p>

        <div className="mt-6 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-left text-xs space-y-1">
          <div className="text-slate-500">
            <span className="font-semibold text-slate-700">Role:</span> {currentUser?.role?.toUpperCase()}
          </div>
          <div className="text-slate-500">
            <span className="font-semibold text-slate-700">City Hub:</span> {currentUser?.city}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            onClick={handleTestAsAdmin}
            className="w-full py-2.5 px-4 rounded-xl bg-[#065F46] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#047857] cursor-pointer"
          >
            Login as Admin to Approve This Account <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
}