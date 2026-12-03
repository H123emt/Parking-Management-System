import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Car, MapPin, Search } from "lucide-react";
import { browseSlots, fetchCities } from "../redux/parkingSpaceSlice";
import { createBooking } from "../redux/bookingSlice";
import { fetchVehicles } from "../redux/vehicleSlice";
import { showToast } from "../redux/toastSlice";
import { isRegularUser } from "../auth/authHelper";
import Spinner from "../component/Spinner";
import Pagination from "../component/Pagination";
import Modal from "../component/Modal";

const getDefaultStartTime = () =>
  new Date(Date.now() + 15 * 60000).toISOString().slice(0, 16);

export default function BrowseSpaces() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { cities, browseList, browseMeta, loading } = useSelector(
    (state) => state.parkingSpace
  );
  const { list: vehicles } = useSelector((state) => state.vehicle);
  const { actionLoading, fieldErrors } = useSelector((state) => state.booking);

  const [filters, setFilters] = useState({
    search: "",
    city: "",
    vehicle_type: "",
    page: 1,
  });

  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    booking_type: "hourly",
    start_time: "",
    duration: "1",
    vehicle_id: "",
    vehicle_number: "",
    vehicle_type: "car",
    model: "",
    is_ev: false,
    save_vehicle: false,
    notes: "",
    payment_mode: "bypass",
  });
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    document.title = "Browse Parking Spaces | ParkEase";
    dispatch(fetchCities());
    if (isAuthenticated && isRegularUser(user)) {
      dispatch(fetchVehicles());
    }
  }, [dispatch, isAuthenticated, user]);

  useEffect(() => {
    const params = {
      page: filters.page,
      ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
      ...(filters.city ? { city: filters.city } : {}),
      ...(filters.vehicle_type ? { vehicle_type: filters.vehicle_type } : {}),
    };
    dispatch(browseSlots(params));
  }, [dispatch, filters]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setFilters((prev) => ({ ...prev, page: 1 }));
  };

  const openBookingModal = (slot) => {
    if (!isAuthenticated) {
      dispatch(
        showToast({ type: "info", message: "Please sign in to book a parking space." })
      );
      navigate("/login");
      return;
    }
    if (user?.role === "society") {
      dispatch(
        showToast({
          type: "warning",
          message: "Society accounts cannot book parking spaces.",
        })
      );
      return;
    }
    const nowLocal = getDefaultStartTime();
    setBookingForm((prev) => ({
      ...prev,
      start_time: nowLocal,
      duration: "1",
      vehicle_id: vehicles[0]?.id ? String(vehicles[0].id) : "",
    }));
    setLocalErrors({});
    setSelectedSlot(slot);
  };

  const validateBooking = () => {
    const errors = {};
    if (!bookingForm.start_time) errors.start_time = "Start time is required.";
    if (!bookingForm.duration || Number(bookingForm.duration) < 1) {
      errors.duration = "Duration must be at least 1.";
    }
    if (!bookingForm.vehicle_id && !bookingForm.vehicle_number.trim()) {
      errors.vehicle_number =
        "Select a saved vehicle or enter a vehicle license plate number.";
    }
    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (actionLoading || !validateBooking()) return;

    const payload = {
      parking_slot_id: selectedSlot.id,
      booking_type: bookingForm.booking_type,
      start_time: bookingForm.start_time,
      duration: Number(bookingForm.duration),
      payment_mode: bookingForm.payment_mode,
      notes: bookingForm.notes.trim() || null,
    };

    if (bookingForm.vehicle_id) {
      payload.vehicle_id = Number(bookingForm.vehicle_id);
    } else {
      payload.vehicle_number = bookingForm.vehicle_number.trim().toUpperCase();
      payload.vehicle_type = bookingForm.vehicle_type;
      payload.model = bookingForm.model.trim() || null;
      payload.is_ev = bookingForm.is_ev;
      payload.save_vehicle = bookingForm.save_vehicle;
    }

    const result = await dispatch(createBooking(payload));
    if (createBooking.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Booking created successfully!",
        })
      );
      setSelectedSlot(null);
      navigate("/bookings");
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const getFieldErr = (field) =>
    localErrors[field] || fieldErrors?.[field]?.[0] || "";

  return (
    <div className="min-h-screen bg-orange-50/30">
      {/* Public Top Nav when not inside Dashboard Layout */}
      {!isAuthenticated && (
        <header className="border-b border-orange-100 bg-white">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
            <Link to="/browse" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600 text-white">
                <Car className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold text-slate-900">ParkEase</span>
            </Link>
            <nav className="flex items-center gap-3">
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
              >
                Register
              </Link>
            </nav>
          </div>
        </header>
      )}

      <div className={isAuthenticated ? "space-y-6" : "mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6"}>
        <header>
          <h1 className="text-2xl font-bold text-slate-900">Browse Parking Spaces</h1>
          <p className="text-sm text-slate-500">
            Search available parking spots by city, address, or vehicle type.
          </p>
        </header>

        {/* Search & Filter Bar */}
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs sm:grid-cols-4"
        >
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
              }
              placeholder="Search by space name or address..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          <select
            value={filters.city}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, city: e.target.value, page: 1 }))
            }
            aria-label="Filter by city"
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          >
            <option value="">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filters.vehicle_type}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, vehicle_type: e.target.value, page: 1 }))
            }
            aria-label="Filter by vehicle type"
            className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          >
            <option value="">All Vehicles</option>
            <option value="car">Car</option>
            <option value="bike">Bike</option>
            <option value="bus">Bus</option>
            <option value="truck">Truck</option>
          </select>
        </form>

        {/* Results */}
        {loading ? (
          <Spinner label="Searching parking spaces..." />
        ) : browseList.length === 0 ? (
          <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">
              No available parking spaces matched your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {browseList.map((slot) => (
                <article
                  key={slot.id}
                  className="flex flex-col justify-between rounded-2xl border border-orange-100 bg-white p-5 shadow-xs transition hover:border-orange-300"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-lg font-bold text-slate-900">{slot.name}</h2>
                      <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                        {slot.available_spots} open
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-orange-500" />
                      {slot.address}, {slot.city}
                    </p>
                    {slot.description && (
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                        {slot.description}
                      </p>
                    )}

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-orange-50/70 p-3 text-center text-xs">
                      <div>
                        <span className="block text-slate-500">Hourly</span>
                        <strong className="text-slate-900">₹{slot.hourly_rate}</strong>
                      </div>
                      <div>
                        <span className="block text-slate-500">Daily</span>
                        <strong className="text-slate-900">₹{slot.daily_rate}</strong>
                      </div>
                      <div>
                        <span className="block text-slate-500">Monthly</span>
                        <strong className="text-slate-900">₹{slot.monthly_rate}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium uppercase text-slate-500">
                      {slot.vehicle_types}
                    </span>
                    <button
                      type="button"
                      onClick={() => openBookingModal(slot)}
                      className="rounded-lg bg-orange-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-orange-700"
                    >
                      Book Space
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <Pagination
              meta={browseMeta}
              onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
            />
          </>
        )}
      </div>

      {/* Booking Modal */}
      <Modal
        isOpen={Boolean(selectedSlot)}
        onClose={() => setSelectedSlot(null)}
        title={`Book: ${selectedSlot?.name || ""}`}
      >
        <form onSubmit={handleCreateBooking} noValidate className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Booking Type
              </label>
              <select
                value={bookingForm.booking_type}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, booking_type: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              >
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="yearly">Yearly</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Duration
              </label>
              <input
                type="number"
                min="1"
                value={bookingForm.duration}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, duration: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getFieldErr("duration") && (
                <p className="mt-1 text-xs text-red-600">{getFieldErr("duration")}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Start Date &amp; Time
            </label>
            <input
              type="datetime-local"
              value={bookingForm.start_time}
              onChange={(e) =>
                setBookingForm((p) => ({ ...p, start_time: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
            {getFieldErr("start_time") && (
              <p className="mt-1 text-xs text-red-600">{getFieldErr("start_time")}</p>
            )}
          </div>

          {vehicles.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Select Saved Vehicle (optional)
              </label>
              <select
                value={bookingForm.vehicle_id}
                onChange={(e) =>
                  setBookingForm((p) => ({ ...p, vehicle_id: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              >
                <option value="">-- Enter vehicle manually --</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.vehicle_number} ({v.vehicle_type}) {v.model ? `- ${v.model}` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!bookingForm.vehicle_id && (
            <div className="space-y-3 rounded-xl border border-orange-100 bg-orange-50/40 p-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Vehicle Plate Number *
                  </label>
                  <input
                    type="text"
                    value={bookingForm.vehicle_number}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, vehicle_number: e.target.value }))
                    }
                    placeholder="MH12AB1234"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase outline-none focus:border-orange-500"
                  />
                  {getFieldErr("vehicle_number") && (
                    <p className="mt-1 text-xs text-red-600">
                      {getFieldErr("vehicle_number")}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Vehicle Type *
                  </label>
                  <select
                    value={bookingForm.vehicle_type}
                    onChange={(e) =>
                      setBookingForm((p) => ({ ...p, vehicle_type: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
                  >
                    <option value="car">Car</option>
                    <option value="bike">Bike</option>
                    <option value="bus">Bus</option>
                    <option value="truck">Truck</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={bookingForm.save_vehicle}
                  onChange={(e) =>
                    setBookingForm((p) => ({ ...p, save_vehicle: e.target.checked }))
                  }
                  className="rounded border-slate-300 text-orange-600"
                />
                Save this vehicle to my profile
              </label>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Payment Mode
            </label>
            <select
              value={bookingForm.payment_mode}
              onChange={(e) =>
                setBookingForm((p) => ({ ...p, payment_mode: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="bypass">Instant Confirm (Test / Bypass)</option>
              <option value="gateway">Razorpay Gateway (Pay Later / Verify)</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSelectedSlot(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {actionLoading ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
