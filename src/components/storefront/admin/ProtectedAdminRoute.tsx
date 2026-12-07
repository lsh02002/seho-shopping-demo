import { Navigate, Outlet } from "react-router-dom";
import { hasAdminToken } from "../../editor/utils/admin-token";

function ProtectedAdminRoute() {
  if (!hasAdminToken()) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default ProtectedAdminRoute;
