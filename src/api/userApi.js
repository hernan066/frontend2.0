import { apiSlice } from "./apiSlice";

export const userApi = apiSlice.injectEndpoints({
  keepUnusedDataFor: 60,
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  tagTypes: ["users"],

  endpoints: (builder) => ({
    getUsers: builder.query({
      query: () => "/user",
      extraOptions: { maxRetries: 5 },
      providesTags: ["users"],
    }),

    getUser: builder.query({
      query: (id) => `/user/${id}`,
      extraOptions: { maxRetries: 3 },
      providesTags: ["users"],
    }),

    postUser: builder.mutation({
      query: (items) => ({
        url: "/user",
        method: "post",
        body: items,
      }),
      invalidatesTags: ["users"],
      extraOptions: { maxRetries: 0 },
    }),

    putUser: builder.mutation({
      query: ({ id, ...items }) => ({
        url: `/user/${id}`,
        method: "put",
        body: items,
      }),
      invalidatesTags: ["users"],
      extraOptions: { maxRetries: 0 },
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/user/${id}`,
        method: "delete",
      }),
      invalidatesTags: ["users"],
      extraOptions: { maxRetries: 0 },
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserQuery,
  usePostUserMutation,
  usePutUserMutation,
  useDeleteUserMutation,
} = userApi;
