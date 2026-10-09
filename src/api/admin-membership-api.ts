import type {
  AdminCustomerResponse,
  AdminTenantResponse,
} from "../types/types";
import api from "./axios-api";

export async function getCustomersByStore(storeId: number) {
  const response = await api.get<AdminCustomerResponse[]>(
    `/admin/store/${storeId}/customers`,
  );

  return response.data;
}

export async function getTenantsByStore(storeId: number) {
  const response = await api.get<AdminTenantResponse[]>(
    `/admin/tenants/store/${storeId}`,
  );

  return response.data;
}
