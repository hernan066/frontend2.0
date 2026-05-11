import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "@/pages/auth/Login";

import { Layout } from "@/components/layout/Layout";
import { TPVLayout } from "@/components/layout/TPVLayout";
import PublicRoute from "./PublicRoute";
import RequireAuth from "./RequireAuth";
import { routes_dr } from "./routes";
import DigitalJoin from "@/pages/businness/DigitalJoin";
import TPVMain from "@/pages/tpv/TPVMain";
import CheckoutView from "@/components/tpv/sales/CheckoutView";
import CashCloseView from "@/components/tpv/cash/CashCloseView";

export const AppRouter = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route path="/unirse/:id" element={<DigitalJoin />} />
      <Route path="/unirse" element={<DigitalJoin />} />

      {/* TPV Route (Dedicated Layout) */}
      <Route
        path="/pos"
        element={
          <RequireAuth>
            <TPVLayout>
              <TPVMain />
            </TPVLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/pos/checkout"
        element={
          <RequireAuth>
            <TPVLayout>
              <CheckoutView />
            </TPVLayout>
          </RequireAuth>
        }
      />
      <Route
        path="/pos/cash-close"
        element={
          <RequireAuth>
            <TPVLayout>
              <CashCloseView />
            </TPVLayout>
          </RequireAuth>
        }
      />

      {/* Protected Routes */}

      {routes_dr.map((item, index) => (
        <Route
          key={index}
          path={item.route}
          element={
            <RequireAuth>
              <Layout>{item.component}</Layout>
            </RequireAuth>
          }
        />
      ))}

      {/* Redirects */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
