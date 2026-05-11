import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "../api/apiSlice";
import { cashierApi } from "../api/cashierApi";
import authReducer from "./authSlice";
import cartReducer from "./cartSlice";
import buyReducer from "./buySlice";
import positionsReducer from "./positionSlice";
import mapAutocompleteReducer from "./mapAutocomplete";
import mapReducer from "./mapSlice";
import uiReducer from "./uiSlice";

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    cart: cartReducer,
    buy: buyReducer,
    positions: positionsReducer,
    mapAutocomplete: mapAutocompleteReducer,
    map: mapReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
    [cashierApi.reducerPath]: cashierApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(apiSlice.middleware, cashierApi.middleware),
});
