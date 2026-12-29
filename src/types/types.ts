import type { CSSProperties, Dispatch, SetStateAction } from "react";

export const CONTAINER_TYPES = ["container", "grid", "flex", "form"] as const;
export type ContainerType = (typeof CONTAINER_TYPES)[number];
export type CanvasComponent = Exclude<LayoutComponent, { type: ContainerType }>;

export type CanvasViewport = "desktop" | "tablet" | "mobile";
export type LeftPanelTab = "components" | "layers" | "slides";

export type ComponentType = LayoutComponent["type"];
export type ContainerDirection = "row" | "column";
export type LinkType = "url" | "tel" | "email";

export type SizeMode =
  | "auto"
  | "fill"
  | "fixed"
  | "min-content"
  | "max-content"
  | "fit-content";

export type StateBindingTarget = "text" | "value" | "visible";

export interface StateBinding {
  target: StateBindingTarget;
  stateKey: string;
}
export interface ComponentLayout {
  position?: "relative" | "absolute";
  widthMode?: SizeMode;
  widthUnit?: CSSLengthUnit;
  heightMode?: SizeMode;
  heightUnit?: CSSLengthUnit;
  width?: number | string;
  height?: number | string;
  x?: number;
  y?: number;
  positionParentId?: string | null;
  zIndex?: number;
}

export type ContainerJustifyContent =
  | "flex-start"
  | "center"
  | "flex-end"
  | "space-between"
  | "space-around"
  | "space-evenly";

export type ContainerAlignItems =
  | "stretch"
  | "flex-start"
  | "center"
  | "flex-end";

export type CodeLanguage =
  | "css"
  | "html"
  | "javascript"
  | "typescript"
  | "json";

export type ComponentJsEvent =
  | "click"
  | "dblclick"
  | "mouseenter"
  | "mouseleave"
  | "focus"
  | "blur"
  | "input"
  | "change";

export interface ComponentJsAction {
  id: string;
  event: ComponentJsEvent;
  code: string;
  targetComponentId?: string;
  enabled?: boolean;
  stopPropagation?: boolean;
  preventDefault?: boolean;
}

export type BaseComponent<
  TType extends string = string,
  TProps = Record<string, unknown>,
> = {
  id: string;
  name: string;
  type: TType;
  order: number;
  props: TProps;
  layout?: ComponentLayout;
  style?: CSSProperties;
  contentStyle?: CSSProperties;
  jsActions?: ComponentJsAction[];
  customCss?: string;

  stateBindings?: StateBinding[];
};
export interface ButtonComponent extends BaseComponent {
  type: "button";

  props: {
    title: string;
    disabled?: boolean;

    action: {
      type: "submit" | "reset" | "navigate" | "none";
      payload?: string | null;
    };
  };
}

export interface HeadingComponent extends BaseComponent {
  type: "heading";

  props: {
    text: string;
    level: 1 | 2 | 3 | 4 | 5 | 6;
  };
}

export interface TextAreaComponent extends BaseComponent {
  type: "textarea";

  props: {
    value: string;
    rows?: number;
    placeholder?: string;
    disabled?: boolean;
  };
}

export interface InputComponent extends BaseComponent {
  type: "input";

  props: {
    value: string;
    inputType?: "text" | "email" | "password" | "number" | "tel" | "url";
    placeholder?: string;
    name?: string;
    disabled?: boolean;
  };
}

export interface SelectComponent extends BaseComponent {
  type: "select";

  props: {
    value: string;
    options: string;
    name?: string;
    disabled?: boolean;
  };
}

export interface CheckboxComponent extends BaseComponent {
  type: "checkbox";

  props: {
    label: string;
    checked?: boolean;
    name?: string;
    value?: string;
    disabled?: boolean;
  };
}

export interface RadioComponent extends BaseComponent {
  type: "radio";

  props: {
    label: string;
    checked?: boolean;
    name?: string;
    value?: string;
    disabled?: boolean;
  };
}

export interface FormComponent extends BaseComponent {
  type: "form";

  props: {
    direction?: "row" | "column";
    gap?: number;
    justifyContent?: ContainerJustifyContent;
    alignItems?: ContainerAlignItems;
    action?: string;
    method?: "get" | "post";
  };

  children: LayoutComponent[];
}

export interface QuillComponent extends BaseComponent {
  type: "quill";

  props: {
    value: string;
    placeholder?: string;
    disabled?: boolean;
  };
}

export interface ImageComponent extends BaseComponent {
  type: "image";

  props: {
    urls: string[];
    maxCount?: number;
    disabled?: boolean;
  };
}

export interface StoreLogoComponent extends BaseComponent {
  type: "storeLogo";

  props: {
    logoUrl: string;
    text: string;
    homeUrl: string;
  };
}

export interface LinkComponent extends BaseComponent {
  type: "link";

  props: {
    title: string;
    linkType: LinkType;
    // URL / 전화번호 / 이메일 주소
    value: string;
    // URL일 때 새 창
    newWindow?: boolean;
    disabled?: boolean;
  };
}

export interface ContainerComponent extends BaseComponent {
  type: "container";

  props: {
    direction?: "row" | "column";
    gap?: number;
    justifyContent?: ContainerJustifyContent;
    alignItems?: ContainerAlignItems;
    maxWidth?: number;
  };
  children: LayoutComponent[];
}

export interface GridComponent extends BaseComponent {
  type: "grid";
  props: {
    columns?: number;
    gap?: number;
  };
  children: LayoutComponent[];
}

export interface FlexComponent extends BaseComponent {
  type: "flex";

  props: {
    direction?: "row" | "column";
    gap?: number;

    justifyContent?:
      | "flex-start"
      | "center"
      | "flex-end"
      | "space-between"
      | "space-around"
      | "space-evenly";

    alignItems?: "flex-start" | "center" | "flex-end" | "stretch";

    mypageTabId?: string;
  };

  children: LayoutComponent[];
}

export interface DividerComponent extends BaseComponent {
  type: "divider";

  props: {
    thickness?: number;
    color?: string;
    lineStyle?: "solid" | "dashed" | "dotted";
  };
}

export interface SpacerComponent extends BaseComponent {
  type: "spacer";

  props: {
    height: number;
  };
}
export interface VideoComponent extends BaseComponent {
  type: "video";

  props: {
    src: string;
    controls?: boolean;
    autoplay?: boolean;
    muted?: boolean;
    loop?: boolean;
  };
}

export interface CodeEditorComponent extends BaseComponent {
  type: "codeEditor";

  props: {
    value: string;
    language: CodeLanguage;
    readOnly?: boolean;
  };
}

export interface ImageGalleryComponent extends BaseComponent {
  type: "imageGallery";

  props: {
    urls: string[];
    columns?: number;
    gap?: number;
    objectFit?: "cover" | "contain" | "fill";
    borderRadius?: number;
  };
}

export interface ImageSliderComponent extends BaseComponent {
  type: "imageSlider";

  props: {
    urls: string[];
    autoplay?: boolean;
    interval?: number;
    showDots?: boolean;
    showArrows?: boolean;
    loop?: boolean;
  };
}

export interface ImageSwiperSliderComponent extends BaseComponent {
  type: "imageSwiperSlider";

  props: ImageSliderComponent["props"];
}

export interface CardComponent extends BaseComponent {
  type: "card";

  props: {
    title?: string;
    content?: string;
  };
}

// Alert

export type AlertVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "light"
  | "dark";

export interface AlertComponent extends BaseComponent {
  type: "alert";

  props: {
    message: string;
    variant?: AlertVariant;
  };
}

// Badge

export type BadgeVariant =
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "light"
  | "dark";

export interface BadgeComponent extends BaseComponent {
  type: "badge";

  props: {
    text: string;
    variant?: BadgeVariant;
  };
}

export type ShapeType =
  | "rectangle"
  | "rounded"
  | "circle"
  | "ellipse"
  | "triangle"
  | "diamond"
  | "pentagon"
  | "hexagon"
  | "star"
  | "arrow-right"
  | "chevron"
  | "parallelogram";

export interface ShapeComponent extends BaseComponent {
  type: "shape";

  props: {
    shapeType?: ShapeType;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    content?: string;
    fontSize?: number;
  };
}

export interface YouTubeComponent extends BaseComponent {
  type: "youtube";

  props: {
    url: string;
    autoplay?: boolean;
    loop?: boolean;
  };
}

export type ProductCardTemplateItem =
  | {
      id: string;
      type: "productDetailButton";
      enabled: boolean;
      props: {
        label: string;
      };
    }
  | {
      id: string;
      type: "variantSelector";
      enabled: boolean;
      props: {
        placeholder: string;
      };
    }
  | {
      id: string;
      type: "addToCartButton";
      enabled: boolean;
      props: {
        label: string;
      };
    }
  | {
      id: string;
      type: "productImage";
      enabled: boolean;
      props: {
        height: number;
        objectFit: "cover" | "contain";
        borderRadius: number;
      };
    }
  | {
      id: string;
      type: "productName";
      enabled: boolean;
      props: {
        fontSize: number;
        fontWeight: number;
      };
    }
  | {
      id: string;
      type: "productBrand";
      enabled: boolean;
      props: {
        fontSize: number;
      };
    }
  | {
      id: string;
      type: "price";
      enabled: boolean;
      props: {
        fontSize: number;
        fontWeight: number;
      };
    };

export interface ProductListComponent extends BaseComponent {
  type: "productList";
  props: {
    title: string;
    limit: number;
    categoryId?: number | null;
    columns?: number;
    gap?: number;
    cardPadding?: number;
    cardBorderRadius?: number;
    sort?: "LATEST" | "PRICE_ASC" | "PRICE_DESC" | "NAME_ASC";
    showSoldOut?: boolean;
    cardTemplate?: ProductCardTemplateItem[];
  };
}

export interface SwiperProductListComponent extends BaseComponent {
  type: "swiperProductList";
  props: {
    title: string;
    limit: number;
    categoryId?: number | null;
    columns?: number;
    gap?: number;
    cardPadding?: number;
    cardBorderRadius?: number;
    sort?: "LATEST" | "PRICE_ASC" | "PRICE_DESC" | "NAME_ASC";
    showSoldOut?: boolean;
    cardTemplate?: ProductCardTemplateItem[];
  };
}

export interface CartButtonComponent extends BaseComponent {
  type: "cartButton";
  props: {
    title: string;
  };
}

export interface ProductNameComponent extends BaseComponent {
  type: "productName";
  props: {
    fontSize: number;
    fontWeight: number;
  };
}

export interface ProductDescriptionComponent extends BaseComponent {
  type: "productDescription";
  props: {
    fontSize: number;
  };
}

export interface ProductPriceComponent extends BaseComponent {
  type: "productPrice";
  props: {
    fontSize: number;
    fontWeight: number;
  };
}

export interface ProductImageComponent extends BaseComponent {
  type: "productImage";
  props: {
    height: number;
    objectFit: "cover" | "contain";
    borderRadius: number;
  };
}

export interface ProductVariantSelectorComponent extends BaseComponent {
  type: "productVariantSelector";
  props: {
    placeholder: string;
  };
}

export interface ProductQuantityComponent extends BaseComponent {
  type: "productQuantity";
  props: {
    label: string;
  };
}

export interface ProductAddToCartComponent extends BaseComponent {
  type: "productAddToCart";
  props: {
    label: string;
  };
}

export interface ProductReviewListComponent extends BaseComponent {
  type: "productReviewList";
  props: {
    title: string;
    showSummary: boolean;
    showDate: boolean;
  };
}

export interface MypageTabButtonComponent extends BaseComponent {
  type: "mypageTabButton";

  props: {
    tabId: string;
    label: string;
  };
}

export interface LoginFormComponent extends BaseComponent {
  type: "loginForm";
  props: {
    title: string;
    emailLabel: string;
    passwordLabel: string;
    submitLabel: string;
  };
}

export interface SignupFormComponent extends BaseComponent {
  type: "signupForm";
  props: {
    title: string;
    emailLabel: string;
    passwordLabel: string;
    passwordConfirmLabel: string;
    nameLabel: string;
    phoneLabel: string;
    submitLabel: string;
  };
}

export interface CustomerLoginLogoutButtonComponent extends BaseComponent {
  type: "customerLoginLogoutButton";
  props: {
    title: string;
  };
}

export type SectionComponentOverride = {
  type: string;
  props: Record<string, string | string[]>;
};

export type SectionOverrides = Record<string, SectionComponentOverride>;

export interface GlobalSectionComponent extends BaseComponent {
  type: "globalSection";
  props: {
    templateId: number;
    overrides?: SectionOverrides;
  };
}

export interface StoreMenuComponent extends BaseComponent {
  type: "storeMenu";

  props: {
    items: string;
    labelHtml?: string;
    direction: "row" | "column";
    gap: number;
  };
}

export type LayoutComponent =
  | ButtonComponent
  | HeadingComponent
  | TextAreaComponent
  | InputComponent
  | SelectComponent
  | CheckboxComponent
  | RadioComponent
  | FormComponent
  | QuillComponent
  | ImageComponent
  | StoreLogoComponent
  | LinkComponent
  | GridComponent
  | FlexComponent
  | DividerComponent
  | SpacerComponent
  | VideoComponent
  | CodeEditorComponent
  | ImageGalleryComponent
  | ImageSliderComponent
  | ImageSwiperSliderComponent
  | CardComponent
  | AlertComponent
  | BadgeComponent
  | ContainerComponent
  | ShapeComponent
  | YouTubeComponent
  | ProductListComponent
  | SwiperProductListComponent
  | CartButtonComponent
  | ProductNameComponent
  | ProductDescriptionComponent
  | ProductPriceComponent
  | ProductImageComponent
  | ProductVariantSelectorComponent
  | ProductQuantityComponent
  | ProductAddToCartComponent
  | ProductReviewListComponent
  | MypageTabButtonComponent
  | LoginFormComponent
  | SignupFormComponent
  | CustomerLoginLogoutButtonComponent
  | GlobalSectionComponent
  | StoreMenuComponent;

export type ChildrenComponent = Extract<
  LayoutComponent,
  { children: LayoutComponent[] }
>;

export function isLayoutContainer(
  component: LayoutComponent,
): component is ChildrenComponent {
  return (
    CONTAINER_TYPES.includes(component.type as ContainerType) &&
    "children" in component &&
    Array.isArray(component.children)
  );
}

export interface HistoryState {
  past: LayoutComponent[][];
  present: LayoutComponent[];
  future: LayoutComponent[][];
}

export type ComponentsUpdater =
  | LayoutComponent[]
  | ((prev: LayoutComponent[]) => LayoutComponent[]);

export type TemplateFile =
  | {
      version: 1;
      templateType: "project";
      name: string;
      createdAt: string;
      components: LayoutComponent[];
    }
  | {
      version: 1;
      templateType: "component";
      name: string;
      createdAt: string;
      component: LayoutComponent;
    };

export type TemplateItem = {
  id: string;
  name: string;
  description?: string;
  components: LayoutComponent[];
  projectCustomCss?: string;
  createdAt?: string;
};

export type TemplateDragData = {
  type: "template";
  templateId: string;
};

export type FavoriteComponent = {
  id: string;
  sourceComponentId: string;
  name: string;
  component: LayoutComponent;
};

export const AUTOSAVE_KEY = "seho-shoppingmall-autosave";

export type AutoSaveData = {
  version: 1;
  savedAt: string;
  components: LayoutComponent[];
  projectCustomCss: string;
};

export type CommitHistory = (
  updater: (prev: LayoutComponent[]) => LayoutComponent[],
) => void;

export type SetComponents = (
  updater: LayoutComponent[] | ((prev: LayoutComponent[]) => LayoutComponent[]),
  recordHistory?: boolean,
) => void;

export type InsertTarget = {
  parentId: string | null;
  index: number;
} | null;

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type SelectionSetter = Dispatch<SetStateAction<string | null>>;
export type BooleanSetter = Dispatch<SetStateAction<boolean>>;
export type InsertTargetSetter = Dispatch<SetStateAction<InsertTarget>>;
export type FavoriteSetter = Dispatch<SetStateAction<FavoriteComponent[]>>;

export interface StorefrontPageVersion {
  id: number;
  versionNo: number;
  publishStatus: string;
  contentJson: string;
  createdAt: string;
}

export interface StorefrontPage {
  id: number;
  storeId: number;
  name: string;
  slug: string;
  pageType: string;
  versions?: StorefrontPageVersion[];
}

export interface StorefrontPageVersionResponse {
  id: number;
  pageId: number;
  version: number;
  publishStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  contentJson: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StorefrontContent {
  schemaVersion: number;
  components: LayoutComponent[];
}

export type ServerSaveStatus = "idle" | "saving" | "saved" | "error";

export interface PublicStorefrontPageResponse {
  pageId: number;
  storeId: number;
  slug: string;
  pageType: string;
  versionId: number;
  versionNo: number;
  contentJson: string;
}

export interface StorefrontProductVariant {
  variantId: number;
  productId: number;
  optionName: string;
  optionValue: string | null;
  sku: string;
  price: number;
  availableQuantity: number;
}

export interface StorefrontProduct {
  productId: number;
  storeId: number;
  categoryId: number | null;
  name: string;
  slug: string;
  brand: string | null;
  description: string | null;
  basePrice: number;
  currency: string;
  imageUrls: string[];
  variants: StorefrontProductVariant[];
}

export interface StorefrontCategory {
  categoryId: number;
  name: string;
}

export interface CartItemResponse {
  itemId: number;
  variantId: number;
  productId: number;
  productName: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  availableQuantity: number;
}
export interface CartResponse {
  cartId: number | null;
  storeId: number | null;
  customerId: number | null;
  items: CartItemResponse[];
  totalQuantity: number;
  totalPrice: number;
}
export interface CartAddRequest {
  variantId: number;
  quantity: number;
}

export interface AddCartItemRequest {
  variantId: number;
  quantity: number;
}

export interface GuestCartResponse {
  id: number;
  guestToken: string;
}

export interface AddGuestCartItemRequest {
  variantId: number;
  quantity: number;
}

export interface OrderRequest {
  couponCode: string | null;
  buyerName: string;
  buyerEmail: string;
  recipientName: string;
  recipientPhone: string;
  postalCode: string;
  address1: string;
  address2: string;
  deliveryMemo: string;
}

export interface OrderItemResponse {
  orderItemId?: number;
  variantId?: number;
  productName?: string;
  variantName?: string;
  quantity?: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderResponse {
  orderId: number;
  orderNumber: string;
  storeId: number;
  customerId: number | null;
  buyerName: string;
  buyerEmail: string;
  status: string;
  totalAmount: number;
  guestOrderToken: string;
  items: OrderItemResponse[];
  createdAt: string;
}

export interface PaymentResponse {
  paymentId: number;
  orderId: number;
  orderNumber: string;
  amount: number;
  status: string;
  createdAt: string;
}

export type StorefrontProductSort =
  | "LATEST"
  | "PRICE_ASC"
  | "PRICE_DESC"
  | "NAME_ASC";

export interface CreateStorefrontPageRequest {
  name: string;
  slug: string;
  pageType:
    | "PRODUCT_DETAIL"
    | "LANDING"
    | "HOME"
    | "MYPAGE"
    | "CATEGORY"
    | "LOGIN"
    | "SIGNUP"
    | "CUSTOM";
}

export type AdminProductRequest = {
  categoryId: number | null;
  name: string;
  slug: string;
  brand: string;
  description: string;
  basePrice: number;
  currency: string;
};

export type AdminCustomerResponse = {
  customerId: number;
  storeId: number;
  email: string;
  name: string;
  phone?: string | null;
  createdAt?: string | null;
  status: string;
};

export type AdminTenantResponse = {
  storeId: number;
  tenantId: number;
  email: string;
  name: string;
  createdAt?: string | null;
  role?: string;
};

export type ManagementTab =
  | "template-management"
  | "product-management"
  | "order-management"
  | "payment-management"
  | "review-management"
  | "member-management"
  | "custom-page-management";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "PAYMENT_FAILED"
  | "CANCELLED"
  | "PREPARING"
  | "SHIPPED"
  | "DELIVERED";

export type AdminOrderSummary = {
  orderId: number;
  orderNumber: string;
  storeId?: number;
  customerId?: number | null;
  buyerName?: string;
  buyerEmail?: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
};

export type AdminOrderDetail = AdminOrderSummary & {
  items?: {
    orderItemId: number;
    productName?: string;
    quantity?: number;
    unitPrice?: number;
  }[];
};

export type SpringPage<T> = {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};

export type ShipmentRequest = {
  carrier: string;
  trackingNumber: string;
};

export type ShipmentResponse = {
  shipmentId?: number;
  carrier?: string;
  trackingNumber?: string;
  status?: string;
};

export type AdminPaymentResponse = {
  paymentId: number;
  orderId: number;
  orderNumber: string;
  amount: number;
  status: string;
  createdAt: string;
};

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface CustomerLoginRequest {
  email: string;
  password: string;
}

export interface CustomerSignupRequest {
  email: string;
  password: string;
  passwordConfirm: string;
  name: string;
  phone?: string | null;
}

export interface AddGuestCartItemRequest {
  variantId: number;
  quantity: number;
}

export type StorefrontProductQuery = {
  categoryId?: number | null;
  sort?: "LATEST" | "PRICE_ASC" | "PRICE_DESC" | "NAME_ASC";
  limit?: number;
  showSoldOut?: boolean;
};

export type ReviewResponse = {
  reviewId: number;
  productId: number;
  productName: string;
  customerId: number;
  customerName: string;
  rating: number;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type ReviewSummaryResponse = {
  totalReviews: number;
  averageRating: number;
};

export type ReviewPageResponse = {
  content: ReviewResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
};

export type StoreStatus = "ACTIVE" | "INACTIVE" | "CLOSED";

export type StoreResponse = {
  id: number;
  tenantId: number;
  name: string;
  slug: string;
  currency: string;
  status: StoreStatus;
};

export const CSS_LENGTH_UNITS = [
  "px",
  "%",

  // Font relative
  "em",
  "rem",
  "ex",
  "rex",
  "ch",
  "rch",
  "cap",
  "rcap",
  "ic",
  "ric",
  "lh",
  "rlh",

  // Viewport
  "vw",
  "vh",
  "vmin",
  "vmax",
  "vi",
  "vb",

  // Small viewport
  "svw",
  "svh",
  "svmin",
  "svmax",
  "svi",
  "svb",

  // Large viewport
  "lvw",
  "lvh",
  "lvmin",
  "lvmax",
  "lvi",
  "lvb",

  // Dynamic viewport
  "dvw",
  "dvh",
  "dvmin",
  "dvmax",
  "dvi",
  "dvb",

  // Container query
  "cqw",
  "cqh",
  "cqi",
  "cqb",
  "cqmin",
  "cqmax",

  // Absolute
  "cm",
  "mm",
  "Q",
  "in",
  "pt",
  "pc",
] as const;

export type CSSLengthUnit = (typeof CSS_LENGTH_UNITS)[number];

export type CSSSizeMode =
  | "auto"
  | "fill"
  | "fixed"
  | "min-content"
  | "max-content"
  | "fit-content";

export type GlobalTemplateType = "HEADER" | "FOOTER" | "SECTION";

export interface GlobalTemplate {
  id: number;
  storeId: number;
  name: string;
  type: GlobalTemplateType;
  contentJson: string;
  publishedContentJson: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface StoreTemplateSettings {
  headerTemplateId: number | null;
  footerTemplateId: number | null;
}

export interface SectionReference {
  instanceId: string;
  templateId: number;
  order: number;
}

// 페이지의 기존 components 필드는 그대로 유지
export interface PageTemplateBindings {
  sectionReferences: SectionReference[];
}

export type PageContentNode =
  | {
      kind: "COMPONENT";
      instanceId: string;
      component: LayoutComponent;
    }
  | {
      kind: "GLOBAL_SECTION";
      instanceId: string;
      templateId: number;
    };

export type EditorTarget =
  | {
      mode: "PAGE";
      pageId: number;
      versionId: number;
    }
  | {
      mode: "TEMPLATE";
      templateId: number;
      templateType: GlobalTemplateType;
    };
