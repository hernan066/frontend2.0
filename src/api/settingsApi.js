import { apiSlice } from './apiSlice';

export const settingsApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getSettings: builder.query({
			query: () => '/settings',
			providesTags: ['Settings'],
		}),

		updateKpiConfig: builder.mutation({
			query: (kpiConfig) => ({
				url: '/settings/kpi',
				method: 'PUT',
				body: { kpiConfig },
			}),
			invalidatesTags: ['Settings', 'BusinessEntities'],
		}),
	}),
});

export const { useGetSettingsQuery, useUpdateKpiConfigMutation } = settingsApi;
