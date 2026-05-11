import { apiSlice } from "./apiSlice";

export const stockAdjustmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdjustments: builder.query({
      query: (params) => ({
        url: "/stock-adjustments",
        params,
      }),
      providesTags: ["StockAdjustment"],
    }),
    createAdjustment: builder.mutation({
      query: (data) => ({
        url: "/stock-adjustments",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["StockAdjustment", "Product", "Stock"],
    }),
  }),
});

export const { useGetAdjustmentsQuery, useCreateAdjustmentMutation } =
  stockAdjustmentApi;
