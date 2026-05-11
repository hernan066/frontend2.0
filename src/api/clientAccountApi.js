import { apiSlice } from "./apiSlice";

export const clientAccountApi = apiSlice.injectEndpoints({
  tagTypes: ["Accounts", "AccountDetail", "Metrics"],
  endpoints: (builder) => ({
    getAccounts: builder.query({
      query: (params) => ({
        url: "/client-accounts/accounts",
        params,
      }),
      providesTags: ["Accounts"],
    }),
    getAccountDetail: builder.query({
      query: (id) => `/client-accounts/accounts/${id}`,
      providesTags: (result, error, id) => [{ type: "AccountDetail", id }],
    }),
    getAccountByBusinessId: builder.query({
      query: (businessId) => `/client-accounts/business/${businessId}/account`,
      providesTags: (result, error, id) => [{ type: "AccountDetail", id }],
    }),
    updateAccount: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/client-accounts/accounts/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Accounts", "AccountDetail"],
    }),
    getClientMetrics: builder.query({
      query: (businessId) => `/client-accounts/business/${businessId}/metrics`,
      providesTags: ["Metrics"],
    }),
    registerClientPayment: builder.mutation({
      query: (body) => ({
        url: "/client-accounts/payment",
        method: "POST",
        body,
      }),
      invalidatesTags: ["AccountDetail", "Metrics", "Accounts"],
    }),
  }),
});

export const {
  useGetAccountsQuery,
  useGetAccountDetailQuery,
  useGetAccountByBusinessIdQuery,
  useUpdateAccountMutation,
  useGetClientMetricsQuery,
  useRegisterClientPaymentMutation,
} = clientAccountApi;
