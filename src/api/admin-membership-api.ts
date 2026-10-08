import type { AdminCustomerResponse } from "../types/types";
import api from "./axios-api";

export async function getCustomersByStore(storeId: number) {
  const response = await api.get<AdminCustomerResponse[]>(
    `/admin/store/${storeId}/customers`,
  );

  return response.data;
}
