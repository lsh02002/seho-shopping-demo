import type { FlexComponent, LayoutComponent } from "../../../types/types";

import {
  createComponentFromProps,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultLoginTemplate(
  componentRegistry: ComponentRegistry,
  storeId: number,
): LayoutComponent[] {
  // 1. 헤더
  const header = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "row",
      gap: 24,
      justifyContent: "space-between",
      alignItems: "center",
    },
    "로그인 헤더",
  ) as FlexComponent;

  const storeLogo = createComponentFromProps(
    componentRegistry,
    "link",
    {
      title: "MY STORE",
      linkType: "url",
      value: `/store/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    "스토어 로고",
  ) as LayoutComponent;

  header.children = [{ ...storeLogo, order: 0 }];

  // 2. 로그인 영역
  const loginSection = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "column",
      gap: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    "로그인 영역",
  ) as FlexComponent;

  // 3. 로그인 폼
  const loginForm = createComponentFromProps(
    componentRegistry,
    "loginForm",
    {
      title: "로그인",
      emailLabel: "이메일",
      passwordLabel: "비밀번호",
      submitLabel: "로그인",
    },
    "고객 로그인 폼",
  ) as LayoutComponent;

  // 4. 회원가입 링크
  // 실제 회원가입 라우트에 맞게 value 수정
  const signupLink = createComponentFromProps(
    componentRegistry,
    "link",
    {
      title: "아직 회원이 아니신가요? 회원가입",
      linkType: "url",
      value: `/customer/signup/${storeId}`,
      newWindow: false,
      disabled: false,
    },
    "회원가입 링크",
  ) as LayoutComponent;

  loginSection.children = [
    { ...loginForm, order: 0 },
    { ...signupLink, order: 1 },
  ];

  // 5. 푸터
  const footer = createComponentFromProps(
    componentRegistry,
    "flex",
    {
      direction: "column",
      gap: 12,
      justifyContent: "center",
      alignItems: "center",
    },
    "로그인 푸터",
  ) as FlexComponent;

  const footerText = createComponentFromProps(
    componentRegistry,
    "heading",
    {
      text: "© MY STORE. All rights reserved.",
      fontSize: 14,
      fontWeight: 400,
    },
    "푸터 문구",
  ) as LayoutComponent;

  footer.children = [{ ...footerText, order: 0 }];

  // 6. 최종 레이아웃
  return [
    { ...header, order: 0 },
    { ...loginSection, order: 1 },
    { ...footer, order: 2 },
  ];
}
