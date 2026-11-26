import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../../api/admin-storefrontpage-api";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import { createDefaultProductDetailTemplate } from "./defaultProductDetailTemplate";

export async function createOrGetProductDetailPage(
  storeId: number,
  componentRegistry: ComponentRegistry,
) {
  const pages = await getStorefrontPages(storeId);

  let page = pages.find((page) => page.pageType === "PRODUCT_DETAIL");

  if (!page) {
    page = await createStorefrontPage(storeId, {
      name: "상품 상세",
      slug: "product-detail",
      pageType: "PRODUCT_DETAIL",
    });
  }

  const versions = await getPageVersions(storeId, page.id);

  const draftVersion = versions
    .filter((version) => version.publishStatus === "DRAFT")
    .sort((a, b) => b.version - a.version)[0];

  if (draftVersion) {
    return {
      page,
      version: draftVersion,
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

  const components = createDefaultProductDetailTemplate(componentRegistry);
  const version = await createPageVersion(storeId, page.id, components);

  return {
    page,
    version,
  };
}
