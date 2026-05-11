import { apiSlice } from "./apiSlice";

export const salesApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // --- Orders ---
    getOrders: builder.query({
      query: (params) => ({
        url: "/orders/paginate",
        params, // source, status, business, etc.
      }),
      providesTags: ["Orders"],
    }),

    getOrderById: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: ["Orders"],
    }),

    createOrder: builder.mutation({
      query: (body) => ({
        url: "/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Orders"],
    }),

    updateOrder: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/update`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Orders", "Sales"],
    }),

    approveOrder: builder.mutation({
      query: ({ id, ...update }) => ({
        url: `/orders/${id}/confirm`,
        method: "POST",
        body: update,
      }),
      invalidatesTags: ["Orders", "Sales", "BusinessEntities"],
    }),

    assignOrderDelivery: builder.mutation({
      query: ({ id, deliveryTruckId }) => ({
        url: `/orders/${id}/assign`,
        method: "POST",
        body: { deliveryTruckId },
      }),
      invalidatesTags: ["Orders"],
    }),

    markAsPreparing: builder.mutation({
      query: (id) => ({
        url: `/orders/${id}/preparing`,
        method: "POST",
      }),
      invalidatesTags: ["Orders"],
    }),

    markAsReady: builder.mutation({
      query: (id) => ({
        url: `/orders/${id}/ready`,
        method: "POST",
      }),
      invalidatesTags: ["Orders"],
    }),

    deleteOrder: builder.mutation({
      query: (id) => ({
        url: `/orders/${id}?hard=true`,
        method: "DELETE",
      }),
      invalidatesTags: ["Orders"],
    }),

    startDelivery: builder.mutation({
      query: (id) => ({
        url: `/orders/${id}/start-delivery`,
        method: "POST",
      }),
      invalidatesTags: ["Orders"],
    }),

    completeDelivery: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/complete-delivery`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Orders", "Sales", "Payments", "Stock"],
    }),

    rejectDelivery: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/orders/${id}/reject-delivery`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Orders", "Stock"],
    }),

    cancelOrder: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/orders/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["Orders", "Sales", "Stock"],
    }),

    processQuickSale: builder.mutation({
      query: (body) => ({
        url: "/orders/quick-sale",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "Payments",
        "BusinessEntities",
        "Stock",
        "cashierSession",
      ],
    }),

    // --- Sales ---
    getSales: builder.query({
      query: (params) => ({
        url: "/sales",
        params,
      }),
      providesTags: ["Sales"],
    }),

    getSaleById: builder.query({
      query: (id) => `/sales/${id}`,
      providesTags: ["Sales"],
    }),

    getDashboardStats: builder.query({
      query: () => "/sales/stats/dashboard",
      providesTags: ["Sales", "Orders"],
    }),

    getBusinessSalesStats: builder.query({
      query: (businessId) => `/sales/stats/business/${businessId}`,
      providesTags: ["Sales"],
    }),

    getBusinessTimeline: builder.query({
      query: (businessId) => `/sales/timeline/business/${businessId}`,
      providesTags: ["Sales", "Orders"],
    }),

    getBusinessDebtTimeline: builder.query({
      query: (businessId) => `/sales/timeline/debt/${businessId}`,
      providesTags: ["Sales", "Orders"],
    }),

    createSale: builder.mutation({
      query: (body) => ({
        url: "/sales",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "Sales",
        "Payments",
        "Stock",
        "Orders",
        "cashierSession",
      ],
    }),

    // --- Payments ---
    getPayments: builder.query({
      query: (params) => ({
        url: "/payments",
        params,
      }),
      providesTags: ["Payments"],
    }),

    registerPayment: builder.mutation({
      query: (body) => ({
        url: "/payments",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Payments", "Orders", "Sales", "cashierSession"],
    }),

    bulkUpdateOrders: builder.mutation({
      query: (body) => ({
        url: "/orders/bulk-update",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Orders"],
    }),

    // --- Shipments ---
    getShipments: builder.query({
      query: (params) => ({
        url: "/shipments",
        params,
      }),
      providesTags: ["Shipments"],
    }),

    closeShipment: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/shipments/${id}/close`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Shipments", "Orders", "Sales", "Payments", "Session"],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useApproveOrderMutation,
  useAssignOrderDeliveryMutation,
  useMarkAsPreparingMutation,
  useMarkAsReadyMutation,
  useGetSalesQuery,
  useGetSaleByIdQuery,
  useCreateSaleMutation,
  useGetBusinessSalesStatsQuery,
  useGetBusinessTimelineQuery,
  useGetBusinessDebtTimelineQuery,
  useGetDashboardStatsQuery,
  useGetPaymentsQuery,
  useRegisterPaymentMutation,
  useDeleteOrderMutation,
  useProcessQuickSaleMutation,
  useUpdateOrderMutation,
  useBulkUpdateOrdersMutation,
  useStartDeliveryMutation,
  useCompleteDeliveryMutation,
  useRejectDeliveryMutation,
  useCancelOrderMutation,
  useGetShipmentsQuery,
  useCloseShipmentMutation,
} = salesApi;
