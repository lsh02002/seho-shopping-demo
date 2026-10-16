import type {
  AdminCustomerResponse,
  AdminTenantResponse,
} from "../types/types";
import api from "./axios-api";

export async function getCustomersByStore(storeId: number) {
  const response = await api.get<AdminCustomerResponse[]>(
    `/admin/stores/${storeId}/customers`,
  );

  return response.data;
}

export async function getTenantsByStore(storeId: number) {
  const response = await api.get<AdminTenantResponse[]>(
    `/admin/tenants/stores/${storeId}`,
  );

  return response.data;
}
