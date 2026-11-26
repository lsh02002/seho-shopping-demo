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
    20,
    {
      x: 0,
      y: 0,
      width: 1200,
      height: 72,
    },
    {
      backgroundColor: "#ffffff",
      padding: "16px 32px",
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
      width: 200,
      height: 40,
    },
    {
      color: "#111827",
      fontSize: "22px",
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
      width: 360,
      height: 48,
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
      width: 100,
      height: 40,
    },
    {
      color: "#374151",
      fontSize: "14px",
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
      width: 120,
      height: 44,
    },
    {
      backgroundColor: "#111827",
      color: "#ffffff",
      borderRadius: "6px",
      padding: "10px 16px",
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
      width: 1200,
      height: 420,
    },
    {
      backgroundColor: "#f5f5f4",
      padding: "80px 32px",
      borderRadius: "0px",
      width: "100%",
      minHeight: "420px",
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
      level: 6,
    },
    {
      x: 0,
      y: 0,
      width: 400,
      height: 28,
    },
    {
      color: "#555555",
      textAlign: "center",
      letterSpacing: "1.5px",
      fontSize: "12px",
      fontWeight: 700,
    },
    "히어로 배지",
  );

  const heroTitle = create(
    "heading",
    {
      text: "일상을 더 특별하게",
      level: 1,
    },
    {
      x: 0,
      y: 0,
      width: 900,
      height: 80,
    },
    {
      color: "#0f172a",
      textAlign: "center",
      lineHeight: "1.2",
      letterSpacing: "-1.5px",
      fontSize: "42px",
      fontWeight: 800,
    },
    "히어로 타이틀",
  );

  const heroDescription = create(
    "heading",
    {
      text: "당신의 취향을 완성하는 특별한 상품을 만나보세요.",
      level: 5,
    },
    {
      x: 0,
      y: 0,
      width: 800,
      height: 40,
    },
    {
      color: "#777777",
      textAlign: "center",
      lineHeight: "1.8",
      fontSize: "14px",
      fontWeight: 400,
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
      width: 190,
      height: 54,
    },
    {
      backgroundColor: "#111111",
      color: "#ffffff",
      borderRadius: "4px",
      padding: "13px 24px",
      fontWeight: 700,
      fontSize: "14px",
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
      width: 1200,
      height: 144,
    },
    {
      backgroundColor: "#ffffff",
      padding: "28px 32px",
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
        width: 350,
        height: 108,
      },
      {
        backgroundColor: "#fafafa",
        padding: "20px",
        borderRadius: "6px",
        border: "1px solid #eeeeee",
      },
    );

    const title = create(
      "heading",
      {
        text: benefit.title,
        level: 4,
      },
      {
        x: 0,
        y: 0,
        width: 300,
        height: 30,
      },
      {
        color: "#0f172a",
        fontSize: "16px",
        fontWeight: 600,
      },
    );

    const description = create(
      "heading",
      {
        text: benefit.description,
        level: 6,
      },
      {
        x: 0,
        y: 0,
        width: 300,
        height: 25,
      },
      {
        color: "#777777",
        fontSize: "13px",
        fontWeight: 400,
      },
    );

    return setChildren(card, [title, description]);
  });

  setChildren(benefitsSection, benefitCards);

  const productSection = createFlex(
    "추천 상품 섹션",
    "column",
    20,
    {
      x: 0,
      y: 0,
      width: 1200,
      height: 650,
    },
    {
      backgroundColor: "#ffffff",
      padding: "64px 32px",
      width: "100%",
    },
  );

  const productEyebrow = create(
    "heading",
    {
      text: "CURATED FOR YOU",
      level: 6,
    },
    {
      x: 0,
      y: 0,
      width: 300,
      height: 24,
    },
    {
      color: "#555555",
      letterSpacing: "2px",
      fontSize: "12px",
      fontWeight: 700,
    },
    "상품 섹션 라벨",
  );

  const productTitle = create(
    "heading",
    {
      text: "지금 주목해야 할 상품",
      level: 2,
    },
    {
      x: 0,
      y: 0,
      width: 700,
      height: 54,
    },
    {
      color: "#0f172a",
      letterSpacing: "-1px",
      fontSize: "28px",
      fontWeight: 800,
    },
    "추천 상품 제목",
  );

  const productDescription = create(
    "heading",
    {
      text: "엄선된 상품들을 지금 바로 확인해 보세요.",
      level: 5,
    },
    {
      x: 0,
      y: 0,
      width: 700,
      height: 30,
    },
    {
      color: "#777777",
      fontSize: "14px",
      fontWeight: 400,
    },
    "추천 상품 설명",
  );

  const productList = create(
    "productList",
    {},
    {
      x: 0,
      y: 0,
      width: 1120,
      height: 500,
    },
    {
      width: "100%",
      marginTop: "16px",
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
      width: 1200,
      height: 280,
    },
    {
      backgroundColor: "#111827",
      padding: "56px 32px",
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
      level: 6,
    },
    {
      x: 0,
      y: 0,
      width: 300,
      height: 24,
    },
    {
      color: "#a5b4fc",
      textAlign: "center",
      letterSpacing: "1.5px",
      fontSize: "12px",
      fontWeight: 700,
    },
  );

  const brandTitle = create(
    "heading",
    {
      text: "좋은 상품이 만드는 좋은 일상",
      level: 2,
    },
    {
      x: 0,
      y: 0,
      width: 900,
      height: 54,
    },
    {
      color: "#ffffff",
      textAlign: "center",
      fontSize: "27px",
      fontWeight: 800,
    },
  );

  const brandDescription = create(
    "heading",
    {
      text: "우리의 쇼핑몰은 고객의 일상에 작은 즐거움을 더하고자 합니다.",
      level: 5,
    },
    {
      x: 0,
      y: 0,
      width: 900,
      height: 32,
    },
    {
      color: "#cbd5e1",
      textAlign: "center",
      fontSize: "14px",
      fontWeight: 400,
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
      width: 1200,
      height: 120,
    },
    {
      backgroundColor: "#ffffff",
      padding: "32px",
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
      level: 4,
    },
    {
      x: 0,
      y: 0,
      width: 240,
      height: 32,
    },
    {
      color: "#111827",
      textAlign: "center",
      fontSize: "18px",
      fontWeight: 800,
    },
  );

  const footerText = create(
    "heading",
    {
      text: "© MY STORE. All rights reserved.",
      level: 6,
    },
    {
      x: 0,
      y: 0,
      width: 400,
      height: 24,
    },
    {
      color: "#94a3b8",
      textAlign: "center",
      fontSize: "13px",
      fontWeight: 400,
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
