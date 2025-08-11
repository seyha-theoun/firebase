// src/features/carApi.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const carApi = createApi({
  reducerPath: "carApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://car-nextjs-api.cheatdev.online/",
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("access_token");
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getCars: builder.query({
      query: () => "cars", // now matches your new `/cars` endpoint
    }),
    getCarById: builder.query({
      query: (id) => `cars/${id}`,
    }),
  }),
});

export const { useGetCarsQuery, useGetCarByIdQuery } = carApi;
