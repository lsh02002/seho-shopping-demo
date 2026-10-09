import type { SpringPage, AdminPaymentResponse } from "../types/types";
import api from "./axios-api";

export async function getAdminPayments(
  storeId: number,
  params: {
    page?: number;
    size?: number;
  } = {},
): Promise<SpringPage<AdminPaymentResponse>> {
  const response = await api.get<SpringPage<AdminPaymentResponse>>(
    `/admin/stores/${storeId}/payments`,
    { params },
  );

  return response.data;
}
