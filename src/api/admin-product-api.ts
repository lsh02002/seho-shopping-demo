import api from "./axios-api";
import { clearProductCacheByStore } from "./storefront-query-cache";

export async function getAdminProducts<T>(storeId: number): Promise<T[]> {
  const response = await api.get<T[]>(`/admin/stores/${storeId}/products`);

  return response.data;
}

export async function getAdminProduct<T>(
  storeId: number,
  productId: number,
): Promise<T> {
  const response = await api.get<T>(
    `/admin/stores/${storeId}/products/${productId}`,
  );

  return response.data;
}

export async function createAdminProduct<T>(
  storeId: number,
  request: unknown,
  files: File[] = [],
): Promise<T> {
  const formData = new FormData();

  formData.append(
    "request",
    new Blob([JSON.stringify(request)], { type: "application/json" }),
  );

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await api.post<T>(
    `/admin/stores/${storeId}/products`,
    formData,
  );

  clearProductCacheByStore(storeId);

  return response.data;
}

export async function updateAdminProduct<T>(
  storeId: number,
  productId: number,
  request: unknown,
  files: File[] = [],
): Promise<T> {
  const formData = new FormData();

  formData.append(
    "request",
    new Blob([JSON.stringify(request)], { type: "application/json" }),
  );

  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await api.put<T>(
    `/admin/stores/${storeId}/products/${productId}`,
    formData,
  );

  clearProductCacheByStore(storeId);

  return response.data;
}

export async function deleteAdminProduct(
  storeId: number,
  productId: number,
): Promise<void> {
  await api.delete(`/admin/stores/${storeId}/products/${productId}`);

  clearProductCacheByStore(storeId);
}
