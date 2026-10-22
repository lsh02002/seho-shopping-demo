import api from "./axios-api";
import type { PublicStorefrontPageResponse } from "../types/types";

export async function getPublicStorefrontPage(
  storeId: number,
  slug: string,
): Promise<PublicStorefrontPageResponse> {
  const response = await api.get<PublicStorefrontPageResponse>(
    `/storefront/stores/${storeId}/pages/${slug}`,
  );

  return response.data;
}
