import axios from "axios";
import {
  getAdminAccessToken,
  getAdminRefreshToken,
  saveAdminTokens,
} from "../components/editor/utils/admin-token";
import {
  getCustomerAccessToken,
  getCustomerRefreshToken,
  saveCustomerTokens,
} from "../components/editor/utils/customer-token";
import { BASE_URL } from "./base_url";

export const API_BASE_URL = BASE_URL ?? "http://localhost:8090";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const accessToken = getAdminAccessToken();
  const refreshToken = getAdminRefreshToken();

  const customerAccessToken = getCustomerAccessToken();
  const customerRefreshToken = getCustomerRefreshToken();

  if (accessToken) {
    config.headers.accessToken = accessToken;
  }
  if (customerAccessToken) {
    config.headers.customerAccessToken = customerAccessToken;
  }

  if (refreshToken) {
    config.headers.refreshToken = refreshToken;
  }
  if (customerRefreshToken) {
    config.headers.customerRefreshToken = customerRefreshToken;
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    const newAccessToken = response.headers["accesstoken"];
    const newCustomerAccessToken = response.headers["customeraccesstoken"];

    if (newAccessToken) {
      const refreshToken = getAdminRefreshToken();

      if (refreshToken) {
        saveAdminTokens(newAccessToken, refreshToken);
      }
    }

    if (newCustomerAccessToken) {
      const customerRefreshToken = getCustomerRefreshToken();

      if (customerRefreshToken) {
        saveCustomerTokens(newCustomerAccessToken, customerRefreshToken);
      }
    }
    return response;
  },
  (error) => Promise.reject(error),
);

export async function request<T>(
  url: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  data?: unknown,
): Promise<T> {
  const response = await api.request<T>({
    url,
    method,
    data,
  });

  return response.data;
}

export default api;
