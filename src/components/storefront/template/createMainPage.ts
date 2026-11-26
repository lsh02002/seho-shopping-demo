import {
  createStorefrontPage,
  getStorefrontPages,
  getPageVersions,
  createPageVersion,
} from "../../../api/admin-storefrontpage-api";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createDefaultHomeTemplate } from "./defaultHomeTemplate";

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

  const versions = await getPageVersions(storeId, page.id);

  const draft = versions
    .filter((version) => version.publishStatus === "DRAFT")
    .sort((a, b) => b.version - a.version)[0];

  if (draft) {
    return {
      page,
      version: draft,
    };
  }

  const published = versions
    .filter((version) => version.publishStatus === "PUBLISHED")
    .sort((a, b) => b.version - a.version)[0];

  if (published) {
    return {
      page,
      version: published,
    };
  }

  const components = createDefaultHomeTemplate(componentRegistry, storeId);
  const version = await createPageVersion(storeId, page.id, components);
  return {
    page,
    version,
  };
}
