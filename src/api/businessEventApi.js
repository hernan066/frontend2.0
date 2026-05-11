import { apiSlice } from "./apiSlice";

export const businessEventApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getEvents: builder.query({
      query: (params) => ({
        url: "/events-v2",
        params,
      }),
      providesTags: ["BusinessEvents"],
    }),
    getEventById: builder.query({
      query: (id) => `/events-v2/${id}`,
      providesTags: ["BusinessEvents"],
    }),
    createEvent: builder.mutation({
      query: (body) => ({
        url: "/events-v2",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BusinessEvents", "BusinessEntities"],
    }),
    deleteEvent: builder.mutation({
      query: (id) => ({
        url: `/events-v2/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BusinessEvents", "BusinessEntities"],
    }),
  }),
});

export const {
  useGetEventsQuery,
  useGetEventByIdQuery,
  useCreateEventMutation,
  useDeleteEventMutation,
} = businessEventApi;
