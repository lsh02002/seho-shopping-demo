import type {
  FlexComponent,
  GridComponent,
  LayoutComponent,
} from "../../../types/types";

import {
  createComponentFromPropAndLayoutAndStyle,
  type ComponentRegistry,
} from "../../editor/registry/componentRegistry";

export function createDefaultProductDetailTemplate(
  componentRegistry: ComponentRegistry,
): LayoutComponent[] {
  type ComponentType = Parameters<
    typeof createComponentFromPropAndLayoutAndStyle
  >[1];

  type StyleRecord = Record<string, unknown>;

  // 공통 생성 함수
  const create = (
    type: ComponentType,
    props: StyleRecord = {},
    layout: StyleRecord = {},
    contentStyle: StyleRecord = {},
    name?: string,
  ): LayoutComponent => {
    return createComponentFromPropAndLayoutAndStyle(
      componentRegistry,
      type,
      props,
      layout,
      contentStyle,
      name,
    ) as LayoutComponent;
  };

  const createFlex = (
    name: string,
    props: StyleRecord,
    layout: StyleRecord = {},
    contentStyle: StyleRecord = {},
  ): FlexComponent => {
    return create("flex", props, layout, contentStyle, name) as FlexComponent;
  };

  const setChildren = <T extends FlexComponent | GridComponent>(
    parent: T,
    children: LayoutComponent[],
  ): T => {
    parent.children = children.map((component, index) => ({
      ...component,
      order: index,
    }));

    return parent;
  };

  const detailSection = createFlex(
    "상품 상세 메인",
    {
      direction: "column",
      gap: 32,
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
    {
      width: "100%",
    },
    {
      maxWidth: "1200px",
      width: "100%",
      margin: "0 auto",
      padding: "48px 24px",
      backgroundColor: "#ffffff",
    },
  );

  const breadcrumb = create(
    "heading",
    {
      text: "HOME  /  SHOP  /  PRODUCT",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 500,
      color: "#94a3b8",
      letterSpacing: "1px",
    },
    "상품 경로",
  );

  const productGrid = create(
    "grid",
    {
      columns: 2,
      gap: 48,
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      alignItems: "start",
    },
    "상품 이미지 및 구매 정보",
  ) as GridComponent;

  const productImage = create(
    "productImage",
    {
      height: 520,
      objectFit: "cover",
      borderRadius: 16,
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      borderRadius: "16px",
      overflow: "hidden",
      backgroundColor: "#f8fafc",
    },
    "상품 대표 이미지",
  );

  const productInfo = createFlex(
    "상품 구매 정보",
    {
      direction: "column",
      gap: 20,
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      padding: "12px 0",
    },
  );

  const productBadge = create(
    "heading",
    {
      text: "SEHO STORE COLLECTION",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 700,
      color: "#4f46e5",
      letterSpacing: "2px",
    },
    "상품 컬렉션 라벨",
  );

  const productName = create(
    "productName",
    {
      fontSize: 32,
      fontWeight: 800,
    },
    {},
    {
      color: "#0f172a",
      lineHeight: "1.3",
      letterSpacing: "-1px",
    },
    "상품명",
  );

  const productPrice = create(
    "productPrice",
    {
      fontSize: 30,
      fontWeight: 800,
    },
    {},
    {
      color: "#111827",
      paddingBottom: "18px",
      borderBottom: "1px solid #e5e7eb",
    },
    "상품 가격",
  );

  const productDescription = create(
    "productDescription",
    {
      fontSize: 15,
    },
    {},
    {
      color: "#64748b",
      lineHeight: "1.9",
      padding: "4px 0 12px",
    },
    "상품 요약 설명",
  );

  const optionLabel = create(
    "heading",
    {
      text: "상품 옵션",
      level: 5,
    },
    {},
    {
      fontSize: "15px",
      fontWeight: 700,
      color: "#334155",
    },
    "옵션 제목",
  );

  const productVariantSelector = create(
    "productVariantSelector",
    {
      placeholder: "옵션을 선택해 주세요",
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      minHeight: "48px",
      borderRadius: "10px",
    },
    "상품 옵션 선택",
  );

  const productQuantity = create(
    "productQuantity",
    {
      label: "구매 수량",
    },
    {},
    {
      padding: "8px 0",
    },
    "상품 수량",
  );

  const productAddToCart = create(
    "productAddToCart",
    {
      label: "장바구니에 담기",
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      minHeight: "54px",
      backgroundColor: "#4f46e5",
      color: "#ffffff",
      borderRadius: "12px",
      fontSize: "16px",
      fontWeight: 700,
    },
    "장바구니 담기",
  );

  const cartButton = create(
    "cartButton",
    {
      title: "장바구니 보기",
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      minHeight: "50px",
      backgroundColor: "#ffffff",
      color: "#111827",
      border: "1px solid #cbd5e1",
      borderRadius: "12px",
      fontWeight: 600,
    },
    "장바구니 이동",
  );

  const purchaseNotice = create(
    "heading",
    {
      text: "안전한 결제와 편리한 쇼핑을 경험해 보세요.",
      level: 6,
    },
    {},
    {
      fontSize: "13px",
      fontWeight: 400,
      color: "#94a3b8",
      textAlign: "center",
    },
    "구매 안내 문구",
  );

  setChildren(productInfo, [
    productBadge,
    productName,
    productPrice,
    productDescription,
    optionLabel,
    productVariantSelector,
    productQuantity,
    productAddToCart,
    cartButton,
    purchaseNotice,
  ]);

  setChildren(productGrid, [productImage, productInfo]);

  setChildren(detailSection, [breadcrumb, productGrid]);

  const benefitSection = createFlex(
    "쇼핑 안내",
    {
      direction: "row",
      gap: 20,
      justifyContent: "space-between",
      alignItems: "stretch",
    },
    {
      width: "100%",
    },
    {
      maxWidth: "1200px",
      width: "100%",
      margin: "0 auto",
      padding: "24px",
      backgroundColor: "#f8fafc",
      borderRadius: "16px",
    },
  );

  const benefitData = [
    {
      title: "🚚 배송 안내",
      description: "배송 정보는 주문 단계에서 확인해 주세요.",
    },
    {
      title: "🔒 안전한 쇼핑",
      description: "안전하고 편리한 쇼핑을 지원합니다.",
    },
    {
      title: "💬 상품 리뷰",
      description: "구매 고객의 리뷰를 확인해 보세요.",
    },
  ];

  const benefitCards = benefitData.map((benefit) => {
    const card = createFlex(
      benefit.title,
      {
        direction: "column",
        gap: 8,
        justifyContent: "center",
        alignItems: "flex-start",
      },
      {
        width: "33%",
      },
      {
        padding: "16px",
      },
    );

    const title = create(
      "heading",
      {
        text: benefit.title,
        level: 5,
      },
      {},
      {
        fontSize: "16px",
        fontWeight: 700,
        color: "#0f172a",
      },
    );

    const description = create(
      "heading",
      {
        text: benefit.description,
        level: 6,
      },
      {},
      {
        fontSize: "13px",
        fontWeight: 400,
        color: "#64748b",
        lineHeight: "1.6",
      },
    );

    return setChildren(card, [title, description]);
  });

  setChildren(benefitSection, benefitCards);

  const descriptionSection = createFlex(
    "상품 상세 설명 섹션",
    {
      direction: "column",
      gap: 20,
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
    {
      width: "100%",
    },
    {
      maxWidth: "1200px",
      width: "100%",
      margin: "0 auto",
      padding: "64px 24px 32px",
      borderTop: "1px solid #e5e7eb",
    },
  );

  const descriptionTitle = create(
    "heading",
    {
      text: "PRODUCT DETAILS",
      level: 6,
    },
    {},
    {
      fontSize: "14px",
      fontWeight: 700,
      color: "#4f46e5",
      letterSpacing: "2px",
    },
    "상품 상세 라벨",
  );

  const descriptionHeading = create(
    "heading",
    {
      text: "상품 상세 정보",
      level: 2,
    },
    {},
    {
      fontSize: "28px",
      fontWeight: 800,
      color: "#0f172a",
    },
    "상품 상세 제목",
  );

  const fullDescription = create(
    "productDescription",
    {
      fontSize: 16,
    },
    {
      width: "100%",
    },
    {
      color: "#475569",
      lineHeight: "1.9",
      width: "100%",
    },
    "상품 상세 내용",
  );

  setChildren(descriptionSection, [
    descriptionTitle,
    descriptionHeading,
    fullDescription,
  ]);

  const reviewSection = createFlex(
    "고객 리뷰 섹션",
    {
      direction: "column",
      gap: 24,
      justifyContent: "flex-start",
      alignItems: "stretch",
    },
    {
      width: "100%",
    },
    {
      maxWidth: "1200px",
      width: "100%",
      margin: "0 auto",
      padding: "64px 24px 80px",
      borderTop: "1px solid #e5e7eb",
    },
  );

  const reviewLabel = create(
    "heading",
    {
      text: "CUSTOMER REVIEWS",
      level: 6,
    },
    {},
    {
      fontSize: "14px",
      fontWeight: 700,
      color: "#4f46e5",
      letterSpacing: "2px",
    },
    "리뷰 섹션 라벨",
  );

  const reviewHeading = create(
    "heading",
    {
      text: "고객들의 생생한 후기",
      level: 2,
    },
    {},
    {
      fontSize: "28px",
      fontWeight: 800,
      color: "#0f172a",
    },
    "리뷰 제목",
  );

  const productReviewList = create(
    "productReviewList",
    {
      title: "상품 리뷰",
      showSummary: true,
      showDate: true,
    },
    {
      width: "100%",
    },
    {
      width: "100%",
      paddingTop: "12px",
    },
    "상품 리뷰 목록",
  );

  setChildren(reviewSection, [reviewLabel, reviewHeading, productReviewList]);

  return [
    { ...detailSection, order: 0 },
    { ...benefitSection, order: 1 },
    { ...descriptionSection, order: 2 },
    { ...reviewSection, order: 3 },
  ];
}
