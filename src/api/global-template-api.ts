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

export interface PublishedSectionTemplate {
  id: number;
  name: string;
  components: LayoutComponent[];
}

export async function getPublishedSectionTemplate(
  storeId: number,
  templateId: number,
): Promise<PublishedSectionTemplate> {
  const { data } = await api.get<PublishedSectionTemplate>(
    `/stores/${storeId}/published-templates/sections/${templateId}`,
  );

  return data;
}
