/* eslint-disable no-unused-vars */
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getClerkToken } from "../utils/clerkToken";

const API = import.meta.env.VITE_APP_API_URL || "http://localhost:3040/api";

const resolveFrontendContext = () => {
  const host = window.location.hostname;
  const parts = host.split('.');

  let tenant = import.meta.env.VITE_TENANT_ID;
  let appId = import.meta.env.VITE_APP_ID;

  const isLocal = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost');
  const isNetlifyDirect = host.endsWith('.netlify.app');

  if (!isLocal && !isNetlifyDirect && parts.length > 2) {
    tenant = parts[0];
    appId = parts[1];
  }

  return { tenant, appId };
};

const baseQuery = fetchBaseQuery({
  baseUrl: API,
  prepareHeaders: async (headers) => {
    // 🔐 Clerk token
    const token = await getClerkToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const { tenant, appId } = resolveFrontendContext();
    if (appId) {
      headers.set("X-App-Id", appId);
    }
    if (tenant) {
      headers.set("x-tenant", tenant);
    }

    return headers;
  },
});

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery,
  tagTypes: [
    "Stock",
    "StockMovement",
    "StockAdjustment",
    "products",
    "Purchase",
    "BOM",
    "ManufacturingOrders",
    "Notification",
    "Sales",
    "Payments",
    "Orders",
    "cashierSession",
    "Shipments",
  ],
  endpoints: () => ({}),
});
