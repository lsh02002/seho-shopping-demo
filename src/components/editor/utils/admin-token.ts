const ACCESS_TOKEN_KEY = "adminAccessToken";
const REFRESH_TOKEN_KEY = "adminRefreshToken";

export function getAdminAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getAdminRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function saveAdminTokens(
  adminAccessToken: string,
  adminRefreshToken: string,
) {
  localStorage.setItem(ACCESS_TOKEN_KEY, adminAccessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, adminRefreshToken);
}

export function clearAdminTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function hasAdminToken() {
  return Boolean(getAdminAccessToken());
}
