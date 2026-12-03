import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Power, Search, Trash2 } from "lucide-react";
import {
  deleteAdminUser,
  fetchAdminUsers,
  toggleAdminUserStatus,
  updateAdminUserRole,
} from "../redux/adminSlice";
import { showToast } from "../redux/toastSlice";
import Spinner from "../component/Spinner";
import Badge from "../component/Badge";
import ConfirmDialog from "../component/ConfirmDialog";
import Pagination from "../component/Pagination";

export default function AdminUsers() {
  const dispatch = useDispatch();
  const { users, usersMeta, loading, error } = useSelector((state) => state.admin);

  const [filters, setFilters] = useState({ search: "", role: "", page: 1 });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    document.title = "Manage Users | ParkEase";
  }, []);

  useEffect(() => {
    dispatch(
      fetchAdminUsers({
        page: filters.page,
        ...(filters.role ? { role: filters.role } : {}),
        ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
      })
    );
  }, [dispatch, filters]);

  const handleRoleChange = async (userId, role) => {
    const result = await dispatch(updateAdminUserRole({ id: userId, role }));
    if (updateAdminUserRole.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "User role updated.",
        })
      );
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleToggleStatus = async (userId) => {
    const result = await dispatch(toggleAdminUserStatus(userId));
    if (toggleAdminUserStatus.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "User status updated.",
        })
      );
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const result = await dispatch(deleteAdminUser(deleteTarget.id));
    if (deleteAdminUser.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "User deleted." }));
      setDeleteTarget(null);
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Manage Users</h1>
        <p className="text-sm text-slate-500">
          View registered users and societies, update roles, or toggle account access.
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
            placeholder="Search by name, email, or phone..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
          />
        </div>

        <select
          value={filters.role}
          onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value, page: 1 }))}
          aria-label="Filter by role"
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="society">Society</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading users..." />
      ) : (
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 pr-4">Phone</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-orange-50/30">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{u.phone || "—"}</td>
                    <td className="py-3 pr-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        aria-label={`Role for ${u.name}`}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium capitalize outline-none focus:border-orange-500"
                      >
                        <option value="user">user</option>
                        <option value="society">society</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge status={u.is_active ? "active" : "inactive"} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(u.id)}
                          title="Toggle active status"
                          className="rounded-lg border border-orange-200 p-1.5 text-orange-600 hover:bg-orange-50"
                        >
                          <Power className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          title="Delete user"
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
          <Pagination
            meta={usersMeta}
            onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
          />
        </section>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Permanently delete ${deleteTarget?.name}?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
