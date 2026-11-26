import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../../api/admin-storefrontpage-api";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createDefaultMypageTemplate } from "./defaultMypageTemplate";

export async function createOrGetMypagePage(
  storeId: number,
  componentRegistry: ComponentRegistry,
) {
  const pages = await getStorefrontPages(storeId);

  let page = pages.find((page) => page.pageType === "MYPAGE");

  if (!page) {
    page = await createStorefrontPage(storeId, {
      name: "마이페이지",
      slug: "mypage",
      pageType: "MYPAGE",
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

  const components = createDefaultMypageTemplate(componentRegistry, storeId);
  const version = await createPageVersion(storeId, page.id, components);

  return {
    page,
    version,
  };
}
