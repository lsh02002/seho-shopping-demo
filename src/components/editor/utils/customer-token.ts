const ACCESS_TOKEN_KEY = "customerAccessToken";
const REFRESH_TOKEN_KEY = "customerRefreshToken";

export function getCustomerAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getCustomerRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function saveCustomerTokens(
  customerAccessToken: string,
  customerRefreshToken: string,
) {
  localStorage.setItem(ACCESS_TOKEN_KEY, customerAccessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, customerRefreshToken);
}

export function clearCustomerTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function hasCustomerToken() {
  return Boolean(getCustomerAccessToken());
}
