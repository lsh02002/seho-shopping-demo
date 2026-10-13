import type { FlexComponent, LayoutComponent } from "../../../types/types";

import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultHomeTemplate(
  componentRegistry: ComponentRegistry,
  storeId: number,
): LayoutComponent[] {
  const create = (
    type: Parameters<typeof createComponentFromPropAndLayoutAndStyle>[1],
    props: Record<string, unknown>,
    layout: Record<string, unknown> = {},
    contentStyle: Record<string, unknown> = {},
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
    layout: Record<string, unknown> = {},
    contentStyle: Record<string, unknown> = {},
    extraProps: Record<string, unknown> = {},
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

  const setChildren = (parent: FlexComponent, children: LayoutComponent[]) => {
    parent.children = children.map((child, index) => ({
      ...child,
      order: index,
    }));

    return parent;
  };

  const header = createFlex(
    "Header",
    "row",
    24,
    {
      x: 0,
      y: 0,
      w: 1200,
      h: 88,
    },
    {
      backgroundColor: "#ffffff",
      padding: "20px 40px",
      borderBottom: "1px solid #e5e7eb",
      width: "100%",
    },
    {
      justifyContent: "space-between",
      alignItems: "center",
    },
  );

  const storeLogo = create(
    "link",
    {
      title: "SEHO STORE",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    {
      x: 0,
      y: 0,
      w: 200,
      h: 40,
    },
    {
      color: "#111827",
      fontSize: "24px",
      fontWeight: 800,
      textDecoration: "none",
      letterSpacing: "-0.8px",
    },
    "스토어 로고",
  );

  const headerMenu = createFlex(
    "헤더 메뉴",
    "row",
    24,
    {
      x: 0,
      y: 0,
      w: 360,
      h: 48,
    },
    {},
    {
      justifyContent: "flex-end",
      alignItems: "center",
    },
  );

  const reviewLink = create(
    "link",
    {
      title: "고객 리뷰",
      linkType: "url",
      value: `/store/${storeId}/reviews`,
      newWindow: false,
      disabled: false,
    },
    {
      x: 0,
      y: 0,
      w: 100,
      h: 40,
    },
    {
      color: "#374151",
      fontSize: "15px",
      fontWeight: 600,
      textDecoration: "none",
    },
    "리뷰 링크",
  );

  const cartButton = create(
    "cartButton",
    {
      title: "장바구니",
    },
    {
      x: 0,
      y: 0,
      w: 120,
      h: 44,
    },
    {
      backgroundColor: "#111827",
      color: "#ffffff",
      borderRadius: "10px",
      padding: "10px 18px",
      fontWeight: 600,
    },
    "장바구니 버튼",
  );

  setChildren(headerMenu, [reviewLink, cartButton]);

  setChildren(header, [storeLogo, headerMenu]);

  const hero = createFlex(
    "Hero",
    "column",
    24,
    {
      x: 0,
      y: 0,
      w: 1200,
      h: 500,
    },
    {
      backgroundColor: "#f1f5f9",
      padding: "100px 40px",
      borderRadius: "0px",
      width: "100%",
      minHeight: "500px",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const heroBadge = create(
    "heading",
    {
      text: "NEW SEASON COLLECTION",
      fontSize: 14,
      fontWeight: 700,
    },
    {
      x: 0,
      y: 0,
      w: 400,
      h: 28,
    },
    {
      color: "#6366f1",
      textAlign: "center",
      letterSpacing: "3px",
    },
    "히어로 배지",
  );

  const heroTitle = create(
    "heading",
    {
      text: "일상을 더 특별하게",
      fontSize: 52,
      fontWeight: 800,
    },
    {
      x: 0,
      y: 0,
      w: 900,
      h: 80,
    },
    {
      color: "#0f172a",
      textAlign: "center",
      lineHeight: "1.2",
      letterSpacing: "-2px",
    },
    "히어로 타이틀",
  );

  const heroDescription = create(
    "heading",
    {
      text: "당신의 취향을 완성하는 특별한 상품을 만나보세요.",
      fontSize: 19,
      fontWeight: 400,
    },
    {
      x: 0,
      y: 0,
      w: 800,
      h: 40,
    },
    {
      color: "#64748b",
      textAlign: "center",
      lineHeight: "1.8",
    },
    "히어로 설명",
  );

  const heroButton = create(
    "link",
    {
      title: "지금 쇼핑하기 →",
      linkType: "url",
      value: `/store/${storeId}#products`,
      newWindow: false,
      disabled: false,
    },
    {
      x: 0,
      y: 0,
      w: 190,
      h: 54,
    },
    {
      backgroundColor: "#4f46e5",
      color: "#ffffff",
      borderRadius: "12px",
      padding: "16px 28px",
      fontWeight: 700,
      fontSize: "16px",
      textDecoration: "none",
      textAlign: "center",
    },
    "쇼핑 시작 버튼",
  );

  setChildren(hero, [heroBadge, heroTitle, heroDescription, heroButton]);

  const benefitsSection = createFlex(
    "쇼핑 혜택",
    "row",
    24,
    {
      x: 0,
      y: 0,
      w: 1200,
      h: 180,
    },
    {
      backgroundColor: "#ffffff",
      padding: "48px 40px",
      width: "100%",
    },
    {
      justifyContent: "space-between",
      alignItems: "stretch",
    },
  );

  const benefitData = [
    {
      title: "🚚 빠르고 편리한 배송",
      description: "편리한 쇼핑 경험을 제공합니다.",
    },
    {
      title: "✨ 특별한 상품",
      description: "당신의 취향에 맞는 상품을 만나보세요.",
    },
    {
      title: "💬 고객 리뷰",
      description: "실제 구매 고객의 리뷰를 확인하세요.",
    },
  ];

  const benefitCards = benefitData.map((benefit) => {
    const card = createFlex(
      benefit.title,
      "column",
      12,
      {
        x: 0,
        y: 0,
        w: 350,
        h: 130,
      },
      {
        backgroundColor: "#f8fafc",
        padding: "24px",
        borderRadius: "16px",
        border: "1px solid #e2e8f0",
      },
    );

    const title = create(
      "heading",
      {
        text: benefit.title,
        fontSize: 19,
        fontWeight: 700,
      },
      {
        x: 0,
        y: 0,
        w: 300,
        h: 30,
      },
      {
        color: "#0f172a",
      },
    );

    const description = create(
      "heading",
      {
        text: benefit.description,
        fontSize: 14,
        fontWeight: 400,
      },
      {
        x: 0,
        y: 0,
        w: 300,
        h: 25,
      },
      {
        color: "#64748b",
      },
    );

    return setChildren(card, [title, description]);
  });

  setChildren(benefitsSection, benefitCards);

  const productSection = createFlex(
    "추천 상품 섹션",
    "column",
    28,
    {
      x: 0,
      y: 0,
      w: 1200,
      h: 700,
    },
    {
      backgroundColor: "#ffffff",
      padding: "80px 40px",
      width: "100%",
    },
  );

  const productEyebrow = create(
    "heading",
    {
      text: "CURATED FOR YOU",
      fontSize: 14,
      fontWeight: 700,
    },
    {
      x: 0,
      y: 0,
      w: 300,
      h: 24,
    },
    {
      color: "#6366f1",
      letterSpacing: "2px",
    },
    "상품 섹션 라벨",
  );

  const productTitle = create(
    "heading",
    {
      text: "지금 주목해야 할 상품",
      fontSize: 34,
      fontWeight: 800,
    },
    {
      x: 0,
      y: 0,
      w: 700,
      h: 54,
    },
    {
      color: "#0f172a",
      letterSpacing: "-1px",
    },
    "추천 상품 제목",
  );

  const productDescription = create(
    "heading",
    {
      text: "엄선된 상품들을 지금 바로 확인해 보세요.",
      fontSize: 16,
      fontWeight: 400,
    },
    {
      x: 0,
      y: 0,
      w: 700,
      h: 30,
    },
    {
      color: "#64748b",
    },
    "추천 상품 설명",
  );

  const productList = create(
    "productList",
    {},
    {
      x: 0,
      y: 0,
      w: 1120,
      h: 500,
    },
    {
      width: "100%",
      marginTop: "12px",
    },
    "추천 상품 목록",
  );

  setChildren(productSection, [
    productEyebrow,
    productTitle,
    productDescription,
    productList,
  ]);

  const brandSection = createFlex(
    "브랜드 소개",
    "column",
    20,
    {
      x: 0,
      y: 0,
      w: 1200,
      h: 340,
    },
    {
      backgroundColor: "#111827",
      padding: "72px 40px",
      width: "100%",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const brandLabel = create(
    "heading",
    {
      text: "OUR STORY",
      fontSize: 14,
      fontWeight: 700,
    },
    {
      x: 0,
      y: 0,
      w: 300,
      h: 24,
    },
    {
      color: "#a5b4fc",
      textAlign: "center",
      letterSpacing: "3px",
    },
  );

  const brandTitle = create(
    "heading",
    {
      text: "좋은 상품이 만드는 좋은 일상",
      fontSize: 32,
      fontWeight: 800,
    },
    {
      x: 0,
      y: 0,
      w: 900,
      h: 54,
    },
    {
      color: "#ffffff",
      textAlign: "center",
    },
  );

  const brandDescription = create(
    "heading",
    {
      text: "우리의 쇼핑몰은 고객의 일상에 작은 즐거움을 더하고자 합니다.",
      fontSize: 16,
      fontWeight: 400,
    },
    {
      x: 0,
      y: 0,
      w: 900,
      h: 32,
    },
    {
      color: "#cbd5e1",
      textAlign: "center",
    },
  );

  setChildren(brandSection, [brandLabel, brandTitle, brandDescription]);

  const footer = createFlex(
    "Footer",
    "column",
    14,
    {
      x: 0,
      y: 0,
      w: 1200,
      h: 130,
    },
    {
      backgroundColor: "#ffffff",
      padding: "40px",
      borderTop: "1px solid #e5e7eb",
      width: "100%",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const footerLogo = create(
    "heading",
    {
      text: "SEHO STORE",
      fontSize: 20,
      fontWeight: 800,
    },
    {
      x: 0,
      y: 0,
      w: 240,
      h: 32,
    },
    {
      color: "#111827",
      textAlign: "center",
    },
  );

  const footerText = create(
    "heading",
    {
      text: "© MY STORE. All rights reserved.",
      fontSize: 13,
      fontWeight: 400,
    },
    {
      x: 0,
      y: 0,
      w: 400,
      h: 24,
    },
    {
      color: "#94a3b8",
      textAlign: "center",
    },
  );

  setChildren(footer, [footerLogo, footerText]);

  return [
    { ...header, order: 0 },
    { ...hero, order: 1 },
    { ...benefitsSection, order: 2 },
    { ...productSection, order: 3 },
    { ...brandSection, order: 4 },
    { ...footer, order: 5 },
  ];
}
