import type { ProductCardTemplateItem } from "../../types/types";

export const defaultProductCardTemplate: ProductCardTemplateItem[] = [
  {
    id: "product-image",
    type: "productImage",
    enabled: true,
    props: {
      height: 220,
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
];
