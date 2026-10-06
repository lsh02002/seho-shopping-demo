import type { GuestOrderRequest, OrderResponse } from "../types/types";
import api from "./axios-api";

export async function createGuestOrder(
  storeId: number,
  guestToken: string,
  request: GuestOrderRequest,
): Promise<OrderResponse> {
  const response = await api.post<OrderResponse>(
    `/storefront/stores/${storeId}/orders`,
    request,
    {
      headers: {
        guestToken,
      },
    },
  );

  return response.data;
}

export async function getGuestOrder(
  storeId: number,
  orderId: number,
  guestOrderToken: string,
): Promise<OrderResponse> {
  const response = await api.get<OrderResponse>(
    `/storefront/stores/${storeId}/orders/${orderId}`,
    {
      headers: {
        guestOrderToken,
      },
    },
  );

  return response.data;
}

export async function cancelGuestOrder(
  storeId: number,
  orderId: number,
  guestOrderToken: string,
): Promise<OrderResponse> {
  const response = await api.patch<OrderResponse>(
    `/storefront/stores/${storeId}/orders/${orderId}/cancel`,
    null,
    {
      headers: {
        guestOrderToken,
      },
    },
  );

  return response.data;
}
