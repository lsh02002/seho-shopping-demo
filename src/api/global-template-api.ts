import api from "./axios-api";
import type { LayoutComponent } from "../types/types";

export interface PublishedStoreTemplates {
  header: LayoutComponent[];
  footer: LayoutComponent[];
}

export async function getPublishedStoreTemplates(
  storeId: number,
): Promise<PublishedStoreTemplates> {
  const { data } = await api.get<PublishedStoreTemplates>(
    `/stores/${storeId}/published-templates`,
  );

  return data;
}
