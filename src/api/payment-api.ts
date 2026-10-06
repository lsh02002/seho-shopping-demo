import type { PaymentResponse } from "../types/types";
import api from "./axios-api";

export async function createGuestPayment(
  storeId: number,
  orderId: number,
  guestOrderToken: string,
): Promise<PaymentResponse> {
  const response = await api.post<PaymentResponse>(
    `/storefront/stores/${storeId}/payments/orders/${orderId}`,
    null,
    {
      headers: {
        guestOrderToken,
      },
    },
  );

  return response.data;
}

export async function completeGuestPayment(
  storeId: number,
  paymentId: number,
  guestOrderToken: string,
): Promise<PaymentResponse> {
  const response = await api.patch<PaymentResponse>(
    `/storefront/stores/${storeId}/payments/${paymentId}/complete`,
    null,
    {
      headers: {
        guestOrderToken,
      },
    },
  );

  return response.data;
}
