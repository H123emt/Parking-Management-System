import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Car, Edit2, Plus, Trash2, Zap } from "lucide-react";
import {
  clearVehicleErrors,
  createVehicle,
  deleteVehicle,
  fetchVehicles,
  updateVehicle,
} from "../redux/vehicleSlice";
import { showToast } from "../redux/toastSlice";
import Spinner from "../component/Spinner";
import Modal from "../component/Modal";
import ConfirmDialog from "../component/ConfirmDialog";

const INITIAL_FORM = {
  vehicle_number: "",
  vehicle_type: "car",
  model: "",
  is_ev: false,
};

export default function Vehicle() {
  const dispatch = useDispatch();
  const { list, loading, submitting, error, fieldErrors } = useSelector(
    (state) => state.vehicle
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    document.title = "My Vehicles | ParkEase";
    dispatch(fetchVehicles());
  }, [dispatch]);

  const openCreate = () => {
    dispatch(clearVehicleErrors());
    setEditing(null);
    setForm(INITIAL_FORM);
    setLocalErrors({});
    setModalOpen(true);
  };

  const openEdit = (vehicle) => {
    dispatch(clearVehicleErrors());
    setEditing(vehicle);
    setForm({
      vehicle_number: vehicle.vehicle_number || "",
      vehicle_type: vehicle.vehicle_type || "car",
      model: vehicle.model || "",
      is_ev: Boolean(vehicle.is_ev),
    });
    setLocalErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const errors = {};
    if (!form.vehicle_number.trim()) {
      errors.vehicle_number = "Vehicle registration number is required.";
    }
    if (!["car", "bus", "truck", "bike"].includes(form.vehicle_type)) {
      errors.vehicle_type = "Invalid vehicle type.";
    }
    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    const payload = {
      vehicle_number: form.vehicle_number.trim().toUpperCase(),
      vehicle_type: form.vehicle_type,
      model: form.model.trim() || null,
      is_ev: form.is_ev,
    };

    const action = editing
      ? updateVehicle({ id: editing.id, payload })
      : createVehicle(payload);
    const result = await dispatch(action);

    if (createVehicle.fulfilled.match(result) || updateVehicle.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Vehicle saved!",
        })
      );
      setModalOpen(false);
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteVehicle(deleteTarget.id));
    if (deleteVehicle.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Vehicle deleted." }));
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
          <h1 className="text-2xl font-bold text-slate-900">My Vehicles</h1>
          <p className="text-sm text-slate-500">
            Save your vehicles for faster parking bookings.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          Add Vehicle
        </button>
      </header>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading vehicles..." />
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-orange-100 bg-white p-10 text-center text-sm text-slate-500">
          No vehicles saved yet. Click &quot;Add Vehicle&quot; to register one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((v) => (
            <article
              key={v.id}
              className="rounded-2xl border border-orange-100 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <Car className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-900">{v.vehicle_number}</h2>
                    <p className="text-xs capitalize text-slate-500">
                      {v.vehicle_type} {v.model ? `· ${v.model}` : ""}
                    </p>
                  </div>
                </div>
                {v.is_ev && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">
                    <Zap className="h-3 w-3" />
                    EV
                  </span>
                )}
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Vehicle" : "Add Vehicle"}
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Vehicle Number *
            </label>
            <input
              type="text"
              value={form.vehicle_number}
              onChange={(e) => setForm((p) => ({ ...p, vehicle_number: e.target.value }))}
              placeholder="MH12AB1234"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase outline-none focus:border-orange-500"
            />
            {getErr("vehicle_number") && (
              <p className="mt-1 text-xs text-red-600">{getErr("vehicle_number")}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Vehicle Type *
            </label>
            <select
              value={form.vehicle_type}
              onChange={(e) => setForm((p) => ({ ...p, vehicle_type: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="car">Car</option>
              <option value="bike">Bike</option>
              <option value="bus">Bus</option>
              <option value="truck">Truck</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Model (optional)
            </label>
            <input
              type="text"
              value={form.model}
              onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
              placeholder="Hyundai Creta"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.is_ev}
              onChange={(e) => setForm((p) => ({ ...p, is_ev: e.target.checked }))}
              className="rounded border-slate-300 text-orange-600"
            />
            Electric Vehicle (EV)
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {submitting ? "Saving..." : editing ? "Update Vehicle" : "Add Vehicle"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Vehicle"
        message={`Remove vehicle ${deleteTarget?.vehicle_number}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
