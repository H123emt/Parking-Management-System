import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROLES, getDefaultRouteForRole, hasRolePermission } from "../auth/authHelper";
import Login from "../auth/Login";
import Register from "../auth/Register";
import Layout from "../layout/Layout";
import Dashboard from "../page/Dashboard";
import BrowseSpaces from "../page/BrowseSpaces";
import ParkingSpace from "../page/ParkingSpace";
import Booking from "../page/Booking";
import Vehicle from "../page/Vehicle";
import SocietyProfile from "../page/SocietyProfile";
import AdminUsers from "../page/AdminUsers";
import AdminSocieties from "../page/AdminSocieties";
import Settings from "../page/Settings";
import NotFound from "../page/NotFound";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  if (isAuthenticated && user) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }
  return children;
}

function RoleRoute({ allowedRoles, children }) {
  const { user } = useSelector((state) => state.auth);
  if (!hasRolePermission(user, allowedRoles)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function BrowseWrapper() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (isAuthenticated) {
    return (
      <Layout />
    );
  }
  return <BrowseSpaces />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Default entry */}
      <Route path="/" element={<Navigate to="/browse" replace />} />

      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Register />
          </PublicOnlyRoute>
        }
      />

      {/* Browse Spaces: Public + Authenticated Layout */}
      <Route path="/browse" element={<BrowseWrapper />}>
        <Route index element={<BrowseSpaces />} />
      </Route>

      {/* Protected Authenticated Routes */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/bookings" element={<Booking />} />
        <Route path="/settings" element={<Settings />} />

        {/* Society & Admin: Parking Spaces */}
        <Route
          path="/parking-spaces"
          element={
            <RoleRoute allowedRoles={[ROLES.ADMIN, ROLES.SOCIETY]}>
              <ParkingSpace />
            </RoleRoute>
          }
        />

        {/* Regular User Only: Vehicles */}
        <Route
          path="/vehicles"
          element={
            <RoleRoute allowedRoles={[ROLES.USER]}>
              <Vehicle />
            </RoleRoute>
          }
        />

        {/* Society Only: Onboarding Profile & Payouts */}
        <Route
          path="/society/profile"
          element={
            <RoleRoute allowedRoles={[ROLES.SOCIETY]}>
              <SocietyProfile />
            </RoleRoute>
          }
        />

        {/* Admin Only: Users & Societies Review */}
        <Route
          path="/admin/users"
          element={
            <RoleRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminUsers />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/societies"
          element={
            <RoleRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminSocieties />
            </RoleRoute>
          }
        />
      </Route>

      {/* Fallback 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
