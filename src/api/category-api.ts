import type { StorefrontCategory } from "../types/types";
import api from "./axios-api";

export async function getStorefrontCategories(
  storeId: number,
): Promise<StorefrontCategory[]> {
  const response = await api.get<StorefrontCategory[]>(
    `/storefront/stores/${storeId}/categories`,
  );

  return response.data;
}
