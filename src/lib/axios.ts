import axios from "axios";

// Shared axios instance for client-side API calls; paths are relative to /api (e.g. "/auth/sign-in").
export const api = axios.create({ baseURL: "/api" });
