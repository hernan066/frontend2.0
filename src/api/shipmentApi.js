import { apiSlice } from "./apiSlice";

export const shipmentApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getShipments: builder.query({
      query: () => "/shipments",
      providesTags: ["Shipment"],
    }),
    createShipment: builder.mutation({
      query: (body) => ({
        url: "/shipments",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Shipment", "Order"],
    }),
    startRoute: builder.mutation({
      query: (id) => ({
        url: `/shipments/${id}/start`,
        method: "POST",
      }),
      invalidatesTags: ["Shipment", "Order"],
    }),
    completeRoute: builder.mutation({
      query: (id) => ({
        url: `/shipments/${id}/complete`,
        method: "POST",
      }),
      invalidatesTags: ["Shipment", "Order"],
    }),
  }),
});

export const {
  useGetShipmentsQuery,
  useCreateShipmentMutation,
  useStartRouteMutation,
  useCompleteRouteMutation,
} = shipmentApi;
