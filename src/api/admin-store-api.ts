import type { StoreResponse } from "../types/types";
import api from "./axios-api";

export async function getAdminStores(): Promise<StoreResponse[]> {
  const response = await api.get<StoreResponse[]>(`/admin/stores`);

  return response.data;
}
