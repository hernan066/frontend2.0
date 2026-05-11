import { apiSlice } from "./apiSlice";

export const categoryApi = apiSlice.injectEndpoints({
  keepUnusedDataFor: 60,
  refetchOnMountOrArgChange: true,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  tagTypes: ["categories"],

  endpoints: (builder) => ({
    getCategories: builder.query({
      query: () => "/categories",
      extraOptions: { maxRetries: 5 },
      providesTags: ["categories"],
    }),

    getCategory: builder.query({
      query: (id) => `/categories/${id}`,
      extraOptions: { maxRetries: 3 },
      providesTags: ["categories"],
    }),

    postCategory: builder.mutation({
      query: (items) => ({
        url: "/categories",
        method: "post",
        body: items,
      }),
      invalidatesTags: ["categories"],
      extraOptions: { maxRetries: 0 },
    }),

    putCategory: builder.mutation({
      query: ({ id, ...items }) => ({
        url: `/categories/${id}`,
        method: "put",
        body: items,
      }),
      invalidatesTags: ["categories"],
      extraOptions: { maxRetries: 0 },
    }),

    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `/categories/${id}`,
        method: "delete",
      }),
      invalidatesTags: ["categories"],
      extraOptions: { maxRetries: 0 },
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetCategoryQuery,
  usePostCategoryMutation,
  usePutCategoryMutation,
  useDeleteCategoryMutation,
} = categoryApi;
