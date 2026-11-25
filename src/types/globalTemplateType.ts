import type { LayoutComponent } from "./types";

export type GlobalTemplateType = "HEADER" | "FOOTER" | "SECTION";

export interface GlobalTemplate {
  id: number;
  storeId: number;
  name: string;
  type: GlobalTemplateType;
  contentJson: string;
  publishedContentJson: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface StoreTemplateSettings {
  headerTemplateId: number | null;
  footerTemplateId: number | null;
}

export interface SectionReference {
  instanceId: string;
  templateId: number;
  order: number;
}

// 페이지의 기존 components 필드는 그대로 유지
export interface PageTemplateBindings {
  sectionReferences: SectionReference[];
}

export type PageContentNode =
  | {
      kind: "COMPONENT";
      instanceId: string;
      component: LayoutComponent;
    }
  | {
      kind: "GLOBAL_SECTION";
      instanceId: string;
      templateId: number;
    };

export type EditorTarget =
  | {
      mode: "PAGE";
      pageId: number;
      versionId: number;
    }
  | {
      mode: "TEMPLATE";
      templateId: number;
      templateType: GlobalTemplateType;
    };
