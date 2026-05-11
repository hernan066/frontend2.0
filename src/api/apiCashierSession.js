import { apiSlice } from "./apiSlice";

export const cashierSessionApi = apiSlice.injectEndpoints({
  keepUnusedDataFor: 60, // duración de datos en cache
  refetchOnMountOrArgChange: true, // revalida al montar el componente
  refetchOnFocus: true, // revalida al cambiar de foco
  refetchOnReconnect: true, // revalida al reconectar
  refetchOnReconnect: true, // revalida al reconectar

  endpoints: (builder) => ({
    getActiveSession: builder.query({
      query: () => "/cashier-session/active",
      extraOptions: { maxRetries: 3 },
      providesTags: ["cashierSession"],
    }),

    getSessionsHistory: builder.query({
      query: (params) => ({
        url: "/cashier-session",
        params,
      }),
      providesTags: ["cashierSession"],
    }),

    getSessionById: builder.query({
      query: (id) => `/cashier-session/${id}`,
      providesTags: (result, error, id) => [{ type: "cashierSession", id }],
    }),

    openSession: builder.mutation({
      query: (data) => ({
        url: "/cashier-session/open",
        method: "post",
        body: data,
      }),
      invalidatesTags: ["cashierSession"],
    }),

    closeSession: builder.mutation({
      query: (data) => ({
        url: "/cashier-session/close",
        method: "post",
        body: data,
      }),
      invalidatesTags: ["cashierSession"],
    }),
  }),
});

export const {
  useGetActiveSessionQuery,
  useGetSessionsHistoryQuery,
  useGetSessionByIdQuery,
  useOpenSessionMutation,
  useCloseSessionMutation,
} = cashierSessionApi;
