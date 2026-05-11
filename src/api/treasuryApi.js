import { apiSlice } from "./apiSlice";

export const treasuryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPendingClosures: builder.query({
      query: () => "/treasury/pending",
      providesTags: ["Treasury"],
    }),
    getTreasuryBalance: builder.query({
      query: () => "/treasury/balance",
      providesTags: ["Treasury"],
    }),
    confirmReception: builder.mutation({
      query: (data) => ({
        url: "/treasury/confirm",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Treasury", "Session", "Shipment"],
    }),
    registerMovement: builder.mutation({
      query: (data) => ({
        url: "/treasury/movement",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Treasury"],
    }),
  }),
});

export const {
  useGetPendingClosuresQuery,
  useGetTreasuryBalanceQuery,
  useConfirmReceptionMutation,
  useRegisterMovementMutation,
} = treasuryApi;
