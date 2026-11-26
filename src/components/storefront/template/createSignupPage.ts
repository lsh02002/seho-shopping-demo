import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../../api/admin-storefrontpage-api";

import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createDefaultSignupTemplate } from "./defaultSignupTemplate";

export async function createOrGetSignupPage(
  storeId: number,
  componentRegistry: ComponentRegistry,
) {
  const pages = await getStorefrontPages(storeId);

  let page = pages.find((page) => page.pageType === "SIGNUP");

  if (!page) {
    page = await createStorefrontPage(storeId, {
      name: "회원가입 페이지",
      slug: "signup",
      pageType: "SIGNUP",
    });
  }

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
    return { page, version: published };
  }

  const components = createDefaultSignupTemplate(componentRegistry, storeId);
  const version = await createPageVersion(storeId, page.id, components);

  return { page, version };
}
