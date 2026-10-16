import type {
  OrderRequest,
  OrderResponse,
  ShipmentResponse,
} from "../types/types";
import api from "./axios-api";

export async function createOrder(
  storeId: number,
  request: OrderRequest,
): Promise<OrderResponse> {
  const response = await api.post<OrderResponse>(
    `/customer/stores/${storeId}/orders`,
    request,
  );

  return response.data;
}

export async function getOrders(storeId: number): Promise<OrderResponse[]> {
  const response = await api.get<OrderResponse[]>(
    `/customer/stores/${storeId}/orders`,
  );

  return response.data;
}

export async function getOrder(
  storeId: number,
  orderId: number,
): Promise<OrderResponse> {
  const response = await api.get<OrderResponse>(
    `/customer/stores/${storeId}/orders/${orderId}`,
  );

  return response.data;
}

export async function cancelOrder(
  storeId: number,
  orderId: number,
): Promise<OrderResponse> {
  const response = await api.patch<OrderResponse>(
    `/customer/stores/${storeId}/orders/${orderId}/cancel`,
  );

  return response.data;
}

export async function getOrderShipment(
  storeId: number,
  orderId: number,
): Promise<ShipmentResponse> {
  const response = await api.get<ShipmentResponse>(
    `/customer/stores/${storeId}/orders/${orderId}/shipment`,
  );

  return response.data;
}

export async function createGuestOrder(
  storeId: number,
  guestToken: string,
  request: OrderRequest,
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
