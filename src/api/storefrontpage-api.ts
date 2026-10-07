import api from "./axios-api";
import type {
  CreateStorefrontPageRequest,
  LayoutComponent,
  PublicStorefrontPageResponse,
  StorefrontPage,
  StorefrontPageVersionResponse,
} from "../types/types";
import { serializeStorefrontContent } from "./storefrontcontent-api";

export async function createPageVersion(
  storeId: number,
  pageId: number,
  components: LayoutComponent[],
): Promise<StorefrontPageVersionResponse> {
  const response = await api.post<StorefrontPageVersionResponse>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions`,
    {
      contentJson: serializeStorefrontContent(components),
    },
  );

  return response.data;
}

export async function getPageVersions(
  storeId: number,
  pageId: number,
): Promise<StorefrontPageVersionResponse[]> {
  const response = await api.get<StorefrontPageVersionResponse[]>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions`,
  );

  return response.data;
}

export async function getPageVersion(
  storeId: number,
  pageId: number,
  versionId: number,
): Promise<StorefrontPageVersionResponse> {
  const response = await api.get<StorefrontPageVersionResponse>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions/${versionId}`,
  );

  return response.data;
}

export async function savePageVersion(
  storeId: number,
  pageId: number,
  versionId: number,
  components: LayoutComponent[],
): Promise<StorefrontPageVersionResponse> {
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
): Promise<StorefrontPageVersionResponse> {
  const response = await api.post<StorefrontPageVersionResponse>(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions/${versionId}/publish`,
  );

  return response.data;
}

export async function deletePageVersion(
  storeId: number,
  pageId: number,
  versionId: number,
): Promise<void> {
  await api.delete(
    `/admin/stores/${storeId}/storefront/pages/${pageId}/versions/${versionId}`,
  );
}

export async function getPublicStorefrontPage(
  storeId: number,
  slug: string,
): Promise<PublicStorefrontPageResponse> {
  const response = await api.get<PublicStorefrontPageResponse>(
    `/storefront/stores/${storeId}/pages/${slug}`,
  );

  return response.data;
}

export async function createStorefrontPage(
  storeId: number,
  request: CreateStorefrontPageRequest,
): Promise<StorefrontPage> {
  const response = await api.post<StorefrontPage>(
    `/admin/stores/${storeId}/storefront/pages`,
    request,
  );

  return response.data;
}

export async function createStorefrontPageVersion(
  storeId: number,
  pageId: number,
  components: LayoutComponent[],
) {
  const response = await api.post<StorefrontPageVersionResponse>(
    `/admin/storefront/pages/${pageId}/versions`,
    {
      contentJson: serializeStorefrontContent(components),
    },
    {
      params: {
        storeId,
      },
    },
  );

  return response.data;
}

export async function getStorefrontPages(
  storeId: number,
): Promise<StorefrontPage[]> {
  const response = await api.get<StorefrontPage[]>(
    `/admin/stores/${storeId}/storefront/pages`,
  );

  return response.data;
}

export async function getStorefrontPage(storeId: number, pageId: number) {
  const response = await api.get(
    `/admin/stores/${storeId}/storefront/pages/${pageId}`,
  );

  return response.data;
}

export async function updateStorefrontPage(
  storeId: number,
  pageId: number,
  request: CreateStorefrontPageRequest,
) {
  const response = await api.put(
    `/admin/stores/${storeId}/storefront/pages/${pageId}`,
    request,
  );

  return response.data;
}

export async function deleteStorefrontPage(storeId: number, pageId: number) {
  await api.delete(`/admin/stores/${storeId}/storefront/pages/${pageId}`);
}
