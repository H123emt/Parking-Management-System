import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Car, Eye, EyeOff, Loader2, User, UserPlus } from "lucide-react";
import { clearAuthError, registerUser } from "../redux/authSlice";
import { showToast } from "../redux/toastSlice";
import { getDefaultRouteForRole } from "./authHelper";

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, fieldErrors, isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  // Two registration checkboxes matching backend roles: 'user' or 'society' (mutually exclusive)
  const [isUserReg, setIsUserReg] = useState(true);
  const [isSocietyReg, setIsSocietyReg] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [localErrors, setLocalErrors] = useState({});
  const [documentFile, setDocumentFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    // Society fields
    society_name: "",
    registration_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    total_blocks: "1",
    total_flats: "1",
    document_type: "Registration Certificate",
  });

  useEffect(() => {
    document.title = "Register | ParkEase";
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleToggleUser = (checked) => {
    setIsUserReg(checked);
    if (checked) {
      setIsSocietyReg(false);
    }
    setLocalErrors((prev) => ({ ...prev, registrationType: "" }));
  };

  const handleToggleSociety = (checked) => {
    setIsSocietyReg(checked);
    if (checked) {
      setIsUserReg(false);
    }
    setLocalErrors((prev) => ({ ...prev, registrationType: "" }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (localErrors[name]) {
      setLocalErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
      if (!allowedTypes.includes(file.type)) {
        setLocalErrors((prev) => ({
          ...prev,
          document: "Document must be a PDF, JPG, JPEG, or PNG file.",
        }));
        setDocumentFile(null);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setLocalErrors((prev) => ({
          ...prev,
          document: "Document size must not exceed 5 MB.",
        }));
        setDocumentFile(null);
        return;
      }
      setLocalErrors((prev) => ({ ...prev, document: "" }));
    }
    setDocumentFile(file);
  };

  const validate = () => {
    const errors = {};

    if (!isUserReg && !isSocietyReg) {
      errors.registrationType =
        "Please select either User Registration or Society Registration.";
    }
    if (isUserReg && isSocietyReg) {
      errors.registrationType =
        "Please select only one registration type.";
    }

    if (!form.name.trim()) {
      errors.name = "Full name is required.";
    } else if (form.name.trim().length > 255) {
      errors.name = "Name must not exceed 255 characters.";
    }

    if (!form.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      errors.password = "Password is required.";
    } else if (form.password.length < 8) {
      errors.password = "Password must be at least 8 characters.";
    }

    if (form.phone && form.phone.length > 30) {
      errors.phone = "Phone number must not exceed 30 characters.";
    }

    if (isSocietyReg) {
      if (!form.society_name.trim()) {
        errors.society_name = "Society name is required.";
      }
      if (!form.address.trim()) {
        errors.address = "Society address is required.";
      }
      if (!form.city.trim()) {
        errors.city = "City is required.";
      }
      if (form.total_blocks && Number(form.total_blocks) < 1) {
        errors.total_blocks = "Total blocks must be at least 1.";
      }
      if (form.total_flats && Number(form.total_flats) < 1) {
        errors.total_flats = "Total flats must be at least 1.";
      }
    }

    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !validate()) return;

    const role = isSocietyReg ? "society" : "user";
    let payload;

    if (role === "society") {
      const formData = new FormData();
      formData.append("role", "society");
      formData.append("name", form.name.trim());
      formData.append("email", form.email.trim().toLowerCase());
      formData.append("password", form.password);
      formData.append("device_name", "web-browser");
      if (form.phone.trim()) formData.append("phone", form.phone.trim());
      formData.append("society_name", form.society_name.trim());
      if (form.registration_number.trim()) {
        formData.append("registration_number", form.registration_number.trim());
      }
      formData.append("address", form.address.trim());
      formData.append("city", form.city.trim());
      if (form.state.trim()) formData.append("state", form.state.trim());
      if (form.pincode.trim()) formData.append("pincode", form.pincode.trim());
      formData.append("total_blocks", String(Number(form.total_blocks) || 1));
      formData.append("total_flats", String(Number(form.total_flats) || 1));
      if (form.document_type.trim()) {
        formData.append("document_type", form.document_type.trim());
      }
      if (documentFile) {
        formData.append("document", documentFile);
      }
      payload = formData;
    } else {
      payload = {
        role: "user",
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim() || null,
        device_name: "web-browser",
      };
    }

    const result = await dispatch(registerUser(payload));

    if (registerUser.fulfilled.match(result)) {
      const createdUser = result.payload.data.user;
      dispatch(
        showToast({
          type: "success",
          message: result.payload.message || "Registration successful!",
        })
      );
      navigate(getDefaultRouteForRole(createdUser.role), { replace: true });
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const getFieldError = (field) =>
    localErrors[field] || fieldErrors?.[field]?.[0] || "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50/40 px-4 py-10">
      <section className="w-full max-w-2xl rounded-2xl border border-orange-100 bg-white p-8 shadow-sm">
        <header className="mb-6 text-center">
          <Link
            to="/browse"
            className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm"
          >
            <Car className="h-6 w-6" aria-hidden="true" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Create your ParkEase Account</h1>
          <p className="mt-1 text-sm text-slate-500">
            Choose your account type below to get started
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Registration Type Checkboxes */}
          <fieldset className="rounded-xl border border-orange-200 bg-orange-50/50 p-4">
            <legend className="px-2 text-xs font-semibold uppercase tracking-wide text-orange-700">
              Registration Type
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3.5 transition ${
                  isUserReg
                    ? "border-orange-600 bg-white shadow-sm"
                    : "border-slate-200 bg-white/70 hover:border-orange-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isUserReg}
                  onChange={(e) => handleToggleUser(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <User className="h-5 w-5 text-orange-600" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-slate-900">
                    User Registration
                  </span>
                  <span className="block text-xs text-slate-500">
                    Find &amp; book parking slots
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3.5 transition ${
                  isSocietyReg
                    ? "border-orange-600 bg-white shadow-sm"
                    : "border-slate-200 bg-white/70 hover:border-orange-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSocietyReg}
                  onChange={(e) => handleToggleSociety(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <Building2 className="h-5 w-5 text-orange-600" aria-hidden="true" />
                <div>
                  <span className="block text-sm font-semibold text-slate-900">
                    Society Registration
                  </span>
                  <span className="block text-xs text-slate-500">
                    List &amp; manage society parking
                  </span>
                </div>
              </label>
            </div>
            {localErrors.registrationType && (
              <p className="mt-2 text-xs text-red-600">{localErrors.registrationType}</p>
            )}
          </fieldset>

          {/* Common Account Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="John Doe"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                  getFieldError("name")
                    ? "border-red-500 focus:ring-red-200"
                    : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                }`}
              />
              {getFieldError("name") && (
                <p className="mt-1 text-xs text-red-600">{getFieldError("name")}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                  getFieldError("email")
                    ? "border-red-500 focus:ring-red-200"
                    : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                }`}
              />
              {getFieldError("email") && (
                <p className="mt-1 text-xs text-red-600">{getFieldError("email")}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  className={`w-full rounded-lg border px-3.5 py-2.5 pr-10 text-sm outline-none focus:ring-2 ${
                    getFieldError("password")
                      ? "border-red-500 focus:ring-red-200"
                      : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {getFieldError("password") && (
                <p className="mt-1 text-xs text-red-600">{getFieldError("password")}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 9876543210"
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                  getFieldError("phone")
                    ? "border-red-500 focus:ring-red-200"
                    : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                }`}
              />
              {getFieldError("phone") && (
                <p className="mt-1 text-xs text-red-600">{getFieldError("phone")}</p>
              )}
            </div>
          </div>

          {/* Society Onboarding Fields */}
          {isSocietyReg && (
            <section className="space-y-4 rounded-xl border border-orange-100 bg-orange-50/30 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-orange-700">
                Society Onboarding Details
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="society_name"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Society Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="society_name"
                    name="society_name"
                    type="text"
                    value={form.society_name}
                    onChange={handleChange}
                    placeholder="Green Valley Residency"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      getFieldError("society_name")
                        ? "border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                    }`}
                  />
                  {getFieldError("society_name") && (
                    <p className="mt-1 text-xs text-red-600">
                      {getFieldError("society_name")}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="registration_number"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Registration Number
                  </label>
                  <input
                    id="registration_number"
                    name="registration_number"
                    type="text"
                    value={form.registration_number}
                    onChange={handleChange}
                    placeholder="REG-2026-001"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="address"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="address"
                    name="address"
                    type="text"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="123 Main Road, Sector 14"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      getFieldError("address")
                        ? "border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                    }`}
                  />
                  {getFieldError("address") && (
                    <p className="mt-1 text-xs text-red-600">{getFieldError("address")}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="city" className="mb-1 block text-sm font-medium text-slate-700">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Pune"
                    className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                      getFieldError("city")
                        ? "border-red-500 focus:ring-red-200"
                        : "border-slate-300 focus:border-orange-500 focus:ring-orange-100"
                    }`}
                  />
                  {getFieldError("city") && (
                    <p className="mt-1 text-xs text-red-600">{getFieldError("city")}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="state" className="mb-1 block text-sm font-medium text-slate-700">
                    State
                  </label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="Maharashtra"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label htmlFor="pincode" className="mb-1 block text-sm font-medium text-slate-700">
                    Pincode
                  </label>
                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="411001"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="total_blocks"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Blocks
                    </label>
                    <input
                      id="total_blocks"
                      name="total_blocks"
                      type="number"
                      min="1"
                      value={form.total_blocks}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="total_flats"
                      className="mb-1 block text-sm font-medium text-slate-700"
                    >
                      Flats
                    </label>
                    <input
                      id="total_flats"
                      name="total_flats"
                      type="number"
                      min="1"
                      value={form.total_flats}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="document_type"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Document Type
                  </label>
                  <select
                    id="document_type"
                    name="document_type"
                    value={form.document_type}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  >
                    <option value="Registration Certificate">Registration Certificate</option>
                    <option value="Society NOC">Society NOC</option>
                    <option value="Utility Bill">Utility Bill</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="document"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Verification Document (PDF/JPG/PNG, max 5MB)
                  </label>
                  <input
                    id="document"
                    name="document"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-orange-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-orange-700 hover:file:bg-orange-200"
                  />
                  {getFieldError("document") && (
                    <p className="mt-1 text-xs text-red-600">{getFieldError("document")}</p>
                  )}
                </div>
              </div>
            </section>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                {isSocietyReg ? "Register Society" : "Create User Account"}
              </>
            )}
          </button>
        </form>

        <footer className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-orange-600 hover:text-orange-700">
            Sign in
          </Link>
        </footer>
      </section>
    </main>
  );
}
