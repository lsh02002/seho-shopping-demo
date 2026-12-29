import {
  isLayoutContainer,
  type LayoutComponent,
  type SectionOverrides,
} from "../../../types/types";

import type { ComponentField } from "../registry/componentRegistry";

type EditableField = {
  key: string;
  field: ComponentField;
};

// 개별 변경을 허용할 속성
const text = (
  key: string,
  label: string,
  placeholder?: string,
): EditableField => ({
  key,
  field: {
    type: "text",
    label,
    placeholder,
  },
});

const textarea = (key: string, label: string): EditableField => ({
  key,
  field: {
    type: "textarea",
    label,
  },
});

export function getSectionContentFields(
  component: LayoutComponent,
): EditableField[] {
  switch (component.type) {
    // 제목
    case "heading":
      return [text("text", "제목")];

    // 텍스트 영역
    case "textarea":
      return [textarea("value", "내용"), text("placeholder", "안내 문구")];

    // 서식 있는 텍스트
    case "quill":
      return [
        {
          key: "value",
          field: {
            type: "quill",
            label: "내용",
          },
        },
        text("placeholder", "안내 문구"),
      ];

    // 이미지
    case "image":
      return [text("urls", "이미지 URL")];

    // 이미지 갤러리 및 슬라이더
    case "imageGallery":
    case "imageSlider":
    case "imageSwiperSlider":
      return [textarea("urls", "이미지 목록")];

    // 일반 동영상
    case "video":
      return [text("src", "동영상 URL")];

    // 유튜브
    case "youtube":
      return [text("url", "유튜브 URL", "https://www.youtube.com/watch?v=...")];

    // 버튼
    case "button":
      return [text("title", "버튼 텍스트")];

    // 링크
    case "link":
      return [text("title", "링크 텍스트"), text("value", "링크 주소")];

    // 쇼핑몰 로고
    case "storeLogo":
      return [
        text("logoUrl", "로고 이미지 URL"),
        text("text", "쇼핑몰 이름"),
        text("homeUrl", "홈페이지 이동 주소"),
      ];

    // 카드
    case "card":
      return [text("title", "카드 제목"), textarea("content", "카드 내용")];

    // 알림
    case "alert":
      return [textarea("message", "알림 내용")];

    // 배지
    case "badge":
      return [text("text", "배지 텍스트")];

    // 도형
    case "shape":
      return [text("content", "도형 내부 텍스트")];

    // 입력창
    case "input":
      return [
        ...(component.props.inputType === "password"
          ? []
          : [text("value", "기본 입력값")]),
        text("placeholder", "안내 문구"),
      ];

    // 선택 박스
    case "select":
      return [text("value", "기본 선택값"), textarea("options", "선택 옵션")];

    // 체크박스
    case "checkbox":
      return [text("label", "체크박스 라벨"), text("value", "입력값")];

    // 라디오 버튼
    case "radio":
      return [text("label", "라디오 버튼 라벨"), text("value", "입력값")];

    // 코드 에디터
    case "codeEditor":
      return [
        {
          key: "value",
          field: {
            type: "code",
            label: "코드 내용",
            language: component.props.language,
            placeholder: "코드를 입력하세요.",
          },
        },
      ];

    // 상품 목록
    case "productList":
    case "swiperProductList":
      return [text("title", "상품 목록 제목")];

    // 장바구니 버튼
    case "cartButton":
      return [text("title", "장바구니 버튼 문구")];

    // 상품 옵션 선택
    case "productVariantSelector":
      return [text("placeholder", "옵션 선택 안내 문구")];

    // 상품 수량
    case "productQuantity":
      return [text("label", "수량 라벨")];

    // 상품 장바구니 추가
    case "productAddToCart":
      return [text("label", "장바구니 추가 버튼 문구")];

    // 상품 리뷰
    case "productReviewList":
      return [text("title", "상품 리뷰 제목")];

    // 마이페이지 탭 버튼
    case "mypageTabButton":
      return [text("label", "탭 버튼 이름")];

    // 로그인 폼
    case "loginForm":
      return [
        text("title", "로그인 제목"),
        text("emailLabel", "이메일 라벨"),
        text("passwordLabel", "비밀번호 라벨"),
        text("submitLabel", "로그인 버튼 문구"),
      ];

    // 회원가입 폼
    case "signupForm":
      return [
        text("title", "회원가입 제목"),
        text("emailLabel", "이메일 라벨"),
        text("passwordLabel", "비밀번호 라벨"),
        text("passwordConfirmLabel", "비밀번호 확인 라벨"),
        text("nameLabel", "이름 라벨"),
        text("phoneLabel", "전화번호 라벨"),
        text("submitLabel", "회원가입 버튼 문구"),
      ];

    // 로그인 / 로그아웃 버튼
    case "customerLoginLogoutButton":
      return [text("title", "버튼 텍스트")];

    case "storeMenu":
      return [
        textarea("items", "메뉴 목록"),
        textarea("labelHtml", "메뉴 텍스트 스타일"),
      ];

    default:
      return [];
  }
}

// 편집 가능한 내부 컴포넌트 추출
export function getSectionEditableComponents(
  components: LayoutComponent[],
): LayoutComponent[] {
  return components.flatMap((component) => {
    if (isLayoutContainer(component)) {
      return getSectionEditableComponents(component.children);
    }

    return getSectionContentFields(component).length > 0 ? [component] : [];
  });
}

// 원본과 인스턴스 변경 내용 병합
export function applySectionOverrides(
  components: LayoutComponent[],
  overrides?: SectionOverrides,
): LayoutComponent[] {
  if (!overrides || Object.keys(overrides).length === 0) {
    return components;
  }

  return components.map((component) => {
    // 중첩된 Flex, Grid, Container 등
    if (isLayoutContainer(component)) {
      return {
        ...component,

        children: applySectionOverrides(component.children, overrides),
      };
    }

    const override = overrides[component.id];

    if (!override || override.type !== component.type) {
      return component;
    }

    const nextProps = {
      ...component.props,
    } as Record<string, unknown>;

    // 허용된 속성만 변경
    getSectionContentFields(component).forEach(({ key }) => {
      const value = override.props[key];

      // 이미지 URL 배열
      if (key === "urls") {
        if (
          Array.isArray(value) &&
          value.every((url) => typeof url === "string")
        ) {
          nextProps[key] =
            component.type === "image" ? value.slice(0, 1) : [...value];
        }

        return;
      }

      // 일반 문자열
      if (typeof value === "string") {
        nextProps[key] = value;
      }
    });

    return {
      ...component,
      props: nextProps,
    } as LayoutComponent;
  });
}
