import { createElement, useEffect } from "react";
import {
  AlertCircle,
  AlignLeft,
  Badge,
  Box,
  Code2,
  Heading1,
  IdCard,
  ImageIcon,
  Images,
  Layers,
  Link2,
  Menu,
  MessageSquareText,
  Minus,
  MousePointerClick,
  MoveVertical,
  PlaySquare,
  ShapesIcon,
  ShoppingCart,
  Store,
  TextQuote,
} from "lucide-react";
import { z } from "zod";
import ShoppingmallEditor from "./components/editor/ShoppingmallEditor";
import { FAKE_IMAGE_SLIDER_URLS, FAKE_IMAGE_URL } from "./data/data";
import RegistryFieldsEditor, {
  GlobalSectionPropertyEditor,
  ImageEditor,
  ImageGalleryEditor,
  ImageSliderEditor,
  ProductListEditor,
  StoreLogoEditor,
  StoreMenuEditor,
  SwiperProductListEditor,
  VideoEditor,
} from "./components/editor/edit/componentEditors";
import ProductReviewListRenderer, {
  ButtonRenderer,
  CheckboxRenderer,
  CodeEditorRenderer,
  DividerRenderer,
  HeadingRenderer,
  ImageGalleryRenderer,
  ImageRenderer,
  ImageSliderRenderer,
  InputRenderer,
  LinkRenderer,
  QuillRenderer,
  RadioRenderer,
  SelectRenderer,
  SpacerRenderer,
  TextareaRenderer,
  VideoRenderer,
  ShapeRenderer,
  ProductListRenderer,
  CartButtonRenderer,
  ProductPriceRenderer,
  ProductNameRenderer,
  ProductDescriptionRenderer,
  ProductAddToCartRenderer,
  ProductQuantityRenderer,
  ProductVariantSelectorComponentRenderer,
  ProductImageRenderer,
  MypageTabButtonRenderer,
  LoginFormRenderer,
  CustomerLoginLogoutButtonRenderer,
  SignupFormRenderer,
  ReusableSectionRenderer,
  YouTubeRenderer,
  SwiperProductListRenderer,
  StoreLogoRenderer,
  StoreMenuRenderer,
  ImageSwiperSliderRenderer,
} from "./components/canvas/renderers";
import {
  exportAlertHtml,
  exportBadgeHtml,
  exportButtonHtml,
  exportCardHtml,
  exportCheckboxHtml,
  exportCodeEditorHtml,
  exportContainerHtml,
  exportDividerHtml,
  exportFlexHtml,
  exportFormHtml,
  exportGridHtml,
  exportHeadingHtml,
  exportImageGalleryHtml,
  exportImageHtml,
  exportImageSliderHtml,
  exportInputHtml,
  exportLinkHtml,
  exportQuillHtml,
  exportRadioHtml,
  exportSelectHtml,
  exportShapeHtml,
  exportSpacerHtml,
  exportStoreLogoHtml,
  exportTextareaHtml,
  exportVideoHtml,
  exportYouTubeHtml,
} from "./components/editor/utils/htmlexport/htmlExporters";
import type { EditorConfig } from "./components/editor/registry/componentRegistry";
import type { AlertVariant, BadgeVariant } from "./types/types";
import { Routes, Route } from "react-router-dom";
import StorefrontProductDetailPage from "./components/storefront/StorefrontProductDetailPage";
import StorefrontCartPage from "./components/storefront/StorefrontCartPage";
import StorefrontOrderCompletePage from "./components/storefront/StorefrontOrderCompletePage";
import StorefrontCheckoutPage from "./components/storefront/StorefrontCheckoutPage";
import { defaultProductCardTemplate } from "./components/storefront/template/defaultProductCardTemplate";
import StorefrontLayout from "./components/storefront/StorefrontLayout";
import AdminLoginPage from "./components/pages/AdminLoginPage";
import ProtectedAdminRoute from "./components/storefront/admin/ProtectedAdminRoute";
import StorefrontAdminPage from "./components/storefront/admin/StorefrontAdminPage";
import StorefrontMainPage from "./components/storefront/StorefrontMainPage";
import StorefrontAdminProductCreatePage from "./components/storefront/admin/StorefrontAdminProductCreatePage";
import StorefrontAdminProductUpdatePage from "./components/storefront/admin/StorefrontAdminProductUpdatePage";
import StorefrontReviewPage from "./components/storefront/StorefrontReviewPage";
import { useLogin } from "./context/usehooks";
import StorefrontMypagePage from "./components/storefront/StorefrontMypagePage";
import { EditorConfigProvider } from "./context/EditorConfigContext";
import StorefrontLoginPage from "./components/storefront/StorefrontLoginPage";
import ShoppingmallHomePage from "./components/pages/ShoppingmallHomePage";
import { BootstrapToastContainer } from "./components/editor/utils/toast/Toast";
import StorefrontSignupPage from "./components/storefront/StorefrontSignupPage";
import ShoppingmallCustomerHomePage from "./components/pages/ShoppingmallCustomerHomePage";
import { Analytics } from "@vercel/analytics/react";
import StorefrontCustomPage from "./components/storefront/StorefrontCustomPage";

const config = {
  components: {
    container: {
      label: "Container",
      description: "컴포넌트를 묶는 영역(기존 호환용)",
      icon: Box,
      supportsDisabled: false,
      propsSchema: z.object({
        direction: z.enum(["row", "column"]).optional(),
        gap: z.number().finite().optional(),
        justifyContent: z
          .enum([
            "flex-start",
            "center",
            "flex-end",
            "space-between",
            "space-around",
            "space-evenly",
          ])
          .optional(),
        alignItems: z
          .enum(["stretch", "flex-start", "center", "flex-end"])
          .optional(),
        maxWidth: z.number().finite().positive().optional(),
      }),
      fields: {
        direction: {
          type: "radio",
          label: "배치 방향",
          options: [
            { label: "가로", value: "row" },
            { label: "세로", value: "column" },
          ],
        },
        gap: {
          type: "number",
          label: "간격",
          min: 0,
        },
        justifyContent: {
          type: "select",
          label: "가로 정렬",
          options: [
            { label: "Start", value: "flex-start" },
            { label: "Center", value: "center" },
            { label: "End", value: "flex-end" },
            { label: "Space Between", value: "space-between" },
            { label: "Space Around", value: "space-around" },
            { label: "Space Evenly", value: "space-evenly" },
          ],
        },
        alignItems: {
          type: "select",
          label: "세로 정렬",
          options: [
            { label: "Stretch", value: "stretch" },
            { label: "Start", value: "flex-start" },
            { label: "Center", value: "center" },
            { label: "End", value: "flex-end" },
          ],
        },
        maxWidth: {
          type: "number",
          label: "최대 너비",
          min: 1,
        },
      },
      defaultProps: {
        direction: "column",
        gap: 0,
        justifyContent: "space-between",
        alignItems: "stretch",
        maxWidth: undefined,
      },
      createComponent: (id, props) => ({
        id,
        name: "Container",
        type: "container" as const,
        order: 0,
        props,
        style: {
          width: "100%",
          minHeight: 20,
          padding: 12,
        },
        children: [],
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      getSearchText: (component) => {
        if (component.type !== "container") {
          return "";
        }
        return "container 컨테이너";
      },
      exportHtml: exportContainerHtml,
    },

    grid: {
      label: "Grid",
      description: "Grid 레이아웃",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        columns: z.number().int().min(1).optional(),
        gap: z.number().finite().min(0).optional(),
      }),

      fields: {
        columns: {
          type: "number",
          label: "열 개수",
          min: 1,
          max: 12,
        },
        gap: {
          type: "number",
          label: "간격",
          min: 0,
        },
      },

      defaultProps: {
        columns: 2,
        gap: 8,
      },

      createComponent: (id, props) => ({
        id,
        name: "Grid",
        type: "grid" as const,
        order: 0,
        props,
        style: {
          width: "100%",
          minHeight: 20,
          padding: 12,
        },
        children: [],
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      getSearchText: (component) => {
        if (component.type !== "grid") {
          return "";
        }

        return [
          "grid",
          "그리드",
          "레이아웃",
          component.name,
          `${component.props.columns ?? 2} columns`,
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "grid") {
          return "";
        }

        return component.name?.trim() || "Grid";
      },

      exportHtml: exportGridHtml,
    },

    flex: {
      label: "Flex",
      description: "Flex 레이아웃",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        direction: z.enum(["row", "column"]).optional(),

        gap: z.number().finite().min(0).optional(),

        justifyContent: z
          .enum([
            "flex-start",
            "center",
            "flex-end",
            "space-between",
            "space-around",
            "space-evenly",
          ])
          .optional(),

        alignItems: z
          .enum(["flex-start", "center", "flex-end", "stretch"])
          .optional(),
      }),

      fields: {
        direction: {
          type: "radio",
          label: "방향",
          options: [
            {
              label: "가로",
              value: "row",
            },
            {
              label: "세로",
              value: "column",
            },
          ],
        },

        gap: {
          type: "number",
          label: "간격",
          min: 0,
        },

        justifyContent: {
          type: "select",
          label: "주축 정렬",
          options: [
            {
              label: "Start",
              value: "flex-start",
            },
            {
              label: "Center",
              value: "center",
            },
            {
              label: "End",
              value: "flex-end",
            },
            {
              label: "Space Between",
              value: "space-between",
            },
            {
              label: "Space Around",
              value: "space-around",
            },
            {
              label: "Space Evenly",
              value: "space-evenly",
            },
          ],
        },

        alignItems: {
          type: "select",
          label: "교차축 정렬",
          options: [
            {
              label: "Stretch",
              value: "stretch",
            },
            {
              label: "Start",
              value: "flex-start",
            },
            {
              label: "Center",
              value: "center",
            },
            {
              label: "End",
              value: "flex-end",
            },
          ],
        },
      },

      defaultProps: {
        direction: "row",
        gap: 8,
        justifyContent: "flex-start",
        alignItems: "stretch",
      },

      createComponent: (id, props) => ({
        id,
        name: "Flex",
        type: "flex" as const,
        order: 0,
        props,
        style: {
          width: "100%",
          minHeight: 20,
          padding: 12,
        },
        children: [],
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      getSearchText: (component) => {
        if (component.type !== "flex") {
          return "";
        }

        return [
          "flex",
          "플렉스",
          "레이아웃",
          component.name,
          component.props.direction,
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "flex") {
          return "";
        }

        return component.name?.trim() || "Flex";
      },

      exportHtml: exportFlexHtml,
    },

    form: {
      label: "Form",
      description: "폼 컨테이너",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        direction: z.enum(["row", "column"]).optional(),

        gap: z.number().finite().min(0).optional(),

        justifyContent: z
          .enum([
            "flex-start",
            "center",
            "flex-end",
            "space-between",
            "space-around",
            "space-evenly",
          ])
          .optional(),

        alignItems: z
          .enum(["stretch", "flex-start", "center", "flex-end"])
          .optional(),

        action: z.string().optional(),

        method: z.enum(["get", "post"]).optional(),
      }),

      fields: {
        direction: {
          type: "radio",
          label: "배치 방향",
          options: [
            {
              label: "가로",
              value: "row",
            },
            {
              label: "세로",
              value: "column",
            },
          ],
        },

        gap: {
          type: "number",
          label: "간격",
          min: 0,
        },

        justifyContent: {
          type: "select",
          label: "정렬",
          options: [
            {
              label: "Start",
              value: "flex-start",
            },
            {
              label: "Center",
              value: "center",
            },
            {
              label: "End",
              value: "flex-end",
            },
            {
              label: "Space Between",
              value: "space-between",
            },
          ],
        },

        alignItems: {
          type: "select",
          label: "세로 정렬",
          options: [
            {
              label: "Stretch",
              value: "stretch",
            },
            {
              label: "Start",
              value: "flex-start",
            },
            {
              label: "Center",
              value: "center",
            },
            {
              label: "End",
              value: "flex-end",
            },
          ],
        },

        action: {
          type: "text",
          label: "Action URL",
          placeholder: "/api/contact",
        },

        method: {
          type: "select",
          label: "Method",
          options: [
            {
              label: "POST",
              value: "post",
            },
            {
              label: "GET",
              value: "get",
            },
          ],
        },
      },

      defaultProps: {
        direction: "column",
        gap: 8,
        justifyContent: "flex-start",
        alignItems: "stretch",
        action: "",
        method: "post",
      },

      createComponent: (id, props) => ({
        id,
        name: "Form",
        type: "form" as const,
        order: 0,
        props,

        style: {
          width: "100%",
          minHeight: 40,
          padding: 12,
        },

        children: [],
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      getSearchText: () => "form 폼 입력 양식",

      getDisplayName: (component) => {
        if (component.type !== "form") {
          return "";
        }

        return component.name?.trim() || "Form";
      },

      exportHtml: exportFormHtml,
    },

    storeLogo: {
      label: "Store Logo",
      description: "쇼핑몰 로고",
      icon: Store,

      supportsDisabled: false,

      propsSchema: z.object({
        logoUrl: z.string(),
        text: z.string(),
        homeUrl: z.string(),
      }),

      fields: {
        logoUrl: {
          type: "text",
          label: "로고 이미지 URL",
          placeholder: "https://example.com/logo.png",
        },

        text: {
          type: "text",
          label: "쇼핑몰 이름",
          placeholder: "SHOP LOGO",
        },

        homeUrl: {
          type: "text",
          label: "홈페이지 이동 주소",
          placeholder: "/",
        },
      },

      defaultProps: {
        logoUrl: "",
        text: "SHOP LOGO",
        homeUrl: "",
      },

      createComponent: (id, props) => ({
        id,
        name: "Store Logo",
        type: "storeLogo" as const,
        order: 0,
        props,

        layout: {
          widthMode: "fixed",
          width: 160,
          widthUnit: "px",

          heightMode: "fixed",
          height: 48,
          heightUnit: "px",
        },

        style: {},

        contentStyle: {
          fontSize: 24,
          fontWeight: 700,
          color: "#212529",
        },
      }),

      editor: (context, fields) =>
        createElement(StoreLogoEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "storeLogo") {
          return null;
        }

        return createElement(StoreLogoRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "storeLogo") {
          return "";
        }

        return [
          component.name,
          component.props.text,
          "storeLogo",
          "logo",
          "쇼핑몰",
          "로고",
        ].join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "storeLogo") {
          return "";
        }

        return component.name?.trim() || "Store Logo";
      },

      exportHtml: exportStoreLogoHtml,
    },

    storeMenu: {
      label: "Store Menu",

      description: "쇼핑몰 페이지 이동 메뉴",

      icon: Menu,

      supportsDisabled: false,

      propsSchema: z.object({
        items: z.string(),
        labelHtml: z.string().optional(),
        direction: z.enum(["row", "column"]),
        gap: z.number().min(0),
      }),

      fields: {
        items: {
          type: "textarea",
          label: "메뉴 목록",
          placeholder:
            "HOME|/\nABOUT|/about\n- 회사소개|/about\n- 오시는 길|/location",
        },

        direction: {
          type: "radio",
          label: "배치 방향",
          options: [
            {
              label: "가로",
              value: "row",
            },
            {
              label: "세로",
              value: "column",
            },
          ],
        },

        gap: {
          type: "number",
          label: "메뉴 간격",
          min: 0,
        },
      },

      defaultProps: {
        items: [
          "HOME|/",
          "ABOUT|/about",
          "- 회사소개|/about",
          "- 브랜드 스토리|/brand",
          "- 오시는 길|/location",
          "SHOP|/shop",
          "- 신상품|/new",
          "- 베스트 상품|/best",
          "MY PAGE|/mypage",
          "CART|/cart",
        ].join("\n"),
        labelHtml: "{}",

        direction: "row",
        gap: 24,
      },

      createComponent: (id, props) => ({
        id,
        name: "Store Menu",
        type: "storeMenu" as const,
        order: 0,
        props,

        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },

        style: {},

        contentStyle: {
          fontSize: 14,
          fontWeight: 500,
          color: "#212529",
          padding: 12,
        },
      }),

      editor: (context) =>
        createElement(StoreMenuEditor, {
          ...context,
        }),

      canvas: (component) => {
        if (component.type !== "storeMenu") {
          return null;
        }

        return createElement(StoreMenuRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "storeMenu") {
          return "";
        }

        return [
          component.name,
          component.props.items,
          "menu",
          "메뉴",
          "네비게이션",
        ].join(" ");
      },

      exportHtml: () => "",
    },

    globalSection: {
      label: "공통 섹션",
      description: "여러 페이지에서 재사용하는 공통 섹션",
      icon: Layers,
      supportsDisabled: false,

      propsSchema: z.object({
        templateId: z.number().int().positive(),

        overrides: z
          .record(
            z.string(),
            z.object({
              type: z.string(),

              props: z.record(
                z.string(),
                z.union([z.string(), z.array(z.string())]),
              ),
            }),
          )
          .optional(),
      }),

      fields: {
        templateId: {
          type: "number",
          label: "템플릿 ID",
          min: 1,
        },
      },

      defaultProps: {
        templateId: 0,
        overrides: {},
      },

      createComponent: (id, props) => ({
        id,
        name: "공통 섹션",
        type: "globalSection",
        order: 0,
        props: {
          templateId: Number(props.templateId),
          overrides: props.overrides ?? {},
        },
      }),

      editor: (context) =>
        createElement(GlobalSectionPropertyEditor, {
          ...context,
        }),

      canvas: (component) => {
        if (component.type !== "globalSection") {
          return null;
        }

        return createElement(ReusableSectionRenderer, { component });
      },

      getSearchText: (component) => {
        if (component.type !== "globalSection") {
          return "";
        }

        return `${component.name} ${component.props.templateId}`;
      },

      getDisplayName: (component) => component.name,

      exportHtml: () => "",
    },

    heading: {
      label: "Heading",
      description: "제목 텍스트",
      icon: Heading1,
      supportsDisabled: false,
      propsSchema: z.object({
        text: z.string(),
        level: z.union([
          z.literal(1),
          z.literal(2),
          z.literal(3),
          z.literal(4),
          z.literal(5),
          z.literal(6),
        ]),
      }),

      fields: {
        text: {
          type: "text",
          label: "제목",
          placeholder: "제목을 입력하세요",
        },
        level: {
          type: "select",
          label: "Heading Level",
          options: [
            { label: "H1", value: 1 },
            { label: "H2", value: 2 },
            { label: "H3", value: 3 },
            { label: "H4", value: 4 },
            { label: "H5", value: 5 },
            { label: "H6", value: 6 },
          ],
        },
      },

      defaultProps: {
        text: "Heading",
        level: 2,
      },

      createComponent: (id, props) => ({
        id,
        name: "Heading",
        type: "heading" as const,
        order: 0,
        props,
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "heading") {
          return null;
        }

        return createElement(HeadingRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "heading") {
          return "";
        }

        return [
          component.props.text,
          `h${component.props.level}`,
          "heading",
          "제목",
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "heading") {
          return "";
        }

        return (
          component.props.text?.trim() || component.name?.trim() || "Heading"
        );
      },

      exportHtml: exportHeadingHtml,
    },

    textarea: {
      label: "TextArea",
      description: "일반 텍스트",
      icon: AlignLeft,
      supportsDisabled: true,
      propsSchema: z.object({
        value: z.string(),
        rows: z.number().int().positive().optional(),
        placeholder: z.string().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        value: {
          type: "textarea",
          label: "내용",
          placeholder: "내용을 입력하세요.",
        },
        rows: {
          type: "number",
          label: "행 수",
          min: 1,
        },
        placeholder: {
          type: "text",
          label: "Placeholder",
          placeholder: "내용을 입력하세요.",
        },
        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },
      defaultProps: {
        value: "",
        rows: 3,
        placeholder: "내용을 입력하세요.",
        disabled: false,
      },
      createComponent: (id, props) => ({
        id,
        name: "Textarea",
        type: "textarea" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "textarea") {
          return null;
        }

        return createElement(TextareaRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "textarea") {
          return "";
        }

        return [component.props.value, component.props.placeholder]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "textarea") {
          return "";
        }

        return (
          component.props.value?.trim() ||
          component.name?.trim() ||
          component.props.placeholder?.trim() ||
          "TextArea"
        );
      },

      exportHtml: exportTextareaHtml,
    },

    quill: {
      label: "Quill",
      description: "리치 텍스트",
      icon: TextQuote,
      supportsDisabled: true,
      propsSchema: z.object({
        value: z.string(),
        placeholder: z.string().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        value: {
          type: "quill",
          label: "내용",
          placeholder: "본문을 입력하세요.",
        },
        placeholder: {
          type: "text",
          label: "Placeholder",
          placeholder: "본문을 입력하세요.",
        },
        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },
      defaultProps: {
        value: "",
        placeholder: "본문을 입력하세요.",
        disabled: false,
      },
      createComponent: (id, props) => ({
        id,
        name: "RichText",
        type: "quill" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "quill") {
          return null;
        }

        return createElement(QuillRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "quill") {
          return "";
        }

        return [
          component.props.value
            ?.replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ")
            .trim(),
          component.props.placeholder,
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "quill") {
          return "";
        }

        const text = component.props.value
          ?.replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim();

        return (
          text ||
          component.name?.trim() ||
          component.props.placeholder?.trim() ||
          "Quill"
        );
      },

      exportHtml: exportQuillHtml,
    },

    button: {
      label: "Button",
      description: "버튼",
      icon: MousePointerClick,
      supportsDisabled: true,
      propsSchema: z.object({
        title: z.string(),
        disabled: z.boolean().optional(),
        action: z.object({
          type: z.enum(["none", "submit", "reset", "navigate"]),
          payload: z.string().nullable().optional(),
        }),
      }),
      fields: {
        title: {
          type: "text",
          label: "버튼명",
          placeholder: "버튼",
        },
        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },
      defaultProps: {
        title: "버튼",
        disabled: false,
        action: {
          type: "none",
          payload: null,
        },
      },
      createComponent: (id, props) => ({
        id,
        name: "Button",
        type: "button" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "button") {
          return null;
        }

        return createElement(ButtonRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "button") {
          return "";
        }

        return component.props.title ?? "";
      },

      getDisplayName: (component) => {
        if (component.type !== "button") {
          return "";
        }

        return (
          component.props.title?.trim() || component.name?.trim() || "Button"
        );
      },

      exportHtml: exportButtonHtml,
    },

    image: {
      label: "Image",
      description: "이미지",
      icon: ImageIcon,
      supportsDisabled: true,
      propsSchema: z.object({
        urls: z
          .array(z.string())
          .max(1, "Image 컴포넌트는 이미지 1개만 허용됩니다."),
        maxCount: z.number().int().positive().optional(),
        disabled: z.boolean().optional(),
      }),
      fields: {
        urls: {
          type: "text",
          label: "이미지 URL",
          placeholder: "https://example.com/image.jpg",
        },
        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },
      defaultProps: {
        urls: [FAKE_IMAGE_URL],
        maxCount: 1,
        disabled: false,
      },
      createComponent: (id, props) => ({
        id,
        name: "Image",
        type: "image" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context) => createElement(ImageEditor, context),
      canvas: (component) => {
        if (component.type !== "image") {
          return null;
        }
        return createElement(ImageRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "image") {
          return "";
        }
        return "image 이미지";
      },
      exportHtml: exportImageHtml,
    },

    imageGallery: {
      label: "Image Gallery",
      description: "여러 이미지를 갤러리로 표시",
      icon: Images,
      supportsDisabled: true,
      propsSchema: z.object({
        urls: z.array(z.string()),
        columns: z.number().int().positive().optional(),
        gap: z.number().finite().nonnegative().optional(),
        objectFit: z.enum(["cover", "contain", "fill"]).optional(),
        borderRadius: z.number().finite().nonnegative().optional(),
      }),
      fields: {
        columns: {
          type: "number",
          label: "열 개수",
          min: 1,
        },
        gap: {
          type: "number",
          label: "간격",
          min: 0,
        },
        objectFit: {
          type: "select",
          label: "이미지 맞춤",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
            { label: "Fill", value: "fill" },
          ],
        },
        borderRadius: {
          type: "number",
          label: "둥근 모서리",
          min: 0,
        },
      },
      defaultProps: {
        urls: FAKE_IMAGE_SLIDER_URLS,
        columns: 3,
        gap: 8,
        objectFit: "cover",
        borderRadius: 8,
      },
      createComponent: (id, props) => ({
        id,
        name: "ImageGallery",
        type: "imageGallery" as const,
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
        style: {
          width: "100%",
        },
      }),
      editor: (context) => createElement(ImageGalleryEditor, context),
      canvas: (component) => {
        if (component.type !== "imageGallery") {
          return null;
        }
        return createElement(ImageGalleryRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "imageGallery") {
          return "";
        }
        return ["image gallery", "gallery", "이미지 갤러리", "갤러리"].join(
          " ",
        );
      },
      exportHtml: exportImageGalleryHtml,
    },

    imageSlider: {
      label: "Image Slider",
      description: "여러 이미지를 슬라이드",
      icon: Images,
      supportsDisabled: true,
      propsSchema: z.object({
        urls: z.array(z.string()),
        autoplay: z.boolean().optional(),
        interval: z.number().finite().positive().optional(),
        showArrows: z.boolean().optional(),
        showDots: z.boolean().optional(),
        loop: z.boolean().optional(),
      }),
      fields: {
        autoplay: {
          type: "checkbox",
          label: "자동 재생",
        },
        interval: {
          type: "number",
          label: "재생 간격",
          min: 100,
        },
        showArrows: {
          type: "checkbox",
          label: "화살표 표시",
        },
        showDots: {
          type: "checkbox",
          label: "인디케이터 표시",
        },
        loop: {
          type: "checkbox",
          label: "반복 재생",
        },
      },
      defaultProps: {
        urls: FAKE_IMAGE_SLIDER_URLS,
        autoplay: true,
        interval: 3000,
        showArrows: true,
        showDots: true,
        loop: true,
      },
      createComponent: (id, props) => ({
        id,
        name: "ImageSlider",
        type: "imageSlider" as const,
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "fixed",
          height: 320,
        },
        style: {
          width: "100%",
        },
      }),
      editor: (context) => createElement(ImageSliderEditor, context),
      canvas: (component) => {
        if (component.type !== "imageSlider") {
          return null;
        }
        return createElement(ImageSliderRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "imageSlider") {
          return "";
        }
        return [
          "image slider",
          "slider",
          "carousel",
          "이미지 슬라이더",
          "슬라이더",
        ].join(" ");
      },
      exportHtml: exportImageSliderHtml,
    },

    imageSwiperSlider: {
      label: "Image Swiper Slider",
      description: "터치 및 드래그를 지원하는 이미지 슬라이더",
      icon: Images,
      supportsDisabled: true,

      propsSchema: z.object({
        urls: z.array(z.string()),
        autoplay: z.boolean().optional(),
        interval: z.number().finite().positive().optional(),
        showArrows: z.boolean().optional(),
        showDots: z.boolean().optional(),
        loop: z.boolean().optional(),
      }),

      fields: {
        autoplay: {
          type: "checkbox",
          label: "자동 재생",
        },

        interval: {
          type: "number",
          label: "재생 간격(ms)",
          min: 500,
        },

        showArrows: {
          type: "checkbox",
          label: "화살표 표시",
        },

        showDots: {
          type: "checkbox",
          label: "인디케이터 표시",
        },

        loop: {
          type: "checkbox",
          label: "반복 재생",
        },
      },

      defaultProps: {
        urls: [...FAKE_IMAGE_SLIDER_URLS],
        autoplay: true,
        interval: 3000,
        showArrows: true,
        showDots: true,
        loop: true,
      },

      createComponent: (id, props) => ({
        id,
        name: "Image Swiper Slider",
        type: "imageSwiperSlider" as const,
        order: 0,
        props,

        layout: {
          widthMode: "fill",
          heightMode: "fixed",
          height: 320,
        },

        style: {
          width: "100%",
        },

        contentStyle: {},
      }),

      editor: (context) => createElement(ImageSliderEditor, context),

      canvas: (component) => {
        if (component.type !== "imageSwiperSlider") {
          return null;
        }

        return createElement(ImageSwiperSliderRenderer, { component });
      },

      getSearchText: (component) => {
        if (component.type !== "imageSwiperSlider") {
          return "";
        }

        return [
          component.name,
          ...component.props.urls,
          "swiper",
          "slider",
          "carousel",
          "이미지",
          "스와이퍼",
          "슬라이더",
        ].join(" ");
      },

      exportHtml: exportImageSliderHtml,
    },

    video: {
      label: "Video",
      description: "동영상",
      icon: PlaySquare,
      supportsDisabled: true,
      propsSchema: z.object({
        src: z.string(),
        controls: z.boolean().optional(),
        autoplay: z.boolean().optional(),
        muted: z.boolean().optional(),
        loop: z.boolean().optional(),
      }),
      fields: {
        src: {
          type: "text",
          label: "동영상 URL",
          placeholder: "https://example.com/video.mp4",
        },
        controls: {
          type: "checkbox",
          label: "컨트롤 표시",
        },
        autoplay: {
          type: "checkbox",
          label: "자동 재생",
        },
        muted: {
          type: "checkbox",
          label: "음소거",
        },
        loop: {
          type: "checkbox",
          label: "반복 재생",
        },
      },
      defaultProps: {
        src: "",
        controls: true,
        autoplay: false,
        muted: false,
        loop: false,
      },
      createComponent: (id, props) => ({
        id,
        name: "Video",
        type: "video" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
        contentStyle: {
          width: "100%",
          borderRadius: 8,
        },
      }),
      editor: (context) => createElement(VideoEditor, context),
      canvas: (component) => {
        if (component.type !== "video") {
          return null;
        }
        return createElement(VideoRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "video") {
          return "";
        }
        return [component.props.src, "video", "동영상", "영상"]
          .filter(Boolean)
          .join(" ");
      },
      exportHtml: exportVideoHtml,
    },

    youtube: {
      label: "YouTube",
      description: "유튜브 영상을 페이지에 삽입합니다.",
      icon: PlaySquare,
      supportsDisabled: true,

      propsSchema: z.object({
        url: z.string(),
        autoplay: z.boolean().optional(),
        loop: z.boolean().optional(),
      }),

      fields: {
        url: {
          type: "text",
          label: "동영상 URL",
          placeholder: "https://www.youtube.com/watch?v=...",
        },
        autoplay: {
          type: "checkbox",
          label: "자동 재생",
        },
        loop: {
          type: "checkbox",
          label: "반복 재생",
        },
      },

      defaultProps: {
        url: "",
        autoplay: false,
        loop: false,
      },

      createComponent: (id, props) => ({
        id,
        name: "YouTube",
        type: "youtube" as const,
        order: 0,
        props,
        contentStyle: {
          width: "100%",
          borderRadius: 8,
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "youtube") {
          return null;
        }

        return createElement(YouTubeRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "youtube") {
          return "";
        }

        return [component.name, component.props.url, "youtube", "유튜브"]
          .filter(Boolean)
          .join(" ");
      },

      exportHtml: exportYouTubeHtml,
    },

    link: {
      label: "Link",
      description: "링크",
      icon: Link2,
      supportsDisabled: true,
      propsSchema: z.object({
        title: z.string(),
        linkType: z.enum(["url", "email", "tel"]),
        value: z.string(),
        newWindow: z.boolean().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        title: {
          type: "text",
          label: "표시할 텍스트",
          placeholder: "링크",
        },
        linkType: {
          type: "select",
          label: "링크 종류",
          options: [
            { label: "Url", value: "url" },
            { label: "Email", value: "email" },
            { label: "Tel", value: "tel" },
          ],
        },
        value: {
          type: "text",
          label: "URL",
          placeholder: "https://example.com",
        },
        newWindow: {
          type: "checkbox",
          label: "새 창에서 열기",
        },
        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },
      defaultProps: {
        title: "링크",
        linkType: "url",
        value: "",
        newWindow: false,
        disabled: false,
      },
      createComponent: (id, props) => ({
        id,
        name: "Link",
        type: "link" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
        contentStyle: {
          color: "#0d6efd",
          textDecoration: "underline",
          cursor: "pointer",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "link") {
          return null;
        }

        return createElement(LinkRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "link") {
          return "";
        }

        return [
          component.props.title,
          component.props.value,
          component.props.linkType,
          "link",
          "링크",
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "link") {
          return "";
        }

        return (
          component.props.value?.trim() ||
          component.props.title?.trim() ||
          component.name?.trim() ||
          "Link"
        );
      },

      exportHtml: exportLinkHtml,
    },

    divider: {
      label: "Divider",
      description: "구분선",
      icon: Minus,
      supportsDisabled: false,
      propsSchema: z.object({
        thickness: z.number().finite().positive().optional(),
        color: z.string().optional(),
        lineStyle: z.enum(["solid", "dashed", "dotted"]).optional(),
      }),
      fields: {
        thickness: {
          type: "number",
          label: "두께",
          min: 1,
        },
        color: {
          type: "text",
          label: "색상",
          placeholder: "#dee2e6",
        },
        lineStyle: {
          type: "select",
          label: "선 스타일",
          options: [
            { label: "Solid", value: "solid" },
            { label: "Dashed", value: "dashed" },
            { label: "Dotted", value: "dotted" },
          ],
        },
      },
      defaultProps: {
        thickness: 3,
        color: "#dee2e6",
        lineStyle: "solid",
      },
      createComponent: (id, props) => ({
        id,
        name: "Divider",
        type: "divider" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "divider") {
          return null;
        }
        return createElement(DividerRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "divider") {
          return "";
        }
        return "divider 구분선 선";
      },
      exportHtml: exportDividerHtml,
    },

    spacer: {
      label: "Spacer",
      description: "여백",
      icon: MoveVertical,
      supportsDisabled: false,
      propsSchema: z.object({
        height: z.number().finite().nonnegative(),
      }),
      fields: {
        height: {
          type: "number",
          label: "높이",
          min: 0,
        },
      },
      defaultProps: {
        height: 32,
      },
      createComponent: (id, props) => ({
        id,
        name: "Spacer",
        type: "spacer" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "spacer") {
          return null;
        }
        return createElement(SpacerRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "spacer") {
          return "";
        }
        return "spacer 여백 공백";
      },
      exportHtml: exportSpacerHtml,
    },

    codeEditor: {
      label: "Highlighter",
      description: "코드 편집기",
      icon: Code2,
      supportsDisabled: true,
      propsSchema: z.object({
        value: z.string(),
        language: z.enum(["css", "html", "javascript", "typescript", "json"]),
        readOnly: z.boolean().optional(),
      }),
      fields: {
        value: {
          type: "code",
          label: "초기 코드",
          placeholder: "코드를 입력하세요",
        },
        language: {
          type: "select",
          label: "언어",
          options: [
            { label: "JavaScript", value: "javascript" },
            { label: "TypeScript", value: "typescript" },
            { label: "HTML", value: "html" },
            { label: "CSS", value: "css" },
            { label: "JSON", value: "json" },
          ],
        },
        readOnly: {
          type: "checkbox",
          label: "읽기 전용",
        },
      },
      defaultProps: {
        value: `const hello = "Hello World";\n\nconsole.log(hello);`,
        language: "javascript",
        readOnly: false,
      },
      createComponent: (id, props) => ({
        id,
        name: "CodeEditor",
        type: "codeEditor" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
        contentStyle: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "codeEditor") {
          return null;
        }
        return createElement(CodeEditorRenderer, {
          component,
        });
      },
      getSearchText: (component) => {
        if (component.type !== "codeEditor") {
          return "";
        }
        return [
          component.props.value,
          component.props.language,
          "code editor",
          "code",
          "코드",
          "하이라이터",
        ]
          .filter(Boolean)
          .join(" ");
      },
      exportHtml: exportCodeEditorHtml,
    },

    input: {
      label: "Input",
      description: "입력 필드",
      icon: AlignLeft,
      supportsDisabled: true,

      propsSchema: z.object({
        value: z.string(),
        inputType: z
          .enum(["text", "email", "password", "number", "tel", "url"])
          .optional(),

        placeholder: z.string().optional(),
        name: z.string().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        value: {
          type: "text",
          label: "기본값",
        },

        inputType: {
          type: "select",
          label: "Input Type",
          options: [
            { label: "Text", value: "text" },
            { label: "Email", value: "email" },
            { label: "Password", value: "password" },
            { label: "Number", value: "number" },
            { label: "Tel", value: "tel" },
            { label: "URL", value: "url" },
          ],
        },

        placeholder: {
          type: "text",
          label: "Placeholder",
        },

        name: {
          type: "text",
          label: "Name",
        },

        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },

      defaultProps: {
        value: "",
        inputType: "text",
        placeholder: "입력하세요.",
        name: "",
        disabled: false,
      },

      createComponent: (id, props) => ({
        id,
        name: "Input",
        type: "input" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "input") {
          return null;
        }

        return createElement(InputRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "input") {
          return "";
        }

        return [
          component.props.value,
          component.props.placeholder,
          component.props.name,
          "input",
          "입력",
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "input") {
          return "";
        }

        return (
          component.props.name?.trim() ||
          component.props.placeholder?.trim() ||
          component.name?.trim() ||
          "Input"
        );
      },

      exportHtml: exportInputHtml,
    },

    select: {
      label: "Select",
      description: "선택 박스",
      icon: MoveVertical,
      supportsDisabled: true,

      propsSchema: z.object({
        value: z.string(),
        options: z.string(),
        name: z.string().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        value: {
          type: "text",
          label: "선택값",
        },

        options: {
          type: "textarea",
          label: "옵션",
          placeholder: "서울\n부산\n대구",
        },

        name: {
          type: "text",
          label: "Name",
        },

        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },

      defaultProps: {
        value: "",
        options: "옵션 1\n옵션 2\n옵션 3",
        name: "",
        disabled: false,
      },

      createComponent: (id, props) => ({
        id,
        name: "Select",
        type: "select" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "select") {
          return null;
        }

        return createElement(SelectRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "select") {
          return "";
        }

        return [component.props.options, component.props.name, "select", "선택"]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "select") {
          return "";
        }

        return (
          component.props.name?.trim() || component.name?.trim() || "Select"
        );
      },

      exportHtml: exportSelectHtml,
    },

    checkbox: {
      label: "Checkbox",
      description: "체크박스",
      icon: MousePointerClick,
      supportsDisabled: true,

      propsSchema: z.object({
        label: z.string(),
        checked: z.boolean().optional(),
        name: z.string().optional(),
        value: z.string().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        label: {
          type: "text",
          label: "Label",
        },

        checked: {
          type: "checkbox",
          label: "기본 체크",
        },

        name: {
          type: "text",
          label: "Name",
        },

        value: {
          type: "text",
          label: "Value",
        },

        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },

      defaultProps: {
        label: "체크박스",
        checked: false,
        name: "",
        value: "on",
        disabled: false,
      },

      createComponent: (id, props) => ({
        id,
        name: "Checkbox",
        type: "checkbox" as const,
        order: 0,
        props,
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "checkbox") {
          return null;
        }

        return createElement(CheckboxRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "checkbox") {
          return "";
        }

        return [
          component.props.label,
          component.props.name,
          "checkbox",
          "체크박스",
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "checkbox") {
          return "";
        }

        return (
          component.props.label?.trim() || component.name?.trim() || "Checkbox"
        );
      },

      exportHtml: exportCheckboxHtml,
    },

    radio: {
      label: "Radio",
      description: "라디오 버튼",
      icon: Badge,
      supportsDisabled: true,

      propsSchema: z.object({
        label: z.string(),
        checked: z.boolean().optional(),
        name: z.string().optional(),
        value: z.string().optional(),
        disabled: z.boolean().optional(),
      }),

      fields: {
        label: {
          type: "text",
          label: "Label",
        },

        checked: {
          type: "checkbox",
          label: "기본 선택",
        },

        name: {
          type: "text",
          label: "Group Name",
        },

        value: {
          type: "text",
          label: "Value",
        },

        disabled: {
          type: "checkbox",
          label: "비활성화",
        },
      },

      defaultProps: {
        label: "라디오",
        checked: false,
        name: "radio-group",
        value: "option",
        disabled: false,
      },

      createComponent: (id, props) => ({
        id,
        name: "Radio",
        type: "radio" as const,
        order: 0,
        props,
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "radio") {
          return null;
        }

        return createElement(RadioRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "radio") {
          return "";
        }

        return [component.props.label, component.props.name, "radio", "라디오"]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "radio") {
          return "";
        }

        return (
          component.props.label?.trim() || component.name?.trim() || "Radio"
        );
      },

      exportHtml: exportRadioHtml,
    },

    card: {
      label: "Card",
      description: "카드",
      icon: IdCard,
      supportsDisabled: false,
      propsSchema: z.object({
        title: z.string(),
        content: z.string(),
      }),
      fields: {
        title: {
          type: "text",
          label: "제목",
          placeholder: "카드 제목",
        },
        content: {
          type: "textarea",
          label: "내용",
          placeholder: "카드 내용을 입력하세요.",
        },
      },
      defaultProps: {
        title: "Card Title",
        content: "Card Content",
      },
      createComponent: (id, props) => ({
        id,
        name: "Card",
        type: "card" as const,
        order: 0,
        props,
        style: {
          width: "100%",
          padding: 16,
          border: "1px solid #dee2e6",
          borderRadius: 8,
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),
      canvas: (component) => {
        const props = component.props as {
          title: string;
          content: string;
        };
        return createElement(
          "div",
          { style: { ...component.contentStyle } },
          createElement(
            "h3",
            {
              style: {
                margin: "0 0 8px",
              },
            },
            props.title,
          ),
          createElement("div", null, props.content),
        );
      },
      getSearchText: (component) => {
        const props = component.props as {
          title: string;
          content: string;
        };
        return [props.title, props.content, "card", "카드"]
          .filter(Boolean)
          .join(" ");
      },
      getDisplayName: (component) => {
        const props = component.props as {
          title: string;
        };
        return props.title?.trim() || component.name?.trim() || "Card";
      },
      exportHtml: exportCardHtml,
    },

    badge: {
      label: "Badge",
      description: "배지",
      icon: Badge,
      supportsDisabled: false,
      propsSchema: z.object({
        text: z.string(),
        variant: z.enum([
          "primary",
          "secondary",
          "success",
          "danger",
          "warning",
          "info",
          "light",
          "dark",
        ] as BadgeVariant[]),
      }),
      fields: {
        text: {
          type: "text",
          label: "텍스트",
          placeholder: "Badge",
        },
        variant: {
          type: "select",
          label: "스타일",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Success", value: "success" },
            { label: "Danger", value: "danger" },
            { label: "Warning", value: "warning" },
            { label: "Info", value: "info" },
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
          ],
        },
      },
      defaultProps: {
        text: "Badge",
        variant: "primary",
      },
      createComponent: (id, props) => ({
        id,
        name: "Badge",
        type: "badge" as const,
        order: 0,
        props,
        style: {
          display: "inline-block",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),
      canvas: (component) => {
        const props = component.props as {
          text: string;
          variant: BadgeVariant;
        };
        return createElement(
          "span",
          {
            style: {
              display: "inline-block",
              padding: "4px 8px",
              borderRadius: 4,
              background:
                props.variant === "primary"
                  ? "#0d6efd"
                  : props.variant === "secondary"
                    ? "#6c757d"
                    : props.variant === "success"
                      ? "#198754"
                      : props.variant === "danger"
                        ? "#dc3545"
                        : props.variant === "warning"
                          ? "#ffc107"
                          : props.variant === "info"
                            ? "#0dcaf0"
                            : props.variant === "light"
                              ? "#f8f9fa"
                              : "#212529",
              color:
                props.variant === "warning" || props.variant === "light"
                  ? "#000"
                  : "#fff",
              ...component.contentStyle,
            },
          },
          props.text,
        );
      },
      getSearchText: (component) => {
        const props = component.props as {
          text: string;
          variant: BadgeVariant;
        };
        return [props.text, props.variant, "badge", "배지"]
          .filter(Boolean)
          .join(" ");
      },
      getDisplayName: (component) => {
        const props = component.props as {
          text: string;
        };
        return props.text?.trim() || component.name?.trim() || "Badge";
      },
      exportHtml: exportBadgeHtml,
    },

    alert: {
      label: "Alert",
      description: "알림 메시지",
      icon: AlertCircle,
      supportsDisabled: false,
      propsSchema: z.object({
        message: z.string(),
        variant: z.enum([
          "primary",
          "secondary",
          "success",
          "danger",
          "warning",
          "info",
          "light",
          "dark",
        ] as AlertVariant[]),
        dismissible: z.boolean(),
      }),
      fields: {
        message: {
          type: "textarea",
          label: "메시지",
          placeholder: "알림 메시지를 입력하세요.",
        },
        variant: {
          type: "select",
          label: "타입",
          options: [
            { label: "Primary", value: "primary" },
            { label: "Secondary", value: "secondary" },
            { label: "Success", value: "success" },
            { label: "Danger", value: "danger" },
            { label: "Warning", value: "warning" },
            { label: "Info", value: "info" },
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
          ],
        },
        dismissible: {
          type: "checkbox",
          label: "닫기 버튼 표시",
        },
      },
      defaultProps: {
        message: "알림 메시지입니다.",
        variant: "info",
        dismissible: true,
      },
      createComponent: (id, props) => ({
        id,
        name: "Alert",
        type: "alert" as const,
        order: 0,
        props,
        style: {
          width: "100%",
        },
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),
      canvas: (component) => {
        const props = component.props as {
          message: string;
          variant: AlertVariant;

          dismissible: boolean;
        };
        const background =
          props.variant === "primary"
            ? "#0d6efd"
            : props.variant === "secondary"
              ? "#6c757d"
              : props.variant === "success"
                ? "#d1e7dd"
                : props.variant === "danger"
                  ? "#f8d7da"
                  : props.variant === "warning"
                    ? "#fff3cd"
                    : props.variant === "info"
                      ? "#cff4fc"
                      : props.variant === "light"
                        ? "#f8f9fa"
                        : "#212529";
        const color =
          props.variant === "primary"
            ? "#fff"
            : props.variant === "secondary"
              ? "#fff"
              : props.variant === "success"
                ? "#0f5132"
                : props.variant === "danger"
                  ? "#842029"
                  : props.variant === "warning"
                    ? "#664d03"
                    : props.variant === "info"
                      ? "#055160"
                      : props.variant === "light"
                        ? "#000"
                        : "#fff";

        return createElement(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: "12px 16px",
              borderRadius: 6,
              background,
              color,
              ...component.contentStyle,
            },
          },
          createElement("span", null, props.message),
          props.dismissible
            ? createElement(
                "span",
                {
                  style: {
                    fontSize: 18,
                    fontWeight: 700,
                    cursor: "pointer",
                  },
                },
                "×",
              )
            : null,
        );
      },
      getSearchText: (component) => {
        const props = component.props as {
          message: string;
          variant: AlertVariant;
        };
        return [props.message, props.variant, "alert", "알림"]
          .filter(Boolean)
          .join(" ");
      },
      getDisplayName: (component) => {
        const props = component.props as {
          message: string;
        };
        return props.message?.trim() || component.name?.trim() || "Alert";
      },
      exportHtml: exportAlertHtml,
    },
    shape: {
      label: "Shape",
      description: "도형 모양",
      icon: ShapesIcon,
      supportsDisabled: true,
      propsSchema: z.object({
        shapeType: z.enum([
          "rectangle",
          "rounded",
          "ellipse",
          "triangle",
          "diamond",
          "pentagon",
          "hexagon",
          "star",
          "arrow-right",
          "chevron",
          "parallelogram",
        ]),
        fill: z.string().optional(),
        stroke: z.string().optional(),
        strokeWidth: z.number().optional(),
        content: z.string().optional(),
        fontSize: z.number().optional(),
      }),
      fields: {
        shapeType: {
          type: "select",
          label: "Shape",
          options: [
            {
              label: "Rectangle",
              value: "rectangle",
            },
            {
              label: "Rounded",
              value: "rounded",
            },
            {
              label: "Ellipse",
              value: "ellipse",
            },
            {
              label: "Triangle",
              value: "triangle",
            },
            {
              label: "Diamond",
              value: "diamond",
            },
            {
              label: "Pentagon",
              value: "pentagon",
            },
            {
              label: "Hexagon",
              value: "hexagon",
            },
            {
              label: "Star",
              value: "star",
            },
            {
              label: "Arrow Right",
              value: "arrow-right",
            },
            {
              label: "Chevron",
              value: "chevron",
            },
            {
              label: "Parallelogram",
              value: "parallelogram",
            },
          ],
        },
        content: {
          type: "quill",
          label: "Content",
          placeholder: "텍스트를 입력하세요",
        },
        fontSize: {
          type: "number",
          label: "Font Size",
          min: 6,
          max: 100,
        },
        fill: {
          type: "color",
          label: "Fill",
        },
        stroke: {
          type: "color",
          label: "Stroke",
        },
        strokeWidth: {
          type: "number",
          label: "Stroke Width",
          min: 0,
          max: 20,
        },
      },
      defaultProps: {
        shapeType: "rectangle",
        fill: "#6f42c1",
        stroke: "#4c2889",
        strokeWidth: 2,
        content: "",
        fontSize: 16,
      },
      createComponent: (id, props) => ({
        id,
        type: "shape",
        name: "Shape",
        order: 0,
        props,
        layout: {
          widthMode: "fixed",
          heightMode: "fixed",
          width: 160,
          height: 100,
        },
        style: {},
      }),
      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, { ...context, fields }),
      canvas: (component) => {
        if (component.type !== "shape") {
          return null;
        }
        return createElement(ShapeRenderer, { component });
      },
      exportHtml: exportShapeHtml,
    },
    productList: {
      label: "Product List",
      description: "스토어 상품 목록",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
        limit: z.number().int().min(1).max(100),
        categoryId: z.number().int().positive().nullable().optional(),
        columns: z.number().int().min(1).max(6).optional(),
        gap: z.number().min(0).max(100).optional(),
        cardPadding: z.number().min(0).max(100).optional(),
        cardBorderRadius: z.number().min(0).max(100).optional(),

        sort: z
          .enum(["LATEST", "PRICE_ASC", "PRICE_DESC", "NAME_ASC"])
          .optional(),
        showSoldOut: z.boolean().optional(),

        cardTemplate: z
          .array(
            z.discriminatedUnion("type", [
              z.object({
                id: z.string(),
                type: z.literal("productDetailButton"),
                enabled: z.boolean().optional(),
                props: z.object({
                  label: z.string(),
                }),
              }),
              z.object({
                id: z.string(),
                type: z.literal("variantSelector"),
                enabled: z.boolean().optional(),
                props: z.object({
                  placeholder: z.string(),
                }),
              }),
              z.object({
                id: z.string(),
                type: z.literal("addToCartButton"),
                enabled: z.boolean().optional(),
                props: z.object({
                  label: z.string(),
                }),
              }),
              z.object({
                id: z.string(),
                type: z.literal("productImage"),
                enabled: z.boolean().optional(),
                props: z.object({
                  height: z.number().min(40).max(1000),
                  objectFit: z.enum(["cover", "contain"]),
                  borderRadius: z.number().min(0).max(100),
                }),
              }),

              z.object({
                id: z.string(),
                type: z.literal("productName"),
                enabled: z.boolean().optional(),
                props: z.object({
                  fontSize: z.number(),
                  fontWeight: z.number(),
                }),
              }),

              z.object({
                id: z.string(),
                type: z.literal("productBrand"),
                enabled: z.boolean().optional(),
                props: z.object({
                  fontSize: z.number(),
                }),
              }),

              z.object({
                id: z.string(),
                type: z.literal("price"),
                enabled: z.boolean().optional(),
                props: z.object({
                  fontSize: z.number(),
                  fontWeight: z.number(),
                }),
              }),
            ]),
          )
          .optional(),
      }),

      fields: {
        title: {
          type: "text",
          label: "제목",
          placeholder: "상품",
        },
        limit: {
          type: "number",
          label: "상품 개수",
          min: 1,
          max: 100,
        },
      },

      defaultProps: {
        title: "상품",
        limit: 8,
        categoryId: null,
        columns: 4,
        gap: 16,
        cardPadding: 16,
        cardBorderRadius: 8,
        sort: "LATEST",
        showSoldOut: true,
        cardTemplate: defaultProductCardTemplate,
      },

      createComponent: (id, props) => ({
        id,
        name: "ProductList",
        type: "productList" as const,
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
        style: {
          width: "100%",
        },
      }),

      editor: (context) => createElement(ProductListEditor, context),
      canvas: (component) => {
        if (component.type !== "productList") {
          return null;
        }

        return createElement(ProductListRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "productList") {
          return "";
        }

        return [
          component.props.title,
          "product",
          "product list",
          "상품",
          "상품 목록",
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "productList") {
          return "";
        }

        return (
          component.props.title?.trim() ||
          component.name?.trim() ||
          "ProductList"
        );
      },

      exportHtml: () => {
        return "";
      },
    },

    swiperProductList: {
      label: "Swiper Product List",
      description: "스와이퍼 스토어 상품 목록",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
        limit: z.number().int().min(1).max(100),
        categoryId: z.number().int().positive().nullable().optional(),
        columns: z.number().int().min(1).max(6).optional(),
        gap: z.number().min(0).max(100).optional(),
        cardPadding: z.number().min(0).max(100).optional(),
        cardBorderRadius: z.number().min(0).max(100).optional(),

        sort: z
          .enum(["LATEST", "PRICE_ASC", "PRICE_DESC", "NAME_ASC"])
          .optional(),
        showSoldOut: z.boolean().optional(),

        cardTemplate: z
          .array(
            z.discriminatedUnion("type", [
              z.object({
                id: z.string(),
                type: z.literal("productDetailButton"),
                enabled: z.boolean().optional(),
                props: z.object({
                  label: z.string(),
                }),
              }),
              z.object({
                id: z.string(),
                type: z.literal("variantSelector"),
                enabled: z.boolean().optional(),
                props: z.object({
                  placeholder: z.string(),
                }),
              }),
              z.object({
                id: z.string(),
                type: z.literal("addToCartButton"),
                enabled: z.boolean().optional(),
                props: z.object({
                  label: z.string(),
                }),
              }),
              z.object({
                id: z.string(),
                type: z.literal("productImage"),
                enabled: z.boolean().optional(),
                props: z.object({
                  height: z.number().min(40).max(1000),
                  objectFit: z.enum(["cover", "contain"]),
                  borderRadius: z.number().min(0).max(100),
                }),
              }),

              z.object({
                id: z.string(),
                type: z.literal("productName"),
                enabled: z.boolean().optional(),
                props: z.object({
                  fontSize: z.number(),
                  fontWeight: z.number(),
                }),
              }),

              z.object({
                id: z.string(),
                type: z.literal("productBrand"),
                enabled: z.boolean().optional(),
                props: z.object({
                  fontSize: z.number(),
                }),
              }),

              z.object({
                id: z.string(),
                type: z.literal("price"),
                enabled: z.boolean().optional(),
                props: z.object({
                  fontSize: z.number(),
                  fontWeight: z.number(),
                }),
              }),
            ]),
          )
          .optional(),
      }),

      fields: {
        title: {
          type: "text",
          label: "제목",
          placeholder: "상품",
        },
        limit: {
          type: "number",
          label: "상품 개수",
          min: 1,
          max: 100,
        },
      },

      defaultProps: {
        title: "상품",
        limit: 8,
        categoryId: null,
        columns: 4,
        gap: 16,
        cardPadding: 16,
        cardBorderRadius: 8,
        sort: "LATEST",
        showSoldOut: true,
        cardTemplate: defaultProductCardTemplate,
      },

      createComponent: (id, props) => ({
        id,
        name: "SwiperProductList",
        type: "swiperProductList" as const,
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
        style: {
          width: "100%",
        },
      }),

      editor: (context) => createElement(SwiperProductListEditor, context),
      canvas: (component) => {
        if (component.type !== "swiperProductList") {
          return null;
        }

        return createElement(SwiperProductListRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "swiperProductList") {
          return "";
        }

        return [
          component.props.title,
          "product",
          "product list",
          "상품",
          "상품 목록",
        ]
          .filter(Boolean)
          .join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "swiperProductList") {
          return "";
        }

        return (
          component.props.title?.trim() ||
          component.name?.trim() ||
          "SwiperProductList"
        );
      },

      exportHtml: () => {
        return "";
      },
    },

    cartButton: {
      label: "장바구니 버튼",
      description: "스토어 장바구니 페이지로 이동하는 버튼입니다.",
      icon: ShoppingCart,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
      }),

      fields: {
        title: {
          label: "버튼 텍스트",
          type: "text",
        },
      },

      defaultProps: {
        title: "장바구니",
      },

      createComponent: (id, props) => ({
        id,
        name: "장바구니 버튼",
        type: "cartButton",
        order: 0,
        props,
        layout: {
          x: 0,
          y: 0,
          width: 160,
          height: 48,
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "cartButton") {
          return null;
        }

        return createElement(CartButtonRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "cartButton") {
          return "";
        }

        return [component.props.title].filter(Boolean).join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "cartButton") {
          return "";
        }

        return component.props.title?.trim() || component.name?.trim();
      },

      exportHtml: () => {
        return "";
      },
    },
    productName: {
      label: "상품명",
      description: "현재 상품의 이름",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        fontSize: z.number().min(8).max(100),
        fontWeight: z.number().min(100).max(900),
      }),

      fields: {
        fontSize: {
          type: "number",
          label: "글자 크기",
          min: 8,
          max: 100,
        },
        fontWeight: {
          type: "number",
          label: "글자 굵기",
          min: 100,
          max: 900,
        },
      },

      defaultProps: {
        fontSize: 28,
        fontWeight: 700,
      },

      createComponent: (id, props) => ({
        id,
        name: "상품명",
        type: "productName",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productName") {
          return null;
        }

        return createElement(ProductNameRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },

    productDescription: {
      label: "상품 설명",
      description: "현재 상품의 설명",
      icon: AlignLeft,
      supportsDisabled: false,

      propsSchema: z.object({
        fontSize: z.number().min(8).max(100),
      }),

      fields: {
        fontSize: {
          type: "number",
          label: "글자 크기",
          min: 8,
          max: 100,
        },
      },

      defaultProps: {
        fontSize: 14,
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 설명",
        type: "productDescription",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productDescription") {
          return null;
        }

        return createElement(ProductDescriptionRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },

    productPrice: {
      label: "상품 가격",
      description: "현재 상품 또는 선택 옵션의 가격",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        fontSize: z.number().min(8).max(100),
        fontWeight: z.number().min(100).max(900),
      }),

      fields: {
        fontSize: {
          type: "number",
          label: "글자 크기",
          min: 8,
          max: 100,
        },
        fontWeight: {
          type: "number",
          label: "글자 굵기",
          min: 100,
          max: 900,
        },
      },

      defaultProps: {
        fontSize: 24,
        fontWeight: 700,
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 가격",
        type: "productPrice",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productPrice") {
          return null;
        }

        return createElement(ProductPriceRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },
    productImage: {
      label: "상품 이미지",
      description: "현재 상품의 대표 이미지",
      icon: ImageIcon,
      supportsDisabled: false,

      propsSchema: z.object({
        height: z.number().min(40).max(1000),
        objectFit: z.enum(["cover", "contain"]),
        borderRadius: z.number().min(0).max(100),
      }),

      fields: {
        height: {
          type: "number",
          label: "높이",
          min: 40,
          max: 1000,
        },
        objectFit: {
          type: "select",
          label: "이미지 맞춤",
          options: [
            { label: "Cover", value: "cover" },
            { label: "Contain", value: "contain" },
          ],
        },
        borderRadius: {
          type: "number",
          label: "둥근 모서리",
          min: 0,
          max: 100,
        },
      },

      defaultProps: {
        height: 480,
        objectFit: "cover",
        borderRadius: 8,
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 이미지",
        type: "productImage",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productImage") {
          return null;
        }

        return createElement(ProductImageRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },

    productVariantSelector: {
      label: "상품 옵션",
      description: "현재 상품의 옵션 선택",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        placeholder: z.string(),
      }),

      fields: {
        placeholder: {
          type: "text",
          label: "안내 문구",
          placeholder: "옵션 선택",
        },
      },

      defaultProps: {
        placeholder: "옵션 선택",
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 옵션",
        type: "productVariantSelector",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productVariantSelector") {
          return null;
        }

        return createElement(ProductVariantSelectorComponentRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },

    productQuantity: {
      label: "상품 수량",
      description: "장바구니에 담을 상품 수량",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        label: z.string(),
      }),

      fields: {
        label: {
          type: "text",
          label: "라벨",
        },
      },

      defaultProps: {
        label: "수량",
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 수량",
        type: "productQuantity",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productQuantity") {
          return null;
        }

        return createElement(ProductQuantityRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },

    productAddToCart: {
      label: "상품 장바구니",
      description: "현재 상품을 장바구니에 추가",
      icon: ShoppingCart,
      supportsDisabled: false,

      propsSchema: z.object({
        label: z.string(),
      }),

      fields: {
        label: {
          type: "text",
          label: "버튼 텍스트",
        },
      },

      defaultProps: {
        label: "장바구니 담기",
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 장바구니",
        type: "productAddToCart",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productAddToCart") {
          return null;
        }

        return createElement(ProductAddToCartRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },
    productReviewList: {
      label: "상품 리뷰 목록",
      description: "현재 상품의 리뷰 카드와 평균 별점을 표시합니다.",
      icon: MessageSquareText,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
        showSummary: z.boolean(),
        showDate: z.boolean(),
      }),

      fields: {
        title: {
          type: "text",
          label: "제목",
          placeholder: "상품 리뷰",
        },
        showSummary: {
          type: "checkbox",
          label: "평균 별점 표시",
        },
        showDate: {
          type: "checkbox",
          label: "작성 날짜 표시",
        },
      },

      defaultProps: {
        title: "상품 리뷰",
        showSummary: true,
        showDate: true,
      },

      createComponent: (id, props) => ({
        id,
        name: "상품 리뷰 목록",
        type: "productReviewList",
        order: 0,
        props,
        layout: {
          widthMode: "fill",
          heightMode: "auto",
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "productReviewList") {
          return null;
        }

        return createElement(ProductReviewListRenderer, {
          component,
        });
      },

      exportHtml: () => "",
    },
    mypageTabButton: {
      label: "마이페이지 탭 버튼",
      description: "마이페이지 오른쪽 패널을 선택합니다.",
      icon: MousePointerClick,
      supportsDisabled: false,

      propsSchema: z.object({
        tabId: z.string().min(1),
        label: z.string(),
      }),

      fields: {
        tabId: { type: "text", label: "탭 ID" },
        label: { type: "text", label: "버튼 텍스트" },
      },

      defaultProps: {
        tabId: "orders",
        label: "주문 내역",
      },

      createComponent: (id, props) => ({
        id,
        name: "마이페이지 탭",
        type: "mypageTabButton",
        order: 0,
        props,
        layout: { x: 0, y: 0, w: 180, h: 48 },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) =>
        component.type === "mypageTabButton"
          ? createElement(MypageTabButtonRenderer, { component })
          : null,

      exportHtml: () => "",
    },
    loginForm: {
      label: "고객 로그인 폼",
      description: "스토어 고객 로그인 기능",
      icon: IdCard,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
        emailLabel: z.string(),
        passwordLabel: z.string(),
        submitLabel: z.string(),
      }),

      fields: {
        title: { type: "text", label: "로그인 제목" },
        emailLabel: { type: "text", label: "이메일 라벨" },
        passwordLabel: { type: "text", label: "비밀번호 라벨" },
        submitLabel: { type: "text", label: "로그인 버튼 문구" },
      },

      defaultProps: {
        title: "로그인",
        emailLabel: "이메일",
        passwordLabel: "비밀번호",
        submitLabel: "로그인",
      },

      createComponent: (id, props) => ({
        id,
        name: "고객 로그인 폼",
        type: "loginForm",
        order: 0,
        props,
        layout: {
          x: 0,
          y: 0,
          width: 420,
          height: 340,
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) =>
        component.type === "loginForm"
          ? createElement(LoginFormRenderer, { component })
          : null,

      exportHtml: () => "",
    },
    signupForm: {
      label: "고객 회원가입 폼",
      description: "스토어 고객 회원가입 기능",
      icon: IdCard,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
        emailLabel: z.string(),
        passwordLabel: z.string(),
        passwordConfirmLabel: z.string(),
        nameLabel: z.string(),
        phoneLabel: z.string(),
        submitLabel: z.string(),
      }),

      fields: {
        title: { type: "text", label: "회원가입 제목" },
        emailLabel: { type: "text", label: "이메일 라벨" },
        passwordLabel: { type: "text", label: "비밀번호 라벨" },
        passwordConfirmLabel: { type: "text", label: "비밀번호 확인 라벨" },
        nameLabel: { type: "text", label: "이름 라벨" },
        phoneLabel: { type: "text", label: "전화번호 라벨" },
        submitLabel: { type: "text", label: "회원가입 버튼 문구" },
      },

      defaultProps: {
        title: "회원가입",
        emailLabel: "이메일",
        passwordLabel: "비밀번호",
        passwordConfirmLabel: "비밀번호 확인",
        nameLabel: "이름",
        phoneLabel: "전화번호",
        submitLabel: "회원가입",
      },

      createComponent: (id, props) => ({
        id,
        name: "고객 회원가입 폼",
        type: "signupForm",
        order: 0,
        props,
        layout: {
          x: 0,
          y: 0,
          width: 420,
          height: 340,
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) =>
        component.type === "signupForm"
          ? createElement(SignupFormRenderer, { component })
          : null,

      exportHtml: () => "",
    },
    customerLoginLogoutButton: {
      label: "로그인/로그아웃 버튼",
      description: "스토어에서 로그인 및 로그아웃하는 버튼입니다.",
      icon: Box,
      supportsDisabled: false,

      propsSchema: z.object({
        title: z.string(),
      }),

      fields: {
        title: {
          label: "버튼 텍스트",
          type: "text",
        },
      },

      defaultProps: {
        title: "로그인/로그아웃",
      },

      createComponent: (id, props) => ({
        id,
        name: "로그인/로그아웃 버튼",
        type: "customerLoginLogoutButton",
        order: 0,
        props,
        layout: {
          x: 0,
          y: 0,
          width: 160,
          height: 48,
        },
      }),

      editor: (context, fields) =>
        createElement(RegistryFieldsEditor, {
          ...context,
          fields,
        }),

      canvas: (component) => {
        if (component.type !== "customerLoginLogoutButton") {
          return null;
        }

        return createElement(CustomerLoginLogoutButtonRenderer, {
          component,
        });
      },

      getSearchText: (component) => {
        if (component.type !== "customerLoginLogoutButton") {
          return "";
        }

        return [component.props.title].filter(Boolean).join(" ");
      },

      getDisplayName: (component) => {
        if (component.type !== "customerLoginLogoutButton") {
          return "";
        }

        return (
          component.props.title?.trim() ||
          component.name?.trim() ||
          "로그인/로그아웃 버튼"
        );
      },

      exportHtml: () => "",
    },
  } satisfies EditorConfig["components"],
} satisfies EditorConfig;

function App() {
  const { setIsAdminLogin, setIsCustomerLogin } = useLogin();

  useEffect(() => {
    const adminAccessToken = localStorage.getItem("adminAccessToken");
    const customerAccessToken = localStorage.getItem("customerAccessToken");

    if (adminAccessToken) {
      setIsAdminLogin(true);
    } else {
      setIsAdminLogin(false);
    }

    if (customerAccessToken) {
      setIsCustomerLogin(true);
    } else {
      setIsCustomerLogin(false);
    }
  }, [setIsAdminLogin, setIsCustomerLogin]);

  return (
    <>
      <Routes>
        <Route path="/" element={<ShoppingmallHomePage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/stores" element={<ShoppingmallCustomerHomePage />} />
        <Route element={<ProtectedAdminRoute />}>
          <Route
            path="/admin/store/:storeId/storefront"
            element={
              <StorefrontAdminPage componentRegistry={config.components} />
            }
          />
          <Route
            path="/admin/store/:storeId/products/new"
            element={<StorefrontAdminProductCreatePage />}
          />
          <Route
            path="/admin/store/:storeId/products/:productId/edit"
            element={<StorefrontAdminProductUpdatePage />}
          />
          <Route
            path="/builder/store/:storeId/:pageId/:versionId/pageType/:pageType"
            element={<ShoppingmallEditor config={config} />}
          />
          <Route
            path="/builder/store/:storeId/templateType/:templateType/template/:templateId"
            element={<ShoppingmallEditor config={config} />}
          />
        </Route>
        <Route
          path="/store/:storeId"
          element={
            <EditorConfigProvider config={config}>
              <StorefrontLayout />
            </EditorConfigProvider>
          }
        >
          <Route index element={<StorefrontMainPage config={config} />} />
          <Route
            path="login"
            element={<StorefrontLoginPage config={config} />}
          />
          <Route
            path="signup"
            element={<StorefrontSignupPage config={config} />}
          />
          <Route
            path="products/:slug"
            element={<StorefrontProductDetailPage config={config} />}
          />
          <Route path="cart" element={<StorefrontCartPage />} />
          <Route path="checkout" element={<StorefrontCheckoutPage />} />
          <Route
            path="orders/:orderId/complete"
            element={<StorefrontOrderCompletePage />}
          />
          <Route path="reviews" element={<StorefrontReviewPage />} />
          <Route path="mypage" element={<StorefrontMypagePage />} />
          <Route
            path=":slug"
            element={<StorefrontCustomPage config={config} />}
          />
        </Route>
      </Routes>
      <BootstrapToastContainer />
      <Analytics />
    </>
  );
}

export default App;
