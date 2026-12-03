import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckCircle2, Search } from "lucide-react";
import {
  fetchAdminSocieties,
  updateAdminSocietyStatus,
} from "../redux/adminSlice";
import { showToast } from "../redux/toastSlice";
import Spinner from "../component/Spinner";
import Badge from "../component/Badge";
import Modal from "../component/Modal";
import Pagination from "../component/Pagination";

export default function AdminSocieties() {
  const dispatch = useDispatch();
  const { societies, societiesMeta, loading, actionLoading, error } = useSelector(
    (state) => state.admin
  );

  const [filters, setFilters] = useState({ search: "", status: "", page: 1 });
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    status: "approved",
    admin_note: "",
    commission_percentage: "20",
  });

  useEffect(() => {
    document.title = "Manage Societies | ParkEase";
  }, []);

  useEffect(() => {
    dispatch(
      fetchAdminSocieties({
        page: filters.page,
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
      })
    );
  }, [dispatch, filters]);

  const openReview = (society) => {
    setReviewTarget(society);
    setReviewForm({
      status: society.status || "approved",
      admin_note: society.admin_note || "",
      commission_percentage: String(society.commission_percentage ?? 20),
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget || actionLoading) return;

    if (
      ["rejected", "changes_requested", "suspended"].includes(reviewForm.status) &&
      !reviewForm.admin_note.trim()
    ) {
      dispatch(
        showToast({
          type: "error",
          message: "Admin note is required for rejected, changes requested, or suspended status.",
        })
      );
      return;
    }

    const result = await dispatch(
      updateAdminSocietyStatus({
        id: reviewTarget.id,
        payload: {
          status: reviewForm.status,
          admin_note: reviewForm.admin_note.trim() || null,
          commission_percentage: Number(reviewForm.commission_percentage),
        },
      })
    );

    if (updateAdminSocietyStatus.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Society status updated!",
        })
      );
      setReviewTarget(null);
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Society Onboarding Review</h1>
        <p className="text-sm text-slate-500">
          Review society documents, approve onboarding, and configure commission rates.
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
            placeholder="Search by society name, city, or registration #..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) =>
            setFilters((p) => ({ ...p, status: e.target.value, page: 1 }))
          }
          aria-label="Filter by society status"
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-orange-500"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="changes_requested">Changes Requested</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <Spinner label="Loading societies..." />
      ) : (
        <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-slate-500">
                  <th className="py-3 pr-4">Society</th>
                  <th className="py-3 pr-4">City</th>
                  <th className="py-3 pr-4">Commission</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {societies.map((s) => (
                  <tr key={s.id} className="hover:bg-orange-50/30">
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-slate-900">{s.society_name}</p>
                      <p className="text-xs text-slate-500">
                        {s.user?.name} · {s.user?.email}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{s.city}</td>
                    <td className="py-3 pr-4 font-medium text-slate-800">
                      {s.commission_percentage}%
                    </td>
                    <td className="py-3 pr-4">
                      <Badge status={s.status} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openReview(s)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            meta={societiesMeta}
            onPageChange={(page) => setFilters((p) => ({ ...p, page }))}
          />
        </section>
      )}

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Review: ${reviewTarget?.society_name || ""}`}
      >
        <form onSubmit={handleReviewSubmit} className="space-y-4">
          {reviewTarget?.document_url && (
            <div className="rounded-lg border border-orange-100 bg-orange-50/50 p-3 text-xs">
              <span className="font-semibold text-slate-700">Document: </span>
              <a
                href={reviewTarget.document_url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-orange-600 underline"
              >
                View Uploaded Document
              </a>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Approval Status
            </label>
            <select
              value={reviewForm.status}
              onChange={(e) => setReviewForm((p) => ({ ...p, status: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            >
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="changes_requested">Changes Requested</option>
              <option value="rejected">Rejected</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Commission Percentage (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={reviewForm.commission_percentage}
              onChange={(e) =>
                setReviewForm((p) => ({ ...p, commission_percentage: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Admin Note (required if rejecting/suspending/requesting changes)
            </label>
            <textarea
              rows="3"
              value={reviewForm.admin_note}
              onChange={(e) =>
                setReviewForm((p) => ({ ...p, admin_note: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setReviewTarget(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              {actionLoading ? "Saving..." : "Update Status"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
