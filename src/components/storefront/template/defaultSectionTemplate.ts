import type { FlexComponent, LayoutComponent } from "../../../types/types";

import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultSectionTemplate(
  componentRegistry: ComponentRegistry,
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

  // ==============================
  // SECTION 최상위 컨테이너
  // ==============================

  const section = createFlex(
    "쇼핑몰 구매 혜택 섹션",
    "column",
    24,
    {
      x: 0,
      y: 0,
      width: 1200,
      height: 400,
    },
    {
      backgroundColor: "#f8fafc",
      padding: "48px 32px",
      width: "100%",
      boxSizing: "border-box",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  // ==============================
  // 섹션 헤더
  // ==============================

  const sectionHeader = createFlex(
    "섹션 헤더",
    "column",
    12,
    {
      x: 0,
      y: 0,
      width: 1100,
      height: 110,
    },
    {
      width: "100%",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const sectionLabel = create(
    "heading",
    {
      text: "SHOPPING BENEFITS",
      level: 6,
    },
    {
      x: 0,
      y: 0,
      width: 400,
      height: 24,
    },
    {
      color: "#64748b",
      fontSize: "12px",
      fontWeight: 700,
      letterSpacing: "2px",
      textAlign: "center",
    },
    "섹션 영문 라벨",
  );

  const sectionTitle = create(
    "heading",
    {
      text: "기분 좋은 쇼핑의 시작",
      level: 2,
    },
    {
      x: 0,
      y: 0,
      width: 800,
      height: 48,
    },
    {
      color: "#0f172a",
      fontSize: "28px",
      fontWeight: 800,
      letterSpacing: "-1px",
      textAlign: "center",
    },
    "섹션 제목",
  );

  const sectionDescription = create(
    "heading",
    {
      text: "고객님을 위한 특별한 쇼핑 혜택을 만나보세요.",
      level: 5,
    },
    {
      x: 0,
      y: 0,
      width: 800,
      height: 28,
    },
    {
      color: "#64748b",
      fontSize: "14px",
      fontWeight: 400,
      textAlign: "center",
      lineHeight: "1.6",
    },
    "섹션 설명",
  );

  setChildren(sectionHeader, [sectionLabel, sectionTitle, sectionDescription]);

  // ==============================
  // 혜택 카드 목록
  // ==============================

  const benefitList = createFlex(
    "혜택 카드 목록",
    "row",
    20,
    {
      x: 0,
      y: 0,
      width: 1136,
      height: 180,
    },
    {
      width: "100%",
      flexWrap: "wrap",
    },
    {
      justifyContent: "center",
      alignItems: "stretch",
    },
  );

  const benefitData = [
    {
      icon: "🚚",
      title: "무료 배송",
      description: "5만원 이상 구매 시 무료 배송",
    },
    {
      icon: "🎁",
      title: "신규 회원 혜택",
      description: "회원가입 시 3,000원 쿠폰",
    },
    {
      icon: "🔄",
      title: "교환 및 반품",
      description: "수령 후 7일 이내 신청",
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
        height: 180,
      },
      {
        backgroundColor: "#ffffff",
        padding: "24px 20px",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        boxSizing: "border-box",
        flex: "1 1 260px",
      },
      {
        justifyContent: "center",
        alignItems: "center",
      },
    );

    const icon = create(
      "heading",
      {
        text: benefit.icon,
        level: 2,
      },
      {
        x: 0,
        y: 0,
        width: 60,
        height: 48,
      },
      {
        fontSize: "32px",
        textAlign: "center",
        lineHeight: "1.2",
      },
      `${benefit.title} 아이콘`,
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
        fontSize: "18px",
        fontWeight: 700,
        textAlign: "center",
      },
      `${benefit.title} 제목`,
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
        height: 28,
      },
      {
        color: "#64748b",
        fontSize: "13px",
        fontWeight: 400,
        lineHeight: "1.6",
        textAlign: "center",
      },
      `${benefit.title} 설명`,
    );

    return setChildren(card, [icon, title, description]);
  });

  setChildren(benefitList, benefitCards);

  // ==============================
  // SECTION 조립
  // ==============================

  setChildren(section, [sectionHeader, benefitList]);

  return [{ ...section, order: 0 }];
}
