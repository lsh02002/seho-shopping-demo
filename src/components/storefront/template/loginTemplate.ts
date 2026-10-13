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
    24,
    { width: "100%" },
    {
      width: "100%",
      padding: "22px 40px",
      backgroundColor: "#ffffff",
      borderBottom: "1px solid #e5e7eb",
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
      fontSize: "24px",
      fontWeight: 800,
      color: "#111827",
      textDecoration: "none",
      letterSpacing: "-0.8px",
    },
    "스토어 로고",
  );

  const homeLink = create(
    "link",
    {
      title: "쇼핑몰로 돌아가기 →",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    {},
    {
      color: "#64748b",
      fontSize: "14px",
      fontWeight: 600,
      textDecoration: "none",
    },
    "쇼핑몰 이동",
  );

  const loginSection = createFlex(
    "로그인 메인 영역",
    "column",
    24,
    {
      width: "100%",
    },
    {
      width: "100%",
      minHeight: "680px",
      padding: "80px 24px",
      backgroundColor: "#f5f7ff",
    },
    {
      justifyContent: "center",
      alignItems: "center",
    },
  );

  const loginCard = createFlex(
    "로그인 카드",
    "column",
    20,
    {
      width: "460px",
    },
    {
      width: "100%",
      maxWidth: "460px",
      padding: "44px 40px",
      backgroundColor: "#ffffff",
      borderRadius: "20px",
      border: "1px solid #e5e7eb",
      boxShadow: "0 20px 50px rgba(79,70,229,0.08)",
    },
    {
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
  );

  const loginBadge = create(
    "heading",
    {
      text: "WELCOME BACK",
      fontSize: 13,
      fontWeight: 700,
    },
    {},
    {
      color: "#4f46e5",
      letterSpacing: "2px",
      textAlign: "center",
    },
    "로그인 상단 라벨",
  );

  const loginTitle = create(
    "heading",
    {
      text: "다시 만나서 반가워요!",
      fontSize: 30,
      fontWeight: 800,
    },
    {},
    {
      color: "#0f172a",
      textAlign: "center",
      letterSpacing: "-1px",
      lineHeight: "1.4",
    },
    "로그인 제목",
  );

  const loginDescription = create(
    "heading",
    {
      text: "로그인하고 다양한 상품과 혜택을 만나보세요.",
      fontSize: 14,
      fontWeight: 400,
    },
    {},
    {
      color: "#64748b",
      textAlign: "center",
      lineHeight: "1.8",
      marginBottom: "12px",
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
    {
      width: "100%",
    },
    {
      width: "100%",
    },
    "고객 로그인 폼",
  );

  const signupGuide = create(
    "heading",
    {
      text: "아직 회원이 아니신가요?",
      fontSize: 14,
      fontWeight: 400,
    },
    {},
    {
      color: "#64748b",
      textAlign: "center",
      marginTop: "12px",
    },
    "회원가입 안내",
  );

  const signupLink = create(
    "link",
    {
      title: "회원가입하고 쇼핑 시작하기 →",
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
      color: "#4f46e5",
      backgroundColor: "#eef2ff",
      border: "1px solid #c7d2fe",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: 700,
      textAlign: "center",
      textDecoration: "none",
    },
    "회원가입 링크",
  );

  const securityNotice = create(
    "heading",
    {
      text: "안전한 쇼핑을 위해 계정 정보를 보호해 주세요.",
      fontSize: 12,
      fontWeight: 400,
    },
    {},
    {
      color: "#94a3b8",
      textAlign: "center",
      marginTop: "8px",
      lineHeight: "1.6",
    },
    "로그인 보안 안내",
  );

  const footer = createFlex(
    "로그인 푸터",
    "column",
    12,
    { width: "100%" },
    {
      width: "100%",
      padding: "32px 24px",
      backgroundColor: "#ffffff",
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
      fontSize: 13,
      fontWeight: 400,
    },
    {},
    {
      color: "#94a3b8",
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
