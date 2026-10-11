import type { FlexComponent, LayoutComponent } from "../../../types/types";
import { API_BASE_URL } from "../../../api/axios-api";
import {
  createComponentFromProps,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultHomeTemplate(
  componentRegistry: ComponentRegistry,
  storeId: number,
): LayoutComponent[] {
  const header = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "row",
      gap: 24,
      justifyContent: "space-between",
      alignItems: "center",
    },
    "Header",
  ) as FlexComponent;

  const storeName = createComponentFromProps(
    componentRegistry,
    "link",
    {
      title: "MY STORE",
      linkType: "url",
      value: `${API_BASE_URL}/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    "스토어 로고",
  ) as LayoutComponent;

  const reviewButton = createComponentFromProps(componentRegistry, "link", {
    title: "리뷰",
    linkType: "url",
    value: `${API_BASE_URL}/store/${storeId}/reviews`,
    newWindow: false,
    disabled: false,
  }) as LayoutComponent;

  const cartButton = createComponentFromProps(componentRegistry, "cartButton", {
    title: "장바구니",
  }) as LayoutComponent;

  header.children = [
    { ...storeName, order: 0 },
    { ...reviewButton, order: 1 },
    { ...cartButton, order: 2 },
  ];

  const hero = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "column",
      gap: 16,
      justifyContent: "center",
      alignItems: "center",
    },
    "Hero",
  ) as FlexComponent;

  const heroTitle = createComponentFromProps(componentRegistry, "heading", {
    text: "당신을 위한 특별한 쇼핑",
    fontSize: 40,
    fontWeight: 700,
  }) as LayoutComponent;

  const heroDescription = createComponentFromProps(
    componentRegistry,
    "heading",
    {
      text: "새로운 상품과 특별한 혜택을 만나보세요.",
      fontSize: 18,
    },
  ) as LayoutComponent;

  hero.children = [
    { ...heroTitle, order: 0 },
    { ...heroDescription, order: 1 },
  ];

  const productSection = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "column",
      gap: 24,
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
    "추천 상품",
  ) as FlexComponent;

  const productTitle = createComponentFromProps(componentRegistry, "heading", {
    text: "추천 상품",
    fontSize: 28,
    fontWeight: 700,
  }) as LayoutComponent;

  const productList = createComponentFromProps(
    componentRegistry,
    "productList",
    {},
  ) as LayoutComponent;

  productSection.children = [
    { ...productTitle, order: 0 },
    { ...productList, order: 1 },
  ];

  const footer = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "column",
      gap: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    "Footer",
  ) as FlexComponent;

  const footerText = createComponentFromProps(componentRegistry, "heading", {
    text: "© MY STORE. All rights reserved.",
    fontSize: 14,
  }) as LayoutComponent;

  footer.children = [{ ...footerText, order: 0 }];

  return [
    { ...header, order: 0 },
    { ...hero, order: 1 },
    { ...productSection, order: 2 },
    { ...footer, order: 3 },
  ];
}
