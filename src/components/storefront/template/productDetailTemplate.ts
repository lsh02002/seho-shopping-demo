import type { GridComponent, LayoutComponent } from "../../../types/types";
import {
  createComponentFromProps,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";
import type { FlexComponent } from "../../../types/types";

export function createDefaultProductDetailTemplate(
  componentRegistry: ComponentRegistry,
): LayoutComponent[] {
  const grid = createComponentFromProps(
    componentRegistry,
    "grid",
    {
      columns: 2,
      gap: 24,
    },
    "상품 상세",
  ) as GridComponent;

  const productImage = createComponentFromProps(
    componentRegistry,
    "productImage",
    {
      height: 480,
      objectFit: "cover",
      borderRadius: 8,
    },
  ) as LayoutComponent;

  const productInfo = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "column",
      gap: 16,
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
    "상품 정보",
  ) as FlexComponent;

  const productName = createComponentFromProps(
    componentRegistry,
    "productName",
    {
      fontSize: 28,
      fontWeight: 700,
    },
  ) as LayoutComponent;

  const productPrice = createComponentFromProps(
    componentRegistry,
    "productPrice",
    {
      fontSize: 24,
      fontWeight: 700,
    },
  ) as LayoutComponent;

  const productDescription = createComponentFromProps(
    componentRegistry,
    "productDescription",
    {
      fontSize: 14,
    },
  ) as LayoutComponent;

  const productVariantSelector = createComponentFromProps(
    componentRegistry,
    "productVariantSelector",
    {
      placeholder: "옵션 선택",
    },
  ) as LayoutComponent;

  const productQuantity = createComponentFromProps(
    componentRegistry,
    "productQuantity",
    {
      label: "수량",
    },
  ) as LayoutComponent;

  const productAddToCart = createComponentFromProps(
    componentRegistry,
    "productAddToCart",
    {
      label: "장바구니 담기",
    },
  ) as LayoutComponent;

  const cartButton = createComponentFromProps(componentRegistry, "cartButton", {
    title: "장바구니",
  }) as LayoutComponent;

  const productReviewList = createComponentFromProps(
    componentRegistry,
    "productReviewList",
    {
      title: "상품 리뷰",
      showSummary: true,
      showDate: true,
    },
    "상품 리뷰 목록",
  ) as LayoutComponent;

  productInfo.children = [
    productName,
    productPrice,
    productDescription,
    productVariantSelector,
    productQuantity,
    productAddToCart,
    cartButton,
  ].map((component, index) => ({
    ...component,
    order: index,
  }));

  grid.children = [
    {
      ...productImage,
      order: 0,
    },
    {
      ...productInfo,
      order: 1,
    },
  ];

  return [grid, productReviewList];
}
