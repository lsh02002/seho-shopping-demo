import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../api/storefrontpage-api";
import type { ComponentRegistry } from "../editor/registry/componentRegistry";
import { createDefaultProductDetailTemplate } from "./productDetailTemplate";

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

  if (versions.length > 0) {
    const latestVersion = [...versions].sort(
      (a, b) => b.version - a.version,
    )[0];

    return {
      page,
      version: latestVersion,
    };
  }

  const components = createDefaultProductDetailTemplate(componentRegistry);

  const version = await createPageVersion(storeId, page.id, components);

  return {
    page,
    version,
  };
}
