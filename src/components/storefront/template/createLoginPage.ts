import { parseStorefrontContent } from "../../../api/storefrontcontent-api";
import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../../api/storefrontpage-api";

import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createDefaultLoginTemplate } from "./loginTemplate";

export async function createOrGetLoginPage(
  storeId: number,
  componentRegistry: ComponentRegistry,
) {
  const pages = await getStorefrontPages(storeId);

  let page = pages.find((page) => page.pageType === "LOGIN");

  if (!page) {
    page = await createStorefrontPage(storeId, {
      name: "로그인 페이지",
      slug: "login",
      pageType: "LOGIN",
    });
  }

  if (confirm("기존 버전을 사용하시겠습니까?")) {
    const versions = await getPageVersions(storeId, page.id);

    const draft = versions
      .filter((version) => version.publishStatus === "DRAFT")
      .sort((a, b) => b.version - a.version)[0];

    if (draft) {
      return { page, version: draft };
    }

    const published = versions
      .filter((version) => version.publishStatus === "PUBLISHED")
      .sort((a, b) => b.version - a.version)[0];

    if (published) {
      const components = parseStorefrontContent(
        published.contentJson,
      ).components;

      const version = await createPageVersion(storeId, page.id, components);

      return { page, version };
    }
  }

  const components = createDefaultLoginTemplate(componentRegistry, storeId);

  const version = {
    id: -1,
    pageId: page.id,
    version: 0,
    contentJson: JSON.stringify(components),
    publishStatus: "DRAFT",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return { page, version };
}
