import type { ProductCardTemplateItem } from "../../../types/types";

export const defaultProductCardTemplate: ProductCardTemplateItem[] = [
  {
    id: "product-image",
    type: "productImage",
    enabled: true,
    props: {
      height: 160,
      objectFit: "cover",
      borderRadius: 8,
    },
  },
  {
    id: "product-name",
    type: "productName",
    enabled: true,
    props: {
      fontSize: 16,
      fontWeight: 600,
    },
  },
  {
    id: "product-brand",
    type: "productBrand",
    enabled: true,
    props: {
      fontSize: 13,
    },
  },
  {
    id: "product-price",
    type: "price",
    enabled: true,
    props: {
      fontSize: 16,
      fontWeight: 700,
    },
  },
  {
    id: "variant-selector",
    type: "variantSelector",
    enabled: true,
    props: {
      placeholder: "옵션 선택",
    },
  },
  {
    id: "product-detail-button",
    type: "productDetailButton",
    enabled: true,
    props: {
      label: "상품 보기",
    },
  },
  {
    id: "add-to-cart",
    type: "addToCartButton",
    enabled: true,
    props: {
      label: "장바구니 담기",
    },
  },
];
