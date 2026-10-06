import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCartRuntime } from "./useCartRuntime";

import { getStorefrontProduct } from "../../api/product-api";
import { addGuestCartItem, createGuestCart } from "../../api/cart-api";
import type { StorefrontProduct } from "../../types/types";
import {
  getGuestCartToken,
  saveGuestCartToken,
} from "../editor/utils/guestCart";

function StorefrontProductDetailPage() {
  const navigate = useNavigate();
  const { storeId, slug } = useParams();
  const { refreshCart } = useCartRuntime();

  const parsedStoreId = Number(storeId);

  const invalidParams =
    !Number.isInteger(parsedStoreId) || parsedStoreId <= 0 || !slug;

  const [product, setProduct] = useState<StorefrontProduct | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState(false);
  const [addingCart, setAddingCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  useEffect(() => {
    if (invalidParams || !slug) {
      return;
    }

    let cancelled = false;

    const loadProduct = async () => {
      try {
        const data = await getStorefrontProduct(parsedStoreId, slug);

        if (cancelled) {
          return;
        }

        setProduct(data);

        const firstAvailableVariant = data.variants.find(
          (variant) => variant.availableQuantity > 0,
        );

        setSelectedVariantId(firstAvailableVariant?.id ?? null);
      } catch (error) {
        console.error("상품 상세 조회 실패", error);

        if (!cancelled) {
          setError(true);
        }
      }
    };

    void loadProduct();

    return () => {
      cancelled = true;
    };
  }, [invalidParams, parsedStoreId, slug]);

  const selectedVariant =
    product?.variants.find((variant) => variant.id === selectedVariantId) ??
    null;

  const maxQuantity = selectedVariant?.availableQuantity ?? 0;

  const handleVariantChange = (value: string) => {
    if (!value) {
      setSelectedVariantId(null);
      setQuantity(1);
      setCartMessage("");
      return;
    }

    setSelectedVariantId(Number(value));
    setQuantity(1);
    setCartMessage("");
  };

  const handleQuantityChange = (value: string) => {
    const nextQuantity = Number(value);

    if (!Number.isInteger(nextQuantity)) {
      return;
    }

    if (nextQuantity < 1) {
      setQuantity(1);
      return;
    }

    if (maxQuantity > 0 && nextQuantity > maxQuantity) {
      setQuantity(maxQuantity);
      return;
    }

    setQuantity(nextQuantity);
  };

  const handleAddCart = async () => {
    if (!selectedVariantId || !selectedVariant) {
      setCartMessage("상품 옵션을 선택해주세요.");
      return;
    }

    if (selectedVariant.availableQuantity <= 0) {
      setCartMessage("품절된 상품입니다.");
      return;
    }

    if (quantity < 1) {
      setCartMessage("수량은 1개 이상이어야 합니다.");
      return;
    }

    if (quantity > selectedVariant.availableQuantity) {
      setCartMessage(
        `최대 ${selectedVariant.availableQuantity}개까지 담을 수 있습니다.`,
      );
      return;
    }

    setAddingCart(true);
    setCartMessage("");

    try {
      let guestToken = getGuestCartToken(parsedStoreId);

      if (!guestToken) {
        const cart = await createGuestCart(parsedStoreId);

        guestToken = cart.guestToken;
        saveGuestCartToken(parsedStoreId, guestToken);
      }

      await addGuestCartItem(parsedStoreId, guestToken, {
        variantId: selectedVariantId,
        quantity,
      });

      await refreshCart();

      setCartMessage("장바구니에 담았습니다.");
    } catch (error) {
      console.error("장바구니 담기 실패", error);
      setCartMessage("장바구니에 담지 못했습니다.");
    } finally {
      setAddingCart(false);
    }
  };

  if (invalidParams) {
    return <div>잘못된 상품 주소입니다.</div>;
  }

  if (error) {
    return <div>상품을 불러올 수 없습니다.</div>;
  }

  if (!product) {
    return <div>상품을 불러오는 중입니다.</div>;
  }

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: 24,
      }}
    >
      {product.brand && (
        <div
          style={{
            marginBottom: 8,
          }}
        >
          {product.brand}
        </div>
      )}

      <h1
        style={{
          marginTop: 0,
        }}
      >
        {product.name}
      </h1>

      <div
        style={{
          fontSize: 20,
          fontWeight: 700,
          marginBottom: 20,
        }}
      >
        {product.basePrice.toLocaleString()} {product.currency}
      </div>

      {product.description && (
        <p
          style={{
            marginBottom: 24,
          }}
        >
          {product.description}
        </p>
      )}

      {product.variants.length > 0 ? (
        <>
          <div
            style={{
              marginBottom: 16,
            }}
          >
            <label>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                옵션
              </div>

              <select
                value={selectedVariantId ?? ""}
                onChange={(event) => handleVariantChange(event.target.value)}
              >
                <option value="">옵션을 선택하세요</option>

                {product.variants.map((variant) => (
                  <option
                    key={variant.id}
                    value={variant.id}
                    disabled={variant.availableQuantity <= 0}
                  >
                    {variant.optionName}
                    {variant.optionValue && `: ${variant.optionValue}`}
                    {" / "}
                    {variant.price.toLocaleString()} {product.currency}
                    {variant.availableQuantity <= 0 && " / 품절"}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {selectedVariant && (
            <div
              style={{
                marginBottom: 16,
              }}
            >
              <div>
                선택 가격:{" "}
                <strong>
                  {selectedVariant.price.toLocaleString()} {product.currency}
                </strong>
              </div>

              <div>
                재고: {selectedVariant.availableQuantity.toLocaleString()}개
              </div>
            </div>
          )}

          <div
            style={{
              marginBottom: 16,
            }}
          >
            <label>
              <div
                style={{
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                수량
              </div>

              <input
                type="number"
                min={1}
                max={maxQuantity || undefined}
                value={quantity}
                disabled={!selectedVariant || maxQuantity <= 0}
                onChange={(event) => handleQuantityChange(event.target.value)}
              />
            </label>
          </div>

          <button
            type="button"
            disabled={
              !selectedVariant ||
              selectedVariant.availableQuantity <= 0 ||
              addingCart
            }
            onClick={handleAddCart}
          >
            {addingCart ? "담는 중..." : "장바구니 담기"}
          </button>

          {cartMessage && (
            <div
              style={{
                marginTop: 12,
              }}
            >
              {cartMessage}
            </div>
          )}
          {cartMessage === "장바구니에 담았습니다." && (
            <button
              type="button"
              onClick={() => navigate(`/store/${parsedStoreId}/cart`)}
              style={{
                marginLeft: 8,
              }}
            >
              장바구니 보기
            </button>
          )}
        </>
      ) : (
        <div>구매 가능한 옵션이 없습니다.</div>
      )}
    </main>
  );
}

export default StorefrontProductDetailPage;
