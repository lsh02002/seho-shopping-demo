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
export function getSectionContentFields(
  component: LayoutComponent,
): EditableField[] {
  switch (component.type) {
    case "heading":
      return [
        {
          key: "text",
          field: {
            type: "text",
            label: "제목",
          },
        },
      ];

    case "textarea":
      return [
        {
          key: "value",
          field: {
            type: "textarea",
            label: "내용",
          },
        },
      ];

    case "quill":
      return [
        {
          key: "value",
          field: {
            type: "quill",
            label: "내용",
          },
        },
      ];

    case "image":
      return [
        {
          key: "urls",
          field: {
            type: "text",
            label: "이미지 URL",
          },
        },
      ];

    case "imageGallery":
    case "imageSlider":
      return [
        {
          key: "urls",
          field: {
            type: "textarea",
            label: "이미지 목록",
          },
        },
      ];

    case "button":
      return [
        {
          key: "title",
          field: {
            type: "text",
            label: "버튼 텍스트",
          },
        },
      ];

    case "link":
      return [
        {
          key: "title",
          field: {
            type: "text",
            label: "링크 텍스트",
          },
        },
        {
          key: "value",
          field: {
            type: "text",
            label: "링크 주소",
          },
        },
      ];

    case "storeLogo":
      return [
        {
          key: "logoUrl",
          field: {
            type: "text",
            label: "로고 URL",
          },
        },
        {
          key: "text",
          field: {
            type: "text",
            label: "쇼핑몰 이름",
          },
        },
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
