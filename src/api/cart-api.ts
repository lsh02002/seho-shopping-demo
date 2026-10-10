import api from "./axios-api";
import type {
  CartItemResponse,
  GuestCartResponse,
  CartResponse,
  CartAddRequest,
  AddGuestCartItemRequest,
} from "../types/types";

export async function createCartItem(
  request: CartAddRequest,
): Promise<CartResponse> {
  const response = await api.post<CartResponse>(
    `/customer/cart/create`,
    request,
  );

  return response.data;
}

export async function getCart(): Promise<CartResponse> {
  const response = await api.get<CartResponse>(`/customer/cart`);

  return response.data;
}

export async function changeCartItemQuantity(
  itemId: number,
  quantity: number,
): Promise<CartItemResponse> {  
  const response = await api.patch<CartItemResponse>(
    `/customer/cart/items/${itemId}`,
    {
      quantity,
    },
  );

  return response.data;
}

export async function deleteCartItem(itemId: number): Promise<void> {
  await api.delete(`/customer/cart/items/${itemId}`);
}

export async function createGuestCart(
  storeId: number,
): Promise<GuestCartResponse> {
  const response = await api.post<GuestCartResponse>(
    `/storefront/stores/${storeId}/cart`,
  );

  return response.data;
}

export async function addGuestCartItem(
  storeId: number,
  guestToken: string,
  request: AddGuestCartItemRequest,
): Promise<CartItemResponse> {
  const response = await api.post<CartItemResponse>(
    `/storefront/stores/${storeId}/cart/items`,
    request,
    {
      headers: {
        guestToken,
      },
    },
  );

  return response.data;
}

const GUEST_CART_TOKEN_PREFIX = "seho-guest-cart-token";

export function getGuestCartToken(storeId: number): string | null {
  return localStorage.getItem(`${GUEST_CART_TOKEN_PREFIX}:${storeId}`);
}

export function removeGuestCartToken(storeId: number): void {
  localStorage.removeItem(`${GUEST_CART_TOKEN_PREFIX}:${storeId}`);
}

export async function getGuestCart(
  storeId: number,
  guestToken: string,
): Promise<CartResponse> {
  const response = await api.get<CartResponse>(
    `/storefront/stores/${storeId}/cart`,
    {
      headers: {
        guestToken,
      },
    },
  );

  return response.data;
}

export async function changeGuestCartItemQuantity(
  storeId: number,
  guestToken: string,
  itemId: number,
  quantity: number,
): Promise<CartItemResponse> {
  const response = await api.patch<CartItemResponse>(
    `/storefront/stores/${storeId}/cart/items/${itemId}`,
    {
      quantity,
    },
    {
      headers: {
        guestToken,
      },
    },
  );

  return response.data;
}

export async function deleteGuestCartItem(
  storeId: number,
  guestToken: string,
  itemId: number,
): Promise<void> {
  await api.delete(`/storefront/stores/${storeId}/cart/items/${itemId}`, {
    headers: {
      guestToken,
    },
  });
}
