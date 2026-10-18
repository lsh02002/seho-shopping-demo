import type { StoreResponse } from "../types/types";
import api from "./axios-api";

export async function getPublicStores(): Promise<StoreResponse[]> {
  const response = await api.get<StoreResponse[]>(`/storefront/stores/public`);

  return response.data;
}
