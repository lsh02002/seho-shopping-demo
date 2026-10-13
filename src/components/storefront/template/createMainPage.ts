import {
  createStorefrontPage,
  getStorefrontPages,
  getPageVersions,
  createPageVersion,
} from "../../../api/storefrontpage-api";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { parseStorefrontContent } from "../../../api/storefrontcontent-api";
import { createDefaultHomeTemplate } from "./homeTemplate";

export async function createOrGetHomePage(
  storeId: number,
  componentRegistry: ComponentRegistry,
) {
  const pages = await getStorefrontPages(storeId);

  let page = pages.find((page) => page.pageType === "HOME");

  if (!page) {
    page = await createStorefrontPage(storeId, {
      name: "메인 페이지",
      slug: "home",
      pageType: "HOME",
    });
  }

  if (confirm("기존 버전을 사용하시겠습니까?")) {
    const versions = await getPageVersions(storeId, page.id);

    const draftVersion = versions
      .filter((version) => version.publishStatus === "DRAFT")
      .sort((a, b) => b.version - a.version)[0];

    if (draftVersion) {
      const content = parseStorefrontContent(draftVersion.contentJson);

      if (content.components.length > 0) {
        return {
          page,
          version: draftVersion,
        };
      }

      const components = createDefaultHomeTemplate(componentRegistry, storeId);
      const version = await createPageVersion(storeId, page.id, components);

      return {
        page,
        version,
      };
    }

    const publishedVersion = versions
      .filter((version) => version.publishStatus === "PUBLISHED")
      .sort((a, b) => b.version - a.version)[0];

    if (publishedVersion) {
      const content = parseStorefrontContent(publishedVersion.contentJson);

      const version = await createPageVersion(
        storeId,
        page.id,
        content.components,
      );

      return {
        page,
        version,
      };
    }
  }

  const defaultComponents = createDefaultHomeTemplate(
    componentRegistry,
    storeId,
  );

  const version = await createPageVersion(storeId, page.id, defaultComponents);

  return {
    page,
    version,
  };
}
