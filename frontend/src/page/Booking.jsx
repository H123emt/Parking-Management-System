import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CheckCircle,
  Clock,
  CreditCard,
  Eye,
  FileText,
  LogIn,
  LogOut,
  Search,
  XCircle,
} from "lucide-react";
import {
  cancelBooking,
  checkInBooking,
  checkOutBooking,
  clearBookingInvoice,
  expireBooking,
  fetchBookingById,
  fetchBookingInvoice,
  fetchBookings,
  initiateBookingPayment,
  verifyBookingPayment,
} from "../redux/bookingSlice";
import { showToast } from "../redux/toastSlice";
import { isAdmin, isSociety } from "../auth/authHelper";
import Spinner from "../component/Spinner";
import Badge from "../component/Badge";
import Modal from "../component/Modal";
import ConfirmDialog from "../component/ConfirmDialog";
import Pagination from "../component/Pagination";

export default function Booking() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { list, meta, selectedBooking, invoice, loading, actionLoading, error } =
    useSelector((state) => state.booking);

  const [filters, setFilters] = useState({ status: "", search: "", page: 1 });
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);

  const canManageGate = isAdmin(user) || isSociety(user);

  useEffect(() => {
    document.title = "Bookings | ParkEase";
  }, []);

  useEffect(() => {
    const params = {
      page: filters.page,
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
    };
    dispatch(fetchBookings(params));
  }, [dispatch, filters]);

  const handleAction = async (thunkAction, arg, fallbackSuccess) => {
    const result = await dispatch(thunkAction(arg));
    if (result.meta.requestStatus === "fulfilled") {
      dispatch(
        showToast({
          type: "success",
          message: result.payload?.message || fallbackSuccess,
        })
      );
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleViewDetails = async (booking) => {
    await dispatch(fetchBookingById(booking.id));
    setDetailModalOpen(true);
  };

  const handleViewInvoice = async (booking) => {
    dispatch(clearBookingInvoice());
    const result = await dispatch(fetchBookingInvoice(booking.id));
    if (fetchBookingInvoice.fulfilled.match(result)) {
      setInvoiceModalOpen(true);
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handlePayAndVerify = async (booking) => {
    const payRes = await dispatch(initiateBookingPayment(booking.id));
    if (initiateBookingPayment.fulfilled.match(payRes)) {
      const orderData = payRes.payload?.data || {};
      const verifyRes = await dispatch(
        verifyBookingPayment({
          id: booking.id,
          payload: {
            razorpay_order_id: orderData.order_id || `order_${booking.id}`,
            razorpay_payment_id: `pay_web_${Date.now()}`,
            transaction_id: `txn_${Date.now()}`,
          },
        })
      );
      if (verifyBookingPayment.fulfilled.match(verifyRes)) {
        dispatch(
          showToast({
            type: "success",
            message: verifyRes.payload?.message || "Payment verified!",
          })
        );
      } else if (verifyRes.payload?.message) {
        dispatch(showToast({ type: "error", message: verifyRes.payload.message }));
      }
    } else if (payRes.payload?.message) {
      dispatch(showToast({ type: "error", message: payRes.payload.message }));
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    await handleAction(cancelBooking, cancelTarget.id, "Booking cancelled.");
    setCancelTarget(null);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
        <p className="text-sm text-slate-500">
          Track reservations, gate check-ins/check-outs, payments, and invoices.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              setFilters((p) => ({ ...p, search: e.target.value, page: 1 }))
            }
            placeholder="Search by booking number or vehicle plate..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
          }
          aria-label="Filter by booking status"
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading bookings..." />
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
          No bookings found.
        </div>
      ) : (
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Booking #</th>
                  <th className="py-3 pr-4">Space</th>
                  <th className="py-3 pr-4">Vehicle</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((b) => (
                  <tr key={b.id} className="hover:bg-orange-50/30">
                    <td className="py-3 pr-4 font-semibold text-slate-900">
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
                    <td className="py-3 pr-4">
                      <Badge status={b.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(b)}
                          title="View details"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {b.payment_status === "paid" && (
                          <button
                            type="button"
                            onClick={() => handleViewInvoice(b)}
                            title="View invoice"
                            className="rounded-lg border border-orange-200 p-1.5 text-orange-600 hover:bg-orange-50"
                          >
                            <FileText className="h-4 w-4" />
                          </button>
                        )}

                        {b.payment_status === "pending" && b.status !== "cancelled" && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handlePayAndVerify(b)}
                            title="Pay & Confirm"
                            className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            Pay
                          </button>
                        )}

                        {canManageGate && b.status === "confirmed" && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() =>
                              handleAction(checkInBooking, b.id, "Vehicle checked in.")
                            }
                            title="Gate Check-In"
                            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-orange-700"
                          >
                            <LogIn className="h-3.5 w-3.5" />
                            Check-In
                          </button>
                        )}

                        {canManageGate && b.status === "active" && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() =>
                              handleAction(checkOutBooking, b.id, "Vehicle checked out.")
                            }
                            title="Gate Check-Out"
                            className="inline-flex items-center gap-1 rounded-lg bg-green-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-green-700"
                          >
                            <LogOut className="h-3.5 w-3.5" />
                            Check-Out
                          </button>
                        )}

                        {canManageGate &&
                          ["pending", "confirmed"].includes(b.status) && (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() =>
                                handleAction(expireBooking, b.id, "Marked as expired.")
                              }
                              title="Mark Expired"
                              className="rounded-lg border border-orange-200 p-1.5 text-orange-600 hover:bg-orange-50"
                            >
                              <Clock className="h-4 w-4" />
                            </button>
                          )}

                        {["pending", "confirmed"].includes(b.status) && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => setCancelTarget(b)}
                            title="Cancel Booking"
                            className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            meta={meta}
            onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
          />
        </section>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        title={`Booking ${selectedBooking?.booking_number || ""}`}
      >
        {selectedBooking && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Parking Space</dt>
              <dd className="font-medium text-slate-900">
                {selectedBooking.parking_slot?.name || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status</dt>
              <dd>
                <Badge status={selectedBooking.status} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Vehicle</dt>
              <dd className="font-medium text-slate-900">
                {selectedBooking.vehicle_number} ({selectedBooking.vehicle_type})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Type &amp; Duration</dt>
              <dd className="font-medium capitalize text-slate-900">
                {selectedBooking.booking_type} · {selectedBooking.duration}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total Price</dt>
              <dd className="font-semibold text-orange-700">
                ₹{Number(selectedBooking.total_price ?? 0).toFixed(2)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Overtime Charge</dt>
              <dd className="font-medium text-slate-900">
                ₹{Number(selectedBooking.overtime_charge ?? 0).toFixed(2)}
              </dd>
            </div>
          </dl>
        )}
      </Modal>

      {/* Invoice Modal */}
      <Modal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        title={`Invoice ${invoice?.invoice_number || ""}`}
      >
        {invoice && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-3 text-green-800">
              <span className="flex items-center gap-2 font-semibold">
                <CheckCircle className="h-4 w-4" />
                Payment Status: {invoice.status}
              </span>
              <span className="text-xs">{invoice.transaction_id}</span>
            </div>
            <dl className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <dt className="text-slate-500">Base Amount</dt>
                <dd className="font-medium">₹{invoice.base_amount.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Tax</dt>
                <dd className="font-medium">₹{invoice.tax_amount.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Overtime</dt>
                <dd className="font-medium">₹{invoice.overtime_amount.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <dt>Total Paid</dt>
                <dd className="text-orange-700">₹{invoice.total_amount.toFixed(2)}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Booking"
        message={`Cancel booking ${cancelTarget?.booking_number}?`}
        confirmLabel="Yes, Cancel"
        loading={actionLoading}
      />
    </div>
  );
}
