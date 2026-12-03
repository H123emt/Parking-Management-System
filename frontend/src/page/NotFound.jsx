import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-orange-50/30 px-4 text-center">
      <h1 className="text-5xl font-extrabold text-orange-600">404</h1>
      <p className="mt-2 text-lg font-semibold text-slate-900">Page Not Found</p>
      <p className="mt-1 text-sm text-slate-500">
        The page you are looking for does not exist or you do not have access.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700"
      >
        Back to Dashboard
      </Link>
    </main>
  );
}
