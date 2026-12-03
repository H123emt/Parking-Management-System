import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LogOut, Menu } from "lucide-react";
import { logoutUser } from "../redux/authSlice";
import { showToast } from "../redux/toastSlice";

const ROLE_LABELS = {
  admin: "Super Admin",
  society: "Society Manager",
  user: "Driver / User",
};

export default function Header({ onOpenSidebar }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(showToast({ type: "success", message: "Logged out successfully." }));
    navigate("/login", { replace: true });
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-orange-100 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-orange-50 hover:text-orange-600 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="hidden text-sm font-medium text-slate-500 sm:inline">
          Parking Management System
        </span>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
          <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-orange-700">
            {ROLE_LABELS[user?.role] || user?.role}
          </span>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
