import type { FlexComponent, LayoutComponent } from "../../../types/types";

import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

type ContainerComponent = LayoutComponent & {
  children: LayoutComponent[];
};

type ComponentType = Parameters<
  typeof createComponentFromPropAndLayoutAndStyle
>[1];

type StyleRecord = Record<string, unknown>;

export function createDefaultMypageTemplate(
  componentRegistry: ComponentRegistry,
  storeId: number,
): LayoutComponent[] {
  const create = (
    type: ComponentType,
    props: StyleRecord = {},
    layout: StyleRecord = {},
    contentStyle: StyleRecord = {},
    name?: string,
  ): LayoutComponent =>
    createComponentFromPropAndLayoutAndStyle(
      componentRegistry,
      type,
      props,
      layout,
      contentStyle,
      name,
    ) as LayoutComponent;

  const createFlex = (
    name: string,
    direction: "row" | "column",
    gap: number,
    layout: StyleRecord = {},
    contentStyle: StyleRecord = {},
    extraProps: StyleRecord = {},
  ): FlexComponent =>
    create(
      "flex",
      {
        direction,
        gap,
        justifyContent: "flex-start",
        alignItems: "stretch",
        ...extraProps,
      },
      layout,
      contentStyle,
      name,
    ) as FlexComponent;

  const withChildren = <T extends ContainerComponent>(
    parent: T,
    children: LayoutComponent[],
  ): T =>
    ({
      ...parent,
      children: children.map((child, index) => ({
        ...child,
        order: index,
      })),
    }) as T;

  const header = createFlex(
    "마이페이지 헤더",
    "row",
    24,
    { width: "100%" },
    {
      width: "100%",
      padding: "20px 40px",
      backgroundColor: "#ffffff",
      borderBottom: "1px solid #e5e7eb",
    },
    {
      justifyContent: "space-between",
      alignItems: "center",
    },
  );

  const logo = create(
    "link",
    {
      title: "SEHO STORE",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    {},
    {
      fontSize: "24px",
      fontWeight: 800,
      color: "#111827",
      textDecoration: "none",
      letterSpacing: "-0.8px",
    },
    "스토어 로고",
  );

  const headerRight = createFlex(
    "헤더 메뉴",
    "row",
    16,
    {},
    {},
    {
      justifyContent: "flex-end",
      alignItems: "center",
    },
  );

  const homeLink = create(
    "link",
    {
      title: "쇼핑 계속하기",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    {},
    {
      color: "#475569",
      fontSize: "14px",
      fontWeight: 600,
      textDecoration: "none",
    },
    "쇼핑몰 이동",
  );

  const cartButton = create(
    "cartButton",
    {
      title: "장바구니",
    },
    {},
    {
      backgroundColor: "#111827",
      color: "#ffffff",
      borderRadius: "10px",
      padding: "10px 18px",
      fontWeight: 600,
    },
    "장바구니",
  );

  const introSection = createFlex(
    "마이페이지 소개",
    "column",
    12,
    { width: "100%" },
    {
      maxWidth: "1200px",
      width: "100%",
      margin: "0 auto",
      padding: "52px 24px 32px",
    },
  );

  const introLabel = create(
    "heading",
    {
      text: "MY ACCOUNT",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 700,
      color: "#4f46e5",
      letterSpacing: "2px",
    },
    "마이페이지 라벨",
  );

  const introTitle = create(
    "heading",
    {
      text: "마이페이지",
      level: 1,
    },
    {},
    {
      fontSize: "36px",
      fontWeight: 800,
      color: "#0f172a",
      letterSpacing: "-1px",
    },
    "마이페이지 제목",
  );

  const introDescription = create(
    "heading",
    {
      text: "주문 내역부터 회원정보까지 한곳에서 관리하세요.",
      level: 6,
    },
    {},
    {
      fontSize: "16px",
      fontWeight: 400,
      color: "#64748b",
      lineHeight: "1.7",
    },
    "마이페이지 설명",
  );

  const sidebar = createFlex(
    "마이페이지 사이드바",
    "column",
    10,
    {
      width: "260px",
    },
    {
      width: "260px",
      minWidth: "220px",
      backgroundColor: "#ffffff",
      padding: "24px 16px",
      border: "1px solid #e2e8f0",
      borderRadius: "16px",
      boxShadow: "0 4px 20px rgba(15,23,42,0.04)",
    },
  );

  const sidebarTitle = create(
    "heading",
    {
      text: "MY MENU",
      level: 6,
    },
    {},
    {
      fontSize: "12px",
      fontWeight: 700,
      color: "#94a3b8",
      letterSpacing: "2px",
      padding: "0 12px 12px",
    },
    "사이드바 제목",
  );

  const tabDefinitions = [
    { tabId: "orders", label: "📦 주문 내역" },
    { tabId: "shipping", label: "🚚 배송 조회" },
    { tabId: "reviews", label: "⭐ 내 리뷰" },
    { tabId: "profile", label: "👤 회원정보" },
    { tabId: "addresses", label: "📍 배송지 관리" },
  ];

  const tabButtons = tabDefinitions.map(({ tabId, label }) =>
    create(
      "mypageTabButton",
      {
        tabId,
        label,
      },
      {
        width: "100%",
      },
      {
        width: "100%",
        padding: "14px 16px",
        borderRadius: "10px",
        fontSize: "15px",
        fontWeight: 600,
        textAlign: "left",
        color: "#334155",
        backgroundColor: "#ffffff",
        border: "none",
        cursor: "pointer",
      },
      `${label} 탭`,
    ),
  );

  const sidebarFooter = create(
    "heading",
    {
      text: "SEHO SHOPPING",
      level: 6,
    },
    {},
    {
      fontSize: "12px",
      fontWeight: 600,
      color: "#cbd5e1",
      padding: "24px 12px 0",
      borderTop: "1px solid #f1f5f9",
      marginTop: "12px",
    },
    "사이드바 푸터",
  );

  const panelDefinitions = [
    {
      tabId: "orders",
      title: "주문 내역",
      subtitle: "최근 주문한 상품과 주문 상태를 확인하세요.",
      placeholder: "myOrderList",
    },
    {
      tabId: "shipping",
      title: "배송 조회",
      subtitle: "주문한 상품의 배송 현황을 확인하세요.",
      placeholder: "myShipping",
    },
    {
      tabId: "reviews",
      title: "내 리뷰",
      subtitle: "작성한 상품 리뷰를 확인하고 관리하세요.",
      placeholder: "myReviewList",
    },
    {
      tabId: "profile",
      title: "회원정보",
      subtitle: "내 계정 정보와 개인정보를 관리하세요.",
      placeholder: "myProfile",
    },
    {
      tabId: "addresses",
      title: "배송지 관리",
      subtitle: "자주 사용하는 배송지를 관리하세요.",
      placeholder: "myAddressList",
    },
  ];

  const panels = panelDefinitions.map(
    ({ tabId, title, subtitle, placeholder }) => {
      const panel = createFlex(
        `${title} 패널`,
        "column",
        20,
        {
          width: "100%",
        },
        {
          width: "100%",
          padding: "32px",
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          minHeight: "460px",
          boxShadow: "0 4px 20px rgba(15,23,42,0.04)",
        },
        {
          mypageTabId: tabId,
        },
      );

      const panelTitle = create(
        "heading",
        {
          text: title,
          level: 3,
        },
        {},
        {
          fontSize: "24px",
          fontWeight: 700,
          color: "#0f172a",
          letterSpacing: "-0.5px",
        },
        `${title} 제목`,
      );

      const panelDescription = create(
        "heading",
        {
          text: subtitle,
          level: 6,
        },
        {},
        {
          fontSize: "14px",
          fontWeight: 400,
          color: "#64748b",
          paddingBottom: "24px",
          borderBottom: "1px solid #e5e7eb",
        },
        `${title} 설명`,
      );

      const contentPlaceholder = createFlex(
        `${title} 데이터 영역`,
        "column",
        12,
        { width: "100%" },
        {
          width: "100%",
          minHeight: "260px",
          padding: "32px 20px",
          backgroundColor: "#f8fafc",
          border: "1px dashed #cbd5e1",
          borderRadius: "12px",
        },
        {
          justifyContent: "center",
          alignItems: "center",
        },
      );

      const placeholderTitle = create(
        "heading",
        {
          text: "콘텐츠 영역",
          level: 4,
        },
        {},
        {
          fontSize: "18px",
          fontWeight: 700,
          color: "#334155",
          textAlign: "center",
        },
        `${title} 콘텐츠 안내`,
      );

      const placeholderDescription = create(
        "heading",
        {
          text: `${placeholder} 컴포넌트를 이 영역에 배치하세요.`,
          level: 6,
        },
        {},
        {
          fontSize: "13px",
          fontWeight: 400,
          color: "#94a3b8",
          textAlign: "center",
          lineHeight: "1.8",
        },
        `${title} 플레이스홀더`,
      );

      return withChildren(panel, [
        panelTitle,
        panelDescription,
        withChildren(contentPlaceholder, [
          placeholderTitle,
          placeholderDescription,
        ]),
      ]);
    },
  );

  const tabContent = createFlex(
    "마이페이지 탭 콘텐츠",
    "column",
    20,
    {
      width: "100%",
    },
    {
      flex: 1,
      minWidth: 0,
      width: "100%",
    },
  );

  const body = createFlex(
    "마이페이지 본문",
    "row",
    28,
    {
      width: "100%",
    },
    {
      maxWidth: "1200px",
      width: "100%",
      margin: "0 auto",
      padding: "0 24px 80px",
      alignItems: "flex-start",
    },
  );

  const footer = createFlex(
    "마이페이지 푸터",
    "column",
    12,
    { width: "100%" },
    {
      backgroundColor: "#ffffff",
      padding: "36px 24px",
      borderTop: "1px solid #e5e7eb",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const footerText = create(
    "heading",
    {
      text: "© SEHO STORE. All rights reserved.",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 400,
      color: "#94a3b8",
      textAlign: "center",
    },
    "푸터 문구",
  );

  const configuredHeader = withChildren(header, [
    logo,
    withChildren(headerRight, [homeLink, cartButton]),
  ]);

  const configuredIntro = withChildren(introSection, [
    introLabel,
    introTitle,
    introDescription,
  ]);

  const configuredSidebar = withChildren(sidebar, [
    sidebarTitle,
    ...tabButtons,
    sidebarFooter,
  ]);

  const configuredContent = withChildren(tabContent, panels);

  const configuredBody = withChildren(body, [
    configuredSidebar,
    configuredContent,
  ]);

  const configuredFooter = withChildren(footer, [footerText]);

  return [
    { ...configuredHeader, order: 0 },
    { ...configuredIntro, order: 1 },
    { ...configuredBody, order: 2 },
    { ...configuredFooter, order: 3 },
  ];
}
