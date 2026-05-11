import { apiSlice } from "./apiSlice";

export const businessEntityApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getBusinessEntities: builder.query({
      query: (params) => ({
        url: "/business-entities",
        params,
      }),
      providesTags: ["BusinessEntities"],
    }),
    getBusinessEntityById: builder.query({
      query: (id) => `/business-entities/${id}`,
      providesTags: ["BusinessEntities"],
    }),
    getPublicBusinessEntityById: builder.query({
      query: (id) => `/public/business-entities/${id}`,
      providesTags: ["BusinessEntities"],
    }),
    digitalJoin: builder.mutation({
      query: (body) => ({
        url: "/public/business-entities/join",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BusinessEntities"],
    }),
    createBusinessEntity: builder.mutation({
      query: (body) => ({
        url: "/business-entities",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BusinessEntities"],
    }),
    updateBusinessEntity: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `/business-entities/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["BusinessEntities"],
    }),
    updateLifecycle: builder.mutation({
      query: ({ id, lifecycleStage }) => ({
        url: `/business-entities/${id}/lifecycle`,
        method: "PATCH",
        body: { lifecycleStage },
      }),
      invalidatesTags: ["BusinessEntities"],
    }),
    toggleEntityState: builder.mutation({
      query: ({ id, state }) => ({
        url: `/business-entities/${id}/state`,
        method: "PATCH",
        body: { state },
      }),
      invalidatesTags: ["BusinessEntities"],
    }),
    convertToClient: builder.mutation({
      query: ({ id, clientData }) => ({
        url: `/business-entities/${id}/convert-to-client`,
        method: "POST",
        body: clientData,
      }),
      invalidatesTags: ["BusinessEntities", "clients"],
    }),
  }),
});

export const {
  useGetBusinessEntitiesQuery,
  useGetBusinessEntityByIdQuery,
  useGetPublicBusinessEntityByIdQuery,
  useDigitalJoinMutation,
  useCreateBusinessEntityMutation,
  useUpdateBusinessEntityMutation,
  useUpdateLifecycleMutation,
  useToggleEntityStateMutation,
  useConvertToClientMutation,
} = businessEntityApi;
