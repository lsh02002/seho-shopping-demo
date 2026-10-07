import api from "./axios-api";
import type {
  StorefrontPageVersion,
  LayoutComponent,
  StorefrontPageVersionResponse,
  PublicStorefrontPageResponse,
  StorefrontPage,
} from "../types/types";
import { serializeStorefrontContent } from "./storefrontcontent-api";

export async function getPageVersion(
  storeId: number,
  pageId: number,
  versionId: number,
) {
  const response = await api.get<StorefrontPageVersion>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions/${versionId}`,
  );

  return response.data;
}

export async function savePageVersion(
  storeId: number,
  pageId: number,
  versionId: number,
  components: LayoutComponent[],
) {
  const response = await api.put<StorefrontPageVersionResponse>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions/${versionId}`,
    {
      contentJson: serializeStorefrontContent(components),
    },
  );

  return response.data;
}

export async function publishPageVersion(
  storeId: number,
  pageId: number,
  versionId: number,
) {
  const response = await api.post<StorefrontPageVersion>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions/${versionId}/publish`,
  );

  return response.data;
}

export async function getPublicStorefrontPage(storeId: number, slug: string) {
  const response = await api.get<PublicStorefrontPageResponse>(
    `/storefront/stores/${storeId}/pages/${slug}`,
  );

  return response.data;
}

export async function getStorefrontPage(storeId: number, pageId: number) {
  const response = await api.get<StorefrontPage>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}`,
  );

  return response.data;
}
