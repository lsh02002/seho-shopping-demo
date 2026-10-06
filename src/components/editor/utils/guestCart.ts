const GUEST_CART_TOKEN_PREFIX = "seho-guest-cart-token";

function getStorageKey(storeId: number) {
  return `${GUEST_CART_TOKEN_PREFIX}:${storeId}`;
}

export function getGuestCartToken(storeId: number) {
  return localStorage.getItem(getStorageKey(storeId));
}

export function saveGuestCartToken(storeId: number, guestToken: string) {
  localStorage.setItem(getStorageKey(storeId), guestToken);
}

export function removeGuestCartToken(storeId: number) {
  localStorage.removeItem(getStorageKey(storeId));
}