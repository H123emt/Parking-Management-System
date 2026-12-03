import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { KeyRound, Save, Trash2, User } from "lucide-react";
import {
  deleteUserAccount,
  updateUserPassword,
  updateUserProfile,
} from "../redux/authSlice";
import { showToast } from "../redux/toastSlice";
import ConfirmDialog from "../component/ConfirmDialog";

export default function Settings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((state) => state.auth);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  const [deletePassword, setDeletePassword] = useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  useEffect(() => {
    document.title = "Settings | ParkEase";
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (loading) return;
    const result = await dispatch(updateUserProfile(profileForm));
    if (updateUserProfile.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Profile updated successfully!" }));
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (passwordForm.password !== passwordForm.password_confirmation) {
      dispatch(showToast({ type: "error", message: "New passwords do not match." }));
      return;
    }
    const result = await dispatch(updateUserPassword(passwordForm));
    if (updateUserPassword.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Password updated successfully!" }));
      setPasswordForm({
        current_password: "",
        password: "",
        password_confirmation: "",
      });
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      dispatch(showToast({ type: "error", message: "Enter your password to confirm." }));
      return;
    }
    const result = await dispatch(deleteUserAccount({ password: deletePassword }));
    if (deleteUserAccount.fulfilled.match(result)) {
      dispatch(showToast({ type: "success", message: "Account deleted." }));
      navigate("/login", { replace: true });
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
        <p className="text-sm text-slate-500">
          Update your profile information, password, or manage your account.
        </p>
      </header>

      {/* Profile Section */}
      <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <User className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-semibold text-slate-900">Profile Information</h2>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                required
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, phone: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Password Section */}
      <section className="rounded-2xl border border-orange-100 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-orange-600" />
          <h2 className="text-lg font-semibold text-slate-900">Change Password</h2>
        </div>

        <form onSubmit={handlePasswordSave} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Current Password
            </label>
            <input
              type="password"
              required
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm((p) => ({ ...p, current_password: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordForm.password}
                onChange={(e) =>
                  setPasswordForm((p) => ({ ...p, password: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={passwordForm.password_confirmation}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    password_confirmation: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60"
            >
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Danger Zone */}
      <section className="rounded-2xl border border-red-200 bg-red-50/40 p-6">
        <h2 className="text-lg font-semibold text-red-700">Delete Account</h2>
        <p className="mt-1 text-sm text-slate-600">
          Once deleted, your account and all active sessions will be permanently removed.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Enter current password to confirm"
            className="flex-1 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm outline-none focus:border-red-500"
          />
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Delete Account
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account"
        message="This action is permanent and cannot be undone. Are you sure?"
        confirmLabel="Delete My Account"
        loading={loading}
      />
    </div>
  );
}
