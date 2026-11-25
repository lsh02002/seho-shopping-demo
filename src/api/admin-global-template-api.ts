import api from "./axios-api";
import type { LayoutComponent } from "../types/types";
import type {
  GlobalTemplate,
  GlobalTemplateType,
  StoreTemplateSettings,
} from "../types/globalTemplateType";
import { serializeStorefrontContent } from "./storefrontcontent-api";

export async function getGlobalTemplates(
  storeId: number,
): Promise<GlobalTemplate[]> {
  const { data } = await api.get<GlobalTemplate[]>(
    `/admin/stores/${storeId}/global-templates`,
  );
  return data;
}

export async function getGlobalTemplate(
  storeId: number,
  templateId: number,
): Promise<GlobalTemplate> {
  const { data } = await api.get<GlobalTemplate>(
    `/admin/stores/${storeId}/global-templates/${templateId}`,
  );

  return data;
}

export async function createGlobalTemplate(
  storeId: number,
  name: string,
  type: GlobalTemplateType,
): Promise<GlobalTemplate> {
  const { data } = await api.post<GlobalTemplate>(
    `/admin/stores/${storeId}/global-templates`,
    {
      name,
      type,
    },
  );
  return data;
}

export async function saveGlobalTemplate(
  storeId: number,
  templateId: number,
  components: LayoutComponent[],
  expectedVersion: number,
): Promise<GlobalTemplate> {
  const { data } = await api.put<GlobalTemplate>(
    `/admin/stores/${storeId}/global-templates/${templateId}`,
    {
      contentJson: serializeStorefrontContent(components),
      expectedVersion,
    },
  );

  return data;
}

export async function publishGlobalTemplate(
  storeId: number,
  templateId: number,
): Promise<GlobalTemplate> {
  const { data } = await api.post<GlobalTemplate>(
    `/admin/stores/${storeId}/global-templates/${templateId}/publish`,
  );
  return data;
}

export async function getStoreTemplateSettings(
  storeId: number,
): Promise<StoreTemplateSettings> {
  const { data } = await api.get<StoreTemplateSettings>(
    `/admin/stores/${storeId}/template-settings`,
  );

  return data;
}

export async function saveStoreTemplateSettings(
  storeId: number,
  settings: StoreTemplateSettings,
): Promise<void> {
  await api.put(`/admin/stores/${storeId}/template-settings`, settings);
}
