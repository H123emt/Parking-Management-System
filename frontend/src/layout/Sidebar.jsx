import { NavLink } from "react-router-dom";
import {
  Building2,
  CalendarCheck,
  Car,
  LayoutDashboard,
  MapPin,
  ParkingSquare,
  Settings,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { ROLES, getUserRole } from "../auth/authHelper";

const NAV_BY_ROLE = {
  [ROLES.ADMIN]: [
    { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    { label: "Bookings", to: "/bookings", icon: CalendarCheck },
    { label: "Parking Spaces", to: "/parking-spaces", icon: ParkingSquare },
    { label: "Users", to: "/admin/users", icon: Users },
    { label: "Societies", to: "/admin/societies", icon: ShieldCheck },
    { label: "Settings", to: "/settings", icon: Settings },
  ],
  [ROLES.SOCIETY]: [
    { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    { label: "Parking Spaces", to: "/parking-spaces", icon: ParkingSquare },
    { label: "Bookings", to: "/bookings", icon: CalendarCheck },
    { label: "Society Profile", to: "/society/profile", icon: Building2 },
    { label: "Settings", to: "/settings", icon: Settings },
  ],
  [ROLES.USER]: [
    { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
    { label: "Browse Parking", to: "/browse", icon: MapPin },
    { label: "My Bookings", to: "/bookings", icon: CalendarCheck },
    { label: "My Vehicles", to: "/vehicles", icon: Car },
    { label: "Settings", to: "/settings", icon: Settings },
  ],
};

export default function Sidebar({ user, isOpen, onClose }) {
  const role = getUserRole(user);
  const links = NAV_BY_ROLE[role] || [];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Sidebar Navigation"
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col border-r border-orange-100 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-orange-100 px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600 text-white">
              <Car className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              ParkEase
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-orange-50 hover:text-orange-600 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-orange-600 text-white shadow-sm"
                      : "text-slate-700 hover:bg-orange-50 hover:text-orange-700"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-orange-100 p-4">
          <div className="rounded-xl bg-orange-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-orange-700">
              Signed in as
            </p>
            <p className="mt-0.5 truncate text-sm font-medium text-slate-900">
              {user?.name}
            </p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>
      </aside>
    </>
  );
}
