import api from "./axios-api";
import type { StorefrontProduct, StorefrontProductSort } from "../types/types";

export async function getStorefrontProducts(
  storeId: number,
  options?: {
    categoryId?: number | null;
    sort?: StorefrontProductSort;
    limit?: number;
    showSoldOut?: boolean;
  },
): Promise<StorefrontProduct[]> {
  const response = await api.get<StorefrontProduct[]>(
    `/storefront/stores/${storeId}/products`,
    {
      params: {
        categoryId: options?.categoryId ?? undefined,
        sort: options?.sort ?? "LATEST",
        limit: options?.limit ?? 8,
        showSoldOut: options?.showSoldOut ?? true,
      },
    },
  );

  return response.data;
}

export async function getStorefrontProduct(storeId: number, slug: string) {
  const response = await api.get<StorefrontProduct>(
    `/storefront/stores/${storeId}/products/slug/${slug}`,
  );
  return response.data;
}
