import type { FlexComponent, LayoutComponent } from "../../../types/types";

import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

type StyleRecord = Record<string, unknown>;

type ComponentType = Parameters<
  typeof createComponentFromPropAndLayoutAndStyle
>[1];

export function createDefaultLoginTemplate(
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

  const withChildren = (
    parent: FlexComponent,
    children: LayoutComponent[],
  ): FlexComponent => ({
    ...parent,
    children: children.map((child, index) => ({
      ...child,
      order: index,
    })),
  });

  const header = createFlex(
    "로그인 헤더",
    "row",
    20,
    { width: "100%" },
    {
      width: "100%",
      padding: "20px 32px",
      backgroundColor: "#ffffff",
      borderBottom: "1px solid #eeeeee",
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
    {},
    {
      fontSize: "21px",
      fontWeight: 800,
      color: "#111111",
      textDecoration: "none",
      letterSpacing: "-0.7px",
    },
    "스토어 로고",
  );

  const homeLink = create(
    "link",
    {
      title: "쇼핑 계속하기 →",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    {},
    {
      color: "#666666",
      fontSize: "13px",
      fontWeight: 500,
      textDecoration: "none",
    },
    "쇼핑몰 이동",
  );

  const loginSection = createFlex(
    "로그인 메인 영역",
    "column",
    20,
    { width: "100%" },
    {
      width: "100%",
      minHeight: "600px",
      padding: "64px 20px",
      backgroundColor: "#fafafa",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const loginCard = createFlex(
    "로그인 카드",
    "column",
    16,
    { width: "100%" },
    {
      width: "100%",
      maxWidth: "420px",
      marginLeft: "auto",
      marginRight: "auto",
      padding: "36px 32px",
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      border: "1px solid #eaeaea",
      boxSizing: "border-box",
    },
    {
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
  );

  const loginBadge = create(
    "heading",
    {
      text: "MEMBER LOGIN",
      level: 6,
    },
    {},
    {
      fontSize: "11px",
      fontWeight: 700,
      color: "#777777",
      letterSpacing: "1.8px",
      textAlign: "center",
    },
    "로그인 상단 라벨",
  );

  const loginTitle = create(
    "heading",
    {
      text: "로그인",
      level: 2,
    },
    {},
    {
      fontSize: "28px",
      fontWeight: 700,
      color: "#111111",
      textAlign: "center",
      letterSpacing: "-1px",
      lineHeight: "1.35",
    },
    "로그인 제목",
  );

  const loginDescription = create(
    "heading",
    {
      text: "로그인하고 다양한 상품과 혜택을 만나보세요.",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 400,
      color: "#777777",
      textAlign: "center",
      lineHeight: "1.7",
      marginBottom: "8px",
    },
    "로그인 안내",
  );

  const loginForm = create(
    "loginForm",
    {
      title: "로그인",
      emailLabel: "이메일",
      passwordLabel: "비밀번호",
      submitLabel: "로그인",
    },
    { width: "100%" },
    {
      width: "100%",
      maxWidth: "100%",
      padding: "0",
      backgroundColor: "transparent",
      borderRadius: "0",
      boxShadow: "none",
    },
    "고객 로그인 폼",
  );

  const signupGuide = create(
    "heading",
    {
      text: "아직 회원이 아니신가요?",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 400,
      color: "#777777",
      textAlign: "center",
      marginTop: "10px",
    },
    "회원가입 안내",
  );

  const signupLink = create(
    "link",
    {
      title: "회원가입",
      linkType: "url",
      value: `/store/${storeId}/signup`,
      newWindow: false,
      disabled: false,
    },
    {},
    {
      display: "block",
      width: "100%",
      padding: "13px 18px",
      color: "#111111",
      backgroundColor: "#ffffff",
      border: "1px solid #cccccc",
      borderRadius: "6px",
      fontSize: "14px",
      fontWeight: 600,
      textAlign: "center",
      textDecoration: "none",
    },
    "회원가입 링크",
  );

  const securityNotice = create(
    "heading",
    {
      text: "안전한 쇼핑을 위해 계정 정보를 보호해 주세요.",
      level: 6,
    },
    {},
    {
      fontSize: "11px",
      fontWeight: 400,
      color: "#999999",
      textAlign: "center",
      marginTop: "8px",
      lineHeight: "1.6",
    },
    "로그인 보안 안내",
  );

  const footer = createFlex(
    "로그인 푸터",
    "column",
    10,
    { width: "100%" },
    {
      width: "100%",
      padding: "28px 20px",
      backgroundColor: "#ffffff",
      borderTop: "1px solid #eeeeee",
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
      fontSize: "12px",
      fontWeight: 400,
      color: "#999999",
      textAlign: "center",
    },
    "푸터 문구",
  );

  const configuredHeader = withChildren(header, [storeLogo, homeLink]);

  const configuredLoginCard = withChildren(loginCard, [
    loginBadge,
    loginTitle,
    loginDescription,
    loginForm,
    signupGuide,
    signupLink,
    securityNotice,
  ]);

  const configuredLoginSection = withChildren(loginSection, [
    configuredLoginCard,
  ]);

  const configuredFooter = withChildren(footer, [footerText]);

  return [
    { ...configuredHeader, order: 0 },
    { ...configuredLoginSection, order: 1 },
    { ...configuredFooter, order: 2 },
  ];
}
