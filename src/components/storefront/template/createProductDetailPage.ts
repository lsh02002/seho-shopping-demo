import { parseStorefrontContent } from "../../../api/storefrontcontent-api";
import {
  createPageVersion,
  createStorefrontPage,
  getPageVersions,
  getStorefrontPages,
} from "../../../api/storefrontpage-api";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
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

  if (confirm("기존 버전을 사용하시겠습니까?")) {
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

  const components = createDefaultProductDetailTemplate(componentRegistry);
  const version = {
    id: -1,
    pageId: page.id,
    version: 0,
    contentJson: JSON.stringify(components),
    publishStatus: "DRAFT",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return {
    page,
    version,
  };
}
