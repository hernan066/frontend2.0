import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const cashierApi = createApi({
  reducerPath: "cashierApi",
  baseQuery: fetchBaseQuery({
    baseUrl: baseUrl,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token) {
        headers.set("x-token", token);
      }
      return headers;
    },
  }),
  tagTypes: ["Session"],
  endpoints: (builder) => ({
    getActiveSession: builder.query({
      query: () => "/cashier-session/active",
      providesTags: ["Session"],
    }),
    getAllActiveSessions: builder.query({
      query: () => "/cashier-session/all-active",
      providesTags: ["Session"],
    }),
    openSession: builder.mutation({
      query: (data) => ({
        url: "/cashier-session/open",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Session"],
    }),
    closeSession: builder.mutation({
      query: (data) => ({
        url: "/cashier-session/close",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Session"],
    }),
  }),
});

export const {
  useGetActiveSessionQuery,
  useGetAllActiveSessionsQuery,
  useOpenSessionMutation,
  useCloseSessionMutation,
} = cashierApi;
