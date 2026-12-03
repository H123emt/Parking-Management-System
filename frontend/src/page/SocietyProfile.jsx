import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Building2, CreditCard, Save } from "lucide-react";
import {
  fetchSocietyProfile,
  updateSocietyPaymentDetails,
  updateSocietyProfile,
} from "../redux/societySlice";
import { showToast } from "../redux/toastSlice";
import Spinner from "../component/Spinner";
import Badge from "../component/Badge";

function SocietyProfileForms({ profile, submitting, onSaveDetails, onSavePayment }) {
  const [detailsForm, setDetailsForm] = useState({
    society_name: profile?.society_name || "",
    registration_number: profile?.registration_number || "",
    address: profile?.address || "",
    city: profile?.city || "",
    state: profile?.state || "",
    pincode: profile?.pincode || "",
    total_blocks: String(profile?.total_blocks ?? 1),
    total_flats: String(profile?.total_flats ?? 1),
    document_type: profile?.document_type || "",
  });
  const [documentFile, setDocumentFile] = useState(null);

  const [paymentForm, setPaymentForm] = useState({
    bank_account_holder: profile?.payment_details?.bank_account_holder || "",
    bank_name: profile?.payment_details?.bank_name || "",
    account_number: profile?.payment_details?.account_number || "",
    ifsc_code: profile?.payment_details?.ifsc_code || "",
    upi_id: profile?.payment_details?.upi_id || "",
  });

  const handleDetailsSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const saved = await onSaveDetails(detailsForm, documentFile);
    if (saved) setDocumentFile(null);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    await onSavePayment(paymentForm);
  };

  return (
    <>
      {/* Onboarding Details */}
      <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-semibold text-slate-900">Onboarding Details</h2>
        </div>

        <form onSubmit={handleDetailsSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Society Name
            </label>
            <input
              type="text"
              disabled={!profile?.can_edit}
              value={detailsForm.society_name}
              onChange={(e) =>
                setDetailsForm((p) => ({ ...p, society_name: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Registration Number
            </label>
            <input
              type="text"
              disabled={!profile?.can_edit}
              value={detailsForm.registration_number}
              onChange={(e) =>
                setDetailsForm((p) => ({ ...p, registration_number: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Address
            </label>
            <input
              type="text"
              disabled={!profile?.can_edit}
              value={detailsForm.address}
              onChange={(e) =>
                setDetailsForm((p) => ({ ...p, address: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">City</label>
            <input
              type="text"
              disabled={!profile?.can_edit}
              value={detailsForm.city}
              onChange={(e) => setDetailsForm((p) => ({ ...p, city: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-50"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Re-upload Document (optional)
            </label>
            <input
              type="file"
              disabled={!profile?.can_edit}
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs disabled:bg-slate-50"
            />
          </div>

          {profile?.can_edit && (
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                Save &amp; Resubmit
              </button>
            </div>
          )}
        </form>
      </section>

      {/* Payout Details */}
      <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            Bank / UPI Payout Details
          </h2>
        </div>

        <form onSubmit={handlePaymentSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Account Holder Name
            </label>
            <input
              type="text"
              value={paymentForm.bank_account_holder}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, bank_account_holder: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Bank Name
            </label>
            <input
              type="text"
              value={paymentForm.bank_name}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, bank_name: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Account Number
            </label>
            <input
              type="text"
              value={paymentForm.account_number}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, account_number: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              IFSC Code
            </label>
            <input
              type="text"
              value={paymentForm.ifsc_code}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, ifsc_code: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              UPI ID (or provide full bank details above)
            </label>
            <input
              type="text"
              value={paymentForm.upi_id}
              onChange={(e) =>
                setPaymentForm((p) => ({ ...p, upi_id: e.target.value }))
              }
              placeholder="society@upi"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Save Payment Details
            </button>
          </div>
        </form>
      </section>
    </>
  );
}

export default function SocietyProfile() {
  const dispatch = useDispatch();
  const { profile, loading, submitting, error } = useSelector((state) => state.society);

  useEffect(() => {
    document.title = "Society Profile | ParkEase";
    dispatch(fetchSocietyProfile());
  }, [dispatch]);

  const handleSaveDetails = async (detailsForm, documentFile) => {
    const formData = new FormData();
    Object.entries(detailsForm).forEach(([key, val]) => {
      if (val !== "" && val !== null) formData.append(key, val);
    });
    if (documentFile) {
      formData.append("document", documentFile);
    }

    const result = await dispatch(updateSocietyProfile(formData));
    if (updateSocietyProfile.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Society details updated!",
        })
      );
      return true;
    }
    if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
    return false;
  };

  const handleSavePayment = async (paymentForm) => {
    const result = await dispatch(updateSocietyPaymentDetails(paymentForm));
    if (updateSocietyPaymentDetails.fulfilled.match(result)) {
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Payment details saved!",
        })
      );
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  if (loading) return <Spinner fullPage label="Loading society profile..." />;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Society Profile &amp; Payouts</h1>
          <p className="text-sm text-slate-500">
            Manage onboarding verification and payout bank/UPI details.
          </p>
        </div>
        {profile && <Badge status={profile.status} />}
      </header>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {profile?.admin_note && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
          <strong>Admin Review Note:</strong> {profile.admin_note}
        </div>
      )}

      {profile && (
        <SocietyProfileForms
          key={`${profile.id}-${profile.updated_at || ""}`}
          profile={profile}
          submitting={submitting}
          onSaveDetails={handleSaveDetails}
          onSavePayment={handleSavePayment}
        />
      )}
    </div>
  );
}
