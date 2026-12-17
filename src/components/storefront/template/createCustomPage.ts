import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../../api/admin-storefrontpage-api";

import { createDefaultCustomPageTemplate } from "./defaultCustomPageTemplate";

export async function createOrGetCustomPage(
  storeId: number,
  name: string,
  slug: string,
) {
  const pages = await getStorefrontPages(storeId);

  let page = pages.find(
    (page) => page.pageType === "CUSTOM" && page.slug === slug,
  );

  if (!page) {
    page = await createStorefrontPage(storeId, {
      name,
      slug,
      pageType: "CUSTOM",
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

  const components = createDefaultCustomPageTemplate();
  const version = await createPageVersion(storeId, page.id, components);

  return { page, version };
}
