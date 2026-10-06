const GUEST_ORDER_TOKEN_PREFIX = "seho-guest-order-token";

function getStorageKey(storeId: number, orderId: number) {
  return `${GUEST_ORDER_TOKEN_PREFIX}:${storeId}:${orderId}`;
}

export function getGuestOrderToken(storeId: number, orderId: number) {
  return sessionStorage.getItem(getStorageKey(storeId, orderId));
}

export function saveGuestOrderToken(
  storeId: number,
  orderId: number,
  guestOrderToken: string,
) {
  sessionStorage.setItem(getStorageKey(storeId, orderId), guestOrderToken);
}

export function removeGuestOrderToken(storeId: number, orderId: number) {
  sessionStorage.removeItem(getStorageKey(storeId, orderId));
}
