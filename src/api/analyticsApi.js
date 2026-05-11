import { apiSlice } from "./apiSlice";

export const analyticsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getGlobalOverview: builder.query({
      query: () => "/analytics/overview",
    }),
    getClientOverview: builder.query({
      query: (businessId) => `/analytics/clients/${businessId}/overview`,
    }),
    getRevenueTrend: builder.query({
      query: (params) => ({
        url: "/analytics/revenue/trend",
        params,
      }),
    }),
    getEngagementSummary: builder.query({
      query: () => "/analytics/engagement/summary",
    }),
    getLifecycleFunnel: builder.query({
      query: () => "/analytics/funnel",
    }),
    getChurnRiskAlerts: builder.query({
      query: () => "/analytics/alerts/churn-risk",
    }),
    getRevenueBySegment: builder.query({
      query: () => "/analytics/revenue/by-segment",
    }),
  }),
});

export const {
  useGetGlobalOverviewQuery,
  useGetClientOverviewQuery,
  useGetRevenueTrendQuery,
  useGetEngagementSummaryQuery,
  useGetLifecycleFunnelQuery,
  useGetChurnRiskAlertsQuery,
  useGetRevenueBySegmentQuery,
} = analyticsApi;
