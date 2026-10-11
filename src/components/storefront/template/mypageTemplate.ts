import type { FlexComponent, LayoutComponent } from "../../../types/types";

import {
  createComponentFromProps,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

type ContainerComponent = LayoutComponent & {
  children: LayoutComponent[];
};

export function createDefaultMypageTemplate(
  componentRegistry: ComponentRegistry,
  storeId: number,
): LayoutComponent[] {
  const create = (
    type: string,
    props: Record<string, unknown> = {},
    name?: string,
  ): LayoutComponent =>
    createComponentFromProps(
      componentRegistry,
      type,
      props,
      name,
    ) as LayoutComponent;

  const createFlex = (
    name: string,
    direction: "row" | "column",
    gap: number,
  ): FlexComponent =>
    create(
      "flex",
      {
        direction,
        gap,
        justifyContent: "flex-start",
        alignItems: "stretch",
      },
      name,
    ) as FlexComponent;

  const withChildren = (
    parent: ContainerComponent,
    children: LayoutComponent[],
  ): ContainerComponent => ({
    ...parent,
    children: children.map((child, index) => ({
      ...child,
      order: index,
    })),
  });

  // Header
  const header = createFlex("Header", "row", 24);

  const logo = create(
    "link",
    {
      title: "MY STORE",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    "스토어 로고",
  );

  const cart = create(
    "cartButton",
    {
      title: "장바구니",
    },
    "장바구니",
  );

  // Sidebar
  const sidebar = createFlex("Sidebar", "column", 12);

  const tabDefinitions = [
    { tabId: "orders", label: "주문 내역" },
    { tabId: "shipping", label: "배송 조회" },
    { tabId: "reviews", label: "내 리뷰" },
    { tabId: "profile", label: "회원정보" },
    { tabId: "addresses", label: "배송지 관리" },
  ];

  const tabButtons = tabDefinitions.map(({ tabId, label }) =>
    create("mypageTabButton", { tabId, label }, label),
  );

  // Content panels
  const panelDefinitions = [
    { tabId: "orders", name: "주문 내역", description: "myOrderList" },
    { tabId: "shipping", name: "배송 조회", description: "myShipping" },
    { tabId: "reviews", name: "내 리뷰", description: "myReviewList" },
    { tabId: "profile", name: "회원정보", description: "myProfile" },
    { tabId: "addresses", name: "배송지 관리", description: "myAddressList" },
  ];

  const panels = panelDefinitions.map(({ tabId, name, description }) => {
    const panel = createFlex(`${name} 패널`, "column", 16);

    panel.props = {
      ...panel.props,
      mypageTabId: tabId,
    };

    return withChildren(panel, [
      create("heading", {
        text: name,
        fontSize: 26,
        fontWeight: 700,
      }),
      create("heading", {
        text: description,
        fontSize: 16,
      }),
    ]);
  });

  const tabContent = create(
    "mypageTabContent",
    { defaultTab: "orders" },
    "마이페이지 탭 콘텐츠",
  ) as ContainerComponent;

  // Body
  const body = createFlex("Body", "row", 32);

  const configuredSidebar = withChildren(sidebar, tabButtons);

  const configuredContent = withChildren(tabContent, panels);

  const configuredBody = withChildren(body, [
    configuredSidebar,
    configuredContent,
  ]);

  // Footer
  const footer = createFlex("Footer", "column", 12);

  const footerText = create("heading", {
    text: "© MY STORE. All rights reserved.",
    fontSize: 14,
  });

  return [
    {
      ...withChildren(header, [logo, cart]),
      order: 0,
    },
    {
      ...configuredBody,
      order: 1,
    },
    {
      ...withChildren(footer, [footerText]),
      order: 2,
    },
  ];
}
