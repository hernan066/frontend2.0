import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { DRLoading } from "@/components/DRLoading"; // Updated import path and named export

export default function PublicRoute({ children }) {
  const { user, loaded } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!loaded) {
    return <DRLoading />;
  }

  if (user) {
    const from = location.state?.from?.pathname || "/dashboard";
    return <Navigate to={from} replace />;
  }

  return children;
}
