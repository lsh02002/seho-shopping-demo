import type { FlexComponent, LayoutComponent } from "../../../types/types";
import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultFooterTemplate(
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

  const footer = createFlex(
    "공통 푸터",
    "column",
    24,
    { x: 0, y: 0, width: 1200, height: 320 },
    { backgroundColor: "#111827", padding: 0, width: "100%" },
  );

  const top = createFlex(
    "푸터 상단",
    "row",
    40,
    { x: 0, y: 0, width: 1136, height: 120 },
    {},
    { justifyContent: "space-between", alignItems: "flex-start" },
  );

  const brand = createFlex("브랜드 정보", "column", 12, {
    x: 0,
    y: 0,
    width: 550,
    height: 110,
  });
  const logo = create(
    "heading",
    { text: "SEHO STORE", level: 3 },
    { x: 0, y: 0, width: 350, height: 42 },
    { color: "#ffffff", fontSize: "24px", fontWeight: 800 },
    "푸터 로고",
  );
  const description = create(
    "heading",
    { text: "일상에 특별함을 더하는 쇼핑 공간", level: 6 },
    { x: 0, y: 0, width: 450, height: 28 },
    { color: "#9ca3af", fontSize: "14px", fontWeight: 400 },
    "브랜드 설명",
  );
  setChildren(brand, [logo, description]);

  const customer = createFlex("고객센터", "column", 8, {
    x: 0,
    y: 0,
    width: 280,
    height: 110,
  });
  const customerTitle = create(
    "heading",
    { text: "고객센터", level: 5 },
    { x: 0, y: 0, width: 200, height: 28 },
    { color: "#ffffff", fontSize: "16px", fontWeight: 700 },
    "고객센터 제목",
  );
  const phone = create(
    "heading",
    { text: "1588-0000", level: 3 },
    { x: 0, y: 0, width: 220, height: 36 },
    { color: "#ffffff", fontSize: "22px", fontWeight: 800 },
    "고객센터 전화번호",
  );
  const hours = create(
    "heading",
    { text: "평일 09:00 - 18:00", level: 6 },
    { x: 0, y: 0, width: 240, height: 24 },
    { color: "#9ca3af", fontSize: "13px" },
    "고객센터 운영시간",
  );
  setChildren(customer, [customerTitle, phone, hours]);
  setChildren(top, [brand, customer]);

  const links = createFlex(
    "푸터 링크",
    "row",
    24,
    { x: 0, y: 0, width: 1136, height: 40 },
    {},
    { alignItems: "center" },
  );
  const linkData = [
    { title: "이용약관", path: "/terms" },
    { title: "개인정보처리방침", path: "/privacy" },
    { title: "고객 리뷰", path: "/reviews" },
  ];
  const linkComponents = linkData.map((item) =>
    create(
      "link",
      {
        title: item.title,
        linkType: "url",
        value: `/store/${storeId}${item.path}`,
        newWindow: false,
        disabled: false,
      },
      { x: 0, y: 0, width: 150, height: 32 },
      { color: "#d1d5db", fontSize: "13px", textDecoration: "none" },
      item.title,
    ),
  );
  setChildren(links, linkComponents);

  const copyright = create(
    "heading",
    { text: "© 2026 SEHO STORE. All rights reserved.", level: 6 },
    { x: 0, y: 0, width: 500, height: 24 },
    { color: "#9ca3af", fontSize: "12px", fontWeight: 400 },
    "저작권 문구",
  );
  setChildren(footer, [top, links, copyright]);
  return [{ ...footer, order: 0 }];
}
