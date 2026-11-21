import type { FlexComponent, LayoutComponent } from "../../../types/types";
import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultHeaderTemplate(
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
      componentRegistry, type, props, layout, contentStyle, name,
    ) as LayoutComponent;

  const createFlex = (
    name: string,
    direction: "row" | "column",
    gap: number,
    layout: Record<string, unknown> = {},
    contentStyle: Record<string, unknown> = {},
    extraProps: Record<string, unknown> = {},
  ): FlexComponent =>
    create("flex", {
      direction,
      gap,
      justifyContent: "flex-start",
      alignItems: "stretch",
      ...extraProps,
    }, layout, contentStyle, name) as FlexComponent;

  const setChildren = (parent: FlexComponent, children: LayoutComponent[]) => {
    parent.children = children.map((child, index) => ({ ...child, order: index }));
    return parent;
  };

  const header = createFlex(
    "공통 헤더", "column", 0,
    { x: 0, y: 0, width: 1200, height: 124 },
    { backgroundColor: "#ffffff", width: "100%", borderBottom: "1px solid #e5e7eb" },
  );

  const topRow = createFlex(
    "헤더 상단", "row", 20,
    { x: 0, y: 0, width: 1200, height: 72 },
    { padding: "16px 32px", width: "100%" },
    { justifyContent: "space-between", alignItems: "center" },
  );

  const logo = create(
    "link",
    { title: "SEHO STORE", linkType: "url", value: `/store/${storeId}`, newWindow: false, disabled: false },
    { x: 0, y: 0, width: 240, height: 40 },
    { color: "#111827", fontSize: "24px", fontWeight: 800, textDecoration: "none", letterSpacing: "-1px" },
    "스토어 로고",
  );

  const actions = createFlex(
    "헤더 액션", "row", 16,
    { x: 0, y: 0, width: 280, height: 44 }, {},
    { justifyContent: "flex-end", alignItems: "center" },
  );

  const reviewLink = create(
    "link",
    { title: "고객 리뷰", linkType: "url", value: `/store/${storeId}/reviews`, newWindow: false, disabled: false },
    { x: 0, y: 0, width: 100, height: 40 },
    { color: "#374151", fontSize: "14px", fontWeight: 600, textDecoration: "none" },
    "리뷰 링크",
  );

  const cartButton = create(
    "cartButton", { title: "장바구니" },
    { x: 0, y: 0, width: 120, height: 44 },
    { backgroundColor: "#111827", color: "#ffffff", borderRadius: "6px", padding: "10px 16px", fontWeight: 600 },
    "장바구니 버튼",
  );

  setChildren(actions, [reviewLink, cartButton]);
  setChildren(topRow, [logo, actions]);

  const nav = createFlex(
    "헤더 네비게이션", "row", 32,
    { x: 0, y: 0, width: 1200, height: 52 },
    { padding: "12px 32px", borderTop: "1px solid #f3f4f6" },
    { alignItems: "center" },
  );

  const menus = [
    { title: "홈", path: "" },
    { title: "전체상품", path: "/products" },
    { title: "고객 리뷰", path: "/reviews" },
  ];
  const menuComponents = menus.map((menu) =>
    create(
      "link",
      { title: menu.title, linkType: "url", value: `/store/${storeId}${menu.path}`, newWindow: false, disabled: false },
      { x: 0, y: 0, width: 120, height: 32 },
      { color: "#374151", fontSize: "14px", fontWeight: 600, textDecoration: "none" },
      `${menu.title} 메뉴`,
    ),
  );
  setChildren(nav, menuComponents);
  setChildren(header, [topRow, nav]);
  return [{ ...header, order: 0 }];
}
