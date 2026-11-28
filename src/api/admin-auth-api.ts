import api from "./axios-api";
import { saveAdminTokens } from "../components/editor/utils/admin-token";
import type { AdminLoginRequest } from "../types/types";

export async function adminLogin(request: AdminLoginRequest) {
  const response = await api.post("/admin/user/admin-login", request);

  const adminAccessToken = response.headers["adminaccesstoken"];
  const adminRefreshToken = response.headers["adminrefreshtoken"];

  if (!adminAccessToken || !adminRefreshToken) {
    throw new Error("로그인 토큰을 받지 못했습니다.");
  }

  saveAdminTokens(adminAccessToken, adminRefreshToken);

  return response.data;
}
