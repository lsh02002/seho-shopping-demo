import api from "./axios-api";
import type { StorefrontProduct } from "../types/types";

export async function getStorefrontProducts(storeId: number) {
  const response = await api.get<StorefrontProduct[]>(
    `/storefront/stores/${storeId}/products`,
  );
  return response.data;
}

export async function getStorefrontProduct(storeId: number, slug: string) {
  const response = await api.get<StorefrontProduct>(
    `/storefront/stores/${storeId}/products/slug/${slug}`,
  );
  return response.data;
}
