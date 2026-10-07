import type { LayoutComponent } from "../../types/types";

export function createDefaultProductDetailTemplate(): LayoutComponent[] {
  return [
    {
      id: crypto.randomUUID(),
      name: "상품 상세",
      type: "grid",
      order: 0,
      props: {
        columns: 2,
        gap: 32,
      },
      layout: {
        widthMode: "fill",
        heightMode: "auto",
      },
      style: {
        width: "100%",
      },
      children: [
        {
          id: crypto.randomUUID(),
          name: "상품 이미지",
          type: "productImage",
          order: 0,
          props: {
            height: 520,
            objectFit: "cover",
            borderRadius: 8,
          },
          layout: {
            widthMode: "fill",
            heightMode: "auto",
          },
        },
        {
          id: crypto.randomUUID(),
          name: "상품 정보",
          type: "flex",
          order: 1,
          props: {
            direction: "column",
            gap: 16,
          },
          layout: {
            widthMode: "fill",
            heightMode: "auto",
          },
          style: {
            width: "100%",
          },
          children: [
            {
              id: crypto.randomUUID(),
              name: "상품명",
              type: "productName",
              order: 0,
              props: {
                fontSize: 32,
                fontWeight: 700,
              },
            },
            {
              id: crypto.randomUUID(),
              name: "상품 가격",
              type: "productPrice",
              order: 1,
              props: {
                fontSize: 24,
                fontWeight: 700,
              },
            },
            {
              id: crypto.randomUUID(),
              name: "상품 설명",
              type: "productDescription",
              order: 2,
              props: {
                fontSize: 14,
              },
            },
            {
              id: crypto.randomUUID(),
              name: "상품 옵션",
              type: "productVariantSelector",
              order: 3,
              props: {
                placeholder: "옵션을 선택하세요",
              },
            },
            {
              id: crypto.randomUUID(),
              name: "상품 수량",
              type: "productQuantity",
              order: 4,
              props: {
                label: "수량",
              },
            },
            {
              id: crypto.randomUUID(),
              name: "장바구니",
              type: "productAddToCart",
              order: 5,
              props: {
                label: "장바구니 담기",
              },
            },
          ],
        },
      ],
    },
  ];
}
