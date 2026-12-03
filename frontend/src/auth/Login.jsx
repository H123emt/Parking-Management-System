import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Car, Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { clearAuthError, loginUser } from "../redux/authSlice";
import { showToast } from "../redux/toastSlice";
import { getDefaultRouteForRole } from "./authHelper";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, fieldErrors, isAuthenticated, user } = useSelector(
    (state) => state.auth
  );

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [localErrors, setLocalErrors] = useState({});

  useEffect(() => {
    document.title = "Login | ParkEase";
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const validate = () => {
    const errors = {};
    if (!form.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      errors.password = "Password is required.";
    }

    setLocalErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (localErrors[name]) {
      setLocalErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading || !validate()) return;

    const result = await dispatch(
      loginUser({
        email: form.email.trim(),
        password: form.password,
      })
    );

    if (loginUser.fulfilled.match(result)) {
      const loggedInUser = result.payload.data.user;
      dispatch(
        showToast({
          type: "success",
          message: `Welcome back, ${loggedInUser.name}!`,
        })
      );
      navigate(getDefaultRouteForRole(loggedInUser.role), { replace: true });
    } else if (result.payload?.message) {
      dispatch(showToast({ type: "error", message: result.payload.message }));
    }
  };

  const getFieldError = (field) =>
    localErrors[field] || fieldErrors?.[field]?.[0] || "";

  return (
    <main className="flex min-h-screen items-center justify-center bg-orange-50/40 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-orange-100 bg-white p-8 shadow-sm">
        <header className="mb-6 text-center">
          <Link
            to="/browse"
            className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orange-600 text-white shadow-sm"
          >
            <Car className="h-6 w-6" aria-hidden="true" />
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Sign in to ParkEase</h1>
          <p className="mt-1 text-sm text-slate-500">
            Access your User, Society, or Admin dashboard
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

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition focus:ring-2 ${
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
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={`w-full rounded-lg border px-3.5 py-2.5 pr-10 text-sm outline-none transition focus:ring-2 ${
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
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {getFieldError("password") && (
              <p className="mt-1 text-xs text-red-600">{getFieldError("password")}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Sign In
              </>
            )}
          </button>
        </form>

        <footer className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          <p>
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-orange-600 hover:text-orange-700"
            >
              Register here
            </Link>
          </p>
          <p>
            <Link
              to="/browse"
              className="text-xs font-medium text-slate-500 hover:text-orange-600"
            >
              Browse available parking spaces without signing in
            </Link>
          </p>
        </footer>
      </section>
    </main>
  );
}
