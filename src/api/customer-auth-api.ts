import api from "./axios-api";
import type {
  CustomerLoginRequest,
  CustomerSignupRequest,
} from "../types/types";
import { saveCustomerTokens } from "../components/editor/utils/customer-token";

export async function customerLogin(
  storeId: number,
  request: CustomerLoginRequest,
) {
  const response = await api.post(
    `/customer/stores/${storeId}/customer-login`,
    request,
  );

  const customerAccessToken = response.headers["customeraccesstoken"];
  const customerRefreshToken = response.headers["customerrefreshtoken"];

  if (!customerAccessToken || !customerRefreshToken) {
    throw new Error("로그인 토큰을 받지 못했습니다.");
  }

  saveCustomerTokens(customerAccessToken, customerRefreshToken);

  return response.data;
}

export async function customerSignup(
  storeId: number,
  request: CustomerSignupRequest,
) {
  const response = await api.post(
    `/customer/stores/${storeId}/signup`,
    request,
  );

  return response.data;
}

export async function getCustomerMe(storeId: number) {
  const response = await api.get(`/customer/stores/${storeId}/me`);

  return response.data;
}
