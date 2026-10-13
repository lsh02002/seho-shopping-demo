import api from "./axios-api";
import type { CustomerLoginRequest } from "../types/types";
import { saveCustomerTokens } from "../components/editor/utils/customer-token";

export async function customerLogin(request: CustomerLoginRequest) {
  const response = await api.post(`/customer/store/${request.storeId}/customer-login`, request);

  const accessToken = response.headers["customeraccesstoken"];
  const refreshToken = response.headers["customerrefreshtoken"];

  if (!accessToken || !refreshToken) {
    throw new Error("로그인 토큰을 받지 못했습니다.");
  }

  saveCustomerTokens(accessToken, refreshToken);

  return response.data;
}

export async function getCustomerMe(storeId: number) {
  const response = await api.get(`/customer/store/${storeId}/me`);
  
  return response.data;
}