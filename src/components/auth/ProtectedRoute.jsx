
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm font-medium text-slate-600">
          Checking authentication...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleRoutes = {
    super_admin: "/super-admin",
    college_admin: "/college-admin",
    placement_officer: "/placement",
    student: "/student",
    company_recruiter: "/company",
  };

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={roleRoutes[user.role] || "/login"} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
