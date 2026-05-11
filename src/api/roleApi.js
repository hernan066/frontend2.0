import { apiSlice } from "./apiSlice";

export const roleApi = apiSlice.injectEndpoints({
  keepUnusedDataFor: 60,
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  tagTypes: ["roles"],

  endpoints: (builder) => ({
    getPermissions: builder.query({
      query: () => "/roles/permissions",
      keepUnusedDataFor: 300, // Cache for 5 minutes
    }),

    getRoles: builder.query({
      query: () => "/roles",
      extraOptions: { maxRetries: 5 },
      providesTags: ["roles"],
    }),

    getRole: builder.query({
      query: (id) => `/roles/${id}`,
      extraOptions: { maxRetries: 3 },
      providesTags: ["roles"],
    }),

    postRole: builder.mutation({
      query: (newRoles) => ({
        url: "/roles",
        method: "post",
        body: newRoles,
      }),
      invalidatesTags: ["roles"],
      extraOptions: { maxRetries: 0 },
    }),

    putRole: builder.mutation({
      query: ({ id, ...editRoles }) => ({
        url: `/roles/${id}`,
        method: "put",
        body: editRoles,
      }),
      invalidatesTags: ["roles"],
      extraOptions: { maxRetries: 0 },
    }),

    deleteRole: builder.mutation({
      query: (id) => ({
        url: `/roles/${id}`,
        method: "delete",
      }),
      invalidatesTags: ["roles"],
      extraOptions: { maxRetries: 0 },
    }),
  }),
});

export const {
  useGetPermissionsQuery,
  useGetRolesQuery,
  useGetRoleQuery,
  usePostRoleMutation,
  usePutRoleMutation,
  useDeleteRoleMutation,
} = roleApi;
