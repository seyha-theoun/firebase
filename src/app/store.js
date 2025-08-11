// src/app/store.js
import { configureStore } from "@reduxjs/toolkit";
import { carApi } from "../features/carApi";

export const store = configureStore({
  reducer: {
    [carApi.reducerPath]: carApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(carApi.middleware),
});
