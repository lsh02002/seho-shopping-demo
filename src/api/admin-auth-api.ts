import api from "./axios-api";
import { saveAdminTokens } from "../components/editor/utils/admin-token";

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export async function adminLogin(request: AdminLoginRequest) {
  const response = await api.post("/user/admin-login", request);

  const accessToken = response.headers["accesstoken"];
  const refreshToken = response.headers["refreshtoken"];

  if (!accessToken || !refreshToken) {
    throw new Error("로그인 토큰을 받지 못했습니다.");
  }

  saveAdminTokens(accessToken, refreshToken);

  return response.data;
}
