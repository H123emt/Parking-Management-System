import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Edit2, Plus, Power, Search, Trash2 } from "lucide-react";
import {
  clearSlotErrors,
  createSlot,
  deleteSlot,
  fetchManagedSlots,
  toggleSlotStatus,
  updateSlot,
} from "../redux/parkingSpaceSlice";
import { showToast } from "../redux/toastSlice";
import Spinner from "../component/Spinner";
import Badge from "../component/Badge";
import Modal from "../component/Modal";
import ConfirmDialog from "../component/ConfirmDialog";
import Pagination from "../component/Pagination";

const INITIAL_FORM = {
  name: "",
  description: "",
  address: "",
  city: "",
  location_details: "",
  hourly_rate: "20",
  daily_rate: "150",
  monthly_rate: "2500",
  quarterly_rate: "",
  yearly_rate: "",
  overtime_rate: "30",
  tax_percentage: "18",
  total_spots: "10",
  available_spots: "10",
  vehicle_types: "car,bike",
  is_active: true,
};

export default function ParkingSpace() {
  const dispatch = useDispatch();
  const { managedList, managedMeta, loading, submitting, error, fieldErrors } =
    useSelector((state) => state.parkingSpace);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    document.title = "Parking Spaces | ParkEase";
  }, []);

  useEffect(() => {
    dispatch(fetchManagedSlots({ page, ...(search.trim() ? { search: search.trim() } : {}) }));
  }, [dispatch, page, search]);

  const openCreateModal = () => {
    dispatch(clearSlotErrors());
    setEditingSlot(null);
    setForm(INITIAL_FORM);
    setLocalErrors({});
    setModalOpen(true);
  };

  const openEditModal = (slot) => {
    dispatch(clearSlotErrors());
    setEditingSlot(slot);
    setForm({
      name: slot.name || "",
      description: slot.description || "",
      address: slot.address || "",
      city: slot.city || "",
      location_details: slot.location_details || "",
      hourly_rate: String(slot.hourly_rate ?? 0),
      daily_rate: String(slot.daily_rate ?? 0),
      monthly_rate: String(slot.monthly_rate ?? 0),
      quarterly_rate: slot.quarterly_rate ? String(slot.quarterly_rate) : "",
      yearly_rate: slot.yearly_rate ? String(slot.yearly_rate) : "",
      overtime_rate: slot.overtime_rate ? String(slot.overtime_rate) : "",
      tax_percentage: slot.tax_percentage ? String(slot.tax_percentage) : "",
      total_spots: String(slot.total_spots ?? 1),
      available_spots: String(slot.available_spots ?? 0),
      vehicle_types: slot.vehicle_types || "car,bike",
      is_active: Boolean(slot.is_active),
    });
    setLocalErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = "Space name is required.";
    if (!form.address.trim()) errors.address = "Address is required.";
    if (!form.city.trim()) errors.city = "City is required.";
    if (!form.vehicle_types.trim()) errors.vehicle_types = "Vehicle types are required.";
    if (Number(form.total_spots) < 1) errors.total_spots = "Minimum 1 total spot.";
    if (Number(form.available_spots) < 0) errors.available_spots = "Cannot be negative.";
    if (Number(form.available_spots) > Number(form.total_spots)) {
      errors.available_spots = "Available spots cannot exceed total spots.";
    }
    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      address: form.address.trim(),
      city: form.city.trim(),
      location_details: form.location_details.trim() || null,
      hourly_rate: Number(form.hourly_rate),
      daily_rate: Number(form.daily_rate),
      monthly_rate: Number(form.monthly_rate),
      quarterly_rate: form.quarterly_rate ? Number(form.quarterly_rate) : null,
      yearly_rate: form.yearly_rate ? Number(form.yearly_rate) : null,
      overtime_rate: form.overtime_rate ? Number(form.overtime_rate) : null,
      tax_percentage: form.tax_percentage ? Number(form.tax_percentage) : null,
      total_spots: Number(form.total_spots),
      available_spots: Number(form.available_spots),
      vehicle_types: form.vehicle_types.trim(),
      is_active: form.is_active,
    };

    const action = editingSlot
      ? updateSlot({ id: editingSlot.id, payload })
      : createSlot(payload);
    const result = await dispatch(action);

    if (createSlot.fulfilled.match(result) || updateSlot.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Parking space saved!",
        })
      );
      setModalOpen(false);
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleToggleStatus = async (slot) => {
    const result = await dispatch(toggleSlotStatus(slot.id));
    if (toggleSlotStatus.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Status updated.",
        })
      );
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteSlot(deleteTarget.id));
    if (deleteSlot.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Parking space deleted." }));
      setDeleteTarget(null);
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const getErr = (field) => localErrors[field] || fieldErrors?.[field]?.[0] || "";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Parking Spaces</h1>
          <p className="text-sm text-slate-500">
            Create, edit, and toggle availability of parking spaces.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Add Parking Space
        </button>
      </header>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search parking spaces..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading parking spaces..." />
      ) : managedList.length === 0 ? (
        <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
          No parking spaces found.
        </div>
      ) : (
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">City</th>
                  <th className="py-3 pr-4">Spots</th>
                  <th className="py-3 pr-4">Hourly / Daily</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {managedList.map((slot) => (
                  <tr key={slot.id} className="hover:bg-orange-50/30">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900">{slot.name}</p>
                      <p className="text-xs text-slate-500">{slot.address}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{slot.city}</td>
                    <td className="py-3 pr-4 font-medium text-slate-800">
                      {slot.available_spots} / {slot.total_spots}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      ₹{slot.hourly_rate} / ₹{slot.daily_rate}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge status={slot.is_active ? "active" : "inactive"} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(slot)}
                          title="Toggle active status"
                          className="rounded-lg border border-orange-200 p-1.5 text-orange-600 hover:bg-orange-50"
                        >
                          <Power className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(slot)}
                          title="Edit"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(slot)}
                          title="Delete"
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={managedMeta} onPageChange={setPage} />
        </section>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSlot ? "Edit Parking Space" : "Add Parking Space"}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getErr("name") && <p className="mt-1 text-xs text-red-600">{getErr("name")}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                City *
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getErr("city") && <p className="mt-1 text-xs text-red-600">{getErr("city")}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Address *
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getErr("address") && (
                <p className="mt-1 text-xs text-red-600">{getErr("address")}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Hourly Rate (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.hourly_rate}
                onChange={(e) => setForm((p) => ({ ...p, hourly_rate: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Daily Rate (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.daily_rate}
                onChange={(e) => setForm((p) => ({ ...p, daily_rate: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Monthly Rate (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.monthly_rate}
                onChange={(e) => setForm((p) => ({ ...p, monthly_rate: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Vehicle Types (comma-separated) *
              </label>
              <input
                type="text"
                value={form.vehicle_types}
                onChange={(e) => setForm((p) => ({ ...p, vehicle_types: e.target.value }))}
                placeholder="car,bike"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getErr("vehicle_types") && (
                <p className="mt-1 text-xs text-red-600">{getErr("vehicle_types")}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Total Spots *
              </label>
              <input
                type="number"
                min="1"
                value={form.total_spots}
                onChange={(e) => setForm((p) => ({ ...p, total_spots: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getErr("total_spots") && (
                <p className="mt-1 text-xs text-red-600">{getErr("total_spots")}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Available Spots *
              </label>
              <input
                type="number"
                min="0"
                value={form.available_spots}
                onChange={(e) =>
                  setForm((p) => ({ ...p, available_spots: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
              {getErr("available_spots") && (
                <p className="mt-1 text-xs text-red-600">{getErr("available_spots")}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              rows="2"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : editingSlot ? "Update Space" : "Create Space"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Parking Space"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
