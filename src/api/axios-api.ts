import { mockAdapter } from "../mocks/mockAdapter";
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
import { API_BASE_URL } from "./base_url";
import { toast } from "react-toastify";

const DEBUG = false;

type ToastType = "success" | "error" | "info" | "warning";

export const showToast = (
  message: string,
  type: ToastType,
  toastId: string,
) => {
  if (!toast.isActive(toastId)) {
    toast[type](message, { toastId });
  }
};

// const api = axios.create({
//   baseURL: API_BASE_URL,
//   ...(import.meta.env.VITE_USE_MOCK_API === "true"
//     ? { adapter: mockAdapter }
//     : {}),
// });

const api = axios.create({ baseURL: API_BASE_URL, adapter: mockAdapter });

api.interceptors.request.use((config) => {
  const adminAccessToken = getAdminAccessToken();
  const adminRefreshToken = getAdminRefreshToken();

  const customerAccessToken = getCustomerAccessToken();
  const customerRefreshToken = getCustomerRefreshToken();

  if (adminAccessToken) {
    config.headers.adminAccessToken = adminAccessToken;
  }
  if (customerAccessToken) {
    config.headers.customerAccessToken = customerAccessToken;
  }

  if (adminRefreshToken) {
    config.headers.adminRefreshToken = adminRefreshToken;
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
  (error) => {
    if (error.response?.data?.detailMessage) {
      const toastId = `api-error-${error.response?.status}`;
      let type: ToastType = "warning";

      if (error.response?.status === 500) {
        type = "error";
      }

      const request = error.response.data.request;

      const requestMessage =
        request !== null &&
        request !== undefined &&
        String(request).trim() !== "" &&
        !isNaN(Number(request))
          ? " id: " + request
          : "";

      showToast(
        error.response.data.detailMessage + requestMessage,
        type,
        toastId,
      );
    }

    if (DEBUG) {
      console.error("⚠️ Axios Error:", error);
    }

    return Promise.reject(error);
  },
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
