import type { AdminPaymentListResponse } from "../types/types";
import api from "./axios-api";

export async function getAdminPayments(
  storeId: number,
): Promise<AdminPaymentListResponse> {
  const response = await api.get<AdminPaymentListResponse>(
    `/admin/stores/${storeId}/payments`,
  );

  console.log(response.data);

  return response.data;
}
