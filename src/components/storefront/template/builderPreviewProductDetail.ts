import type { StorefrontProduct } from "../../../types/types";

export const builderPreviewProductDetail: StorefrontProduct = {
  productId: 0,
  storeId: 0,
  categoryId: 0,
  name: "샘플 상품",
  slug: "sample-product",
  brand: "SEHO",
  description: "상품 상세 페이지 Builder에서 표시되는 미리보기 상품입니다.",
  basePrice: 39000,
  currency: "KRW",
  imageUrls: [],
  variants: [
    {
      variantId: 0,
      productId: 0,
      optionName: "색상",
      optionValue: "블랙",
      sku: "PREVIEW-BLACK",
      price: 39000,
      availableQuantity: 10,
    },
    {
      variantId: 1,
      productId: 0,
      optionName: "색상",
      optionValue: "화이트",
      sku: "PREVIEW-WHITE",
      price: 42000,
      availableQuantity: 5,
    },
  ],
};
