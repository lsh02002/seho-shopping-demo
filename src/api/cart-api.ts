import api from "./axios-api";
import type {
  CartItemResponse,
  GuestCartResponse,
  CartResponse,
} from "../types/types";

export interface AddGuestCartItemRequest {
  variantId: number;
  quantity: number;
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
