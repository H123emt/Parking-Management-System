import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  DollarSign,
  MapPin,
  ParkingSquare,
  Users,
} from "lucide-react";
import { fetchDashboard } from "../redux/dashboardSlice";
import Spinner from "../component/Spinner";
import Badge from "../component/Badge";

function StatCard({ label, value, icon: Icon }) {
  return (
    <article className="rounded-xl border border-orange-100 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-900">{value}</p>
    </article>
  );
}

export default function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const {
    role,
    stats,
    recentBookings,
    recentSlots,
    mySlots,
    myBookings,
    availableSlots,
    societyBlocked,
    loading,
    error,
  } = useSelector((state) => state.dashboard);

  useEffect(() => {
    document.title = "Dashboard | ParkEase";
    dispatch(fetchDashboard());
  }, [dispatch]);

  if (loading) {
    return <Spinner fullPage label="Loading dashboard..." />;
  }

  if (societyBlocked) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-orange-200 bg-white p-8 shadow-xs">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                Society Approval Required
              </h1>
              <Badge status={societyBlocked.society_status} />
            </div>
            <p className="mt-2 text-sm text-slate-600">{societyBlocked.message}</p>
            {societyBlocked.admin_note && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <strong>Admin Note:</strong> {societyBlocked.admin_note}
              </div>
            )}
            <div className="mt-6">
              <Link
                to="/society/profile"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
              >
                <Building2 className="h-4 w-4" />
                Go to Society Profile &amp; Documents
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {error}
      </div>
    );
  }

  const activeRole = role || user?.role;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Welcome back, {user?.name}. Here is your latest overview.
          </p>
        </div>
        {activeRole === "user" && (
          <Link
            to="/browse"
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
          >
            <MapPin className="h-4 w-4" />
            Find Parking
          </Link>
        )}
      </header>

      {/* Admin Stats */}
      {activeRole === "admin" && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Total Users" value={stats.total_users ?? 0} icon={Users} />
          <StatCard
            label="Total Societies"
            value={stats.total_societies ?? 0}
            icon={Building2}
          />
          <StatCard
            label="Parking Spaces"
            value={stats.total_slots ?? 0}
            icon={ParkingSquare}
          />
          <StatCard
            label="Total Bookings"
            value={stats.total_bookings ?? 0}
            icon={CalendarCheck}
          />
          <StatCard
            label="Total Revenue"
            value={`₹${Number(stats.total_revenue ?? 0).toFixed(2)}`}
            icon={DollarSign}
          />
        </section>
      )}

      {/* Society Stats */}
      {activeRole === "society" && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="My Spaces"
            value={stats.my_slots_count ?? 0}
            icon={ParkingSquare}
          />
          <StatCard label="Total Spots" value={stats.total_spots ?? 0} icon={MapPin} />
          <StatCard
            label="Available Spots"
            value={stats.available_spots ?? 0}
            icon={MapPin}
          />
          <StatCard
            label="Total Bookings"
            value={stats.total_bookings ?? 0}
            icon={CalendarCheck}
          />
          <StatCard
            label="Total Earnings"
            value={`₹${Number(stats.total_earnings ?? 0).toFixed(2)}`}
            icon={DollarSign}
          />
        </section>
      )}

      {/* User Stats */}
      {activeRole === "user" && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active Bookings"
            value={stats.active_bookings ?? 0}
            icon={CalendarCheck}
          />
          <StatCard
            label="Total Bookings"
            value={stats.total_bookings ?? 0}
            icon={CalendarCheck}
          />
          <StatCard
            label="Total Spent"
            value={`₹${Number(stats.total_spent ?? 0).toFixed(2)}`}
            icon={DollarSign}
          />
          <StatCard
            label="Available Spaces"
            value={stats.available_slots_count ?? 0}
            icon={ParkingSquare}
          />
        </section>
      )}

      {/* Recent Bookings Table (Admin, Society, User) */}
      <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            {activeRole === "user" ? "My Recent Bookings" : "Recent Bookings"}
          </h2>
          <Link
            to="/bookings"
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View all
          </Link>
        </div>

        {(activeRole === "user" ? myBookings : recentBookings).length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No bookings yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Booking #</th>
                  <th className="py-3 pr-4">Parking Space</th>
                  <th className="py-3 pr-4">Vehicle</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(activeRole === "user" ? myBookings : recentBookings).map((b) => (
                  <tr key={b.id} className="hover:bg-orange-50/30">
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {b.booking_number}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {b.parking_slot?.name || "—"}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {b.vehicle_number} ({b.vehicle_type})
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-900">
                      ₹{Number(b.total_price ?? 0).toFixed(2)}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge status={b.payment_status} />
                    </td>
                    <td className="py-3">
                      <Badge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Secondary Section: Slots */}
      {(activeRole === "admin" || activeRole === "society") && (
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {activeRole === "society" ? "My Parking Spaces" : "Recent Parking Spaces"}
            </h2>
            <Link
              to="/parking-spaces"
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              Manage spaces
            </Link>
          </div>
          {(activeRole === "society" ? mySlots : recentSlots).length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No parking spaces created yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(activeRole === "society" ? mySlots : recentSlots).map((slot) => (
                <article
                  key={slot.id}
                  className="rounded-xl border border-orange-100 bg-orange-50/20 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{slot.name}</h3>
                    <Badge status={slot.is_active ? "active" : "inactive"} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {slot.address}, {slot.city}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs font-medium text-slate-700">
                    <span>
                      Spots: {slot.available_spots}/{slot.total_spots}
                    </span>
                    <span className="text-orange-700">₹{slot.hourly_rate}/hr</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeRole === "user" && availableSlots.length > 0 && (
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Recommended Parking Spaces
            </h2>
            <Link
              to="/browse"
              className="text-sm font-semibold text-orange-600 hover:text-orange-700"
            >
              Browse all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {availableSlots.map((slot) => (
              <article
                key={slot.id}
                className="flex items-center justify-between rounded-xl border border-orange-100 p-4"
              >
                <div>
                  <h3 className="font-semibold text-slate-900">{slot.name}</h3>
                  <p className="text-xs text-slate-500">
                    {slot.address}, {slot.city}
                  </p>
                  <p className="mt-1 text-xs font-medium text-orange-600">
                    {slot.available_spots} spots available · ₹{slot.hourly_rate}/hr
                  </p>
                </div>
                <Link
                  to="/browse"
                  className="rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                >
                  Book
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
