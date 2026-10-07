import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  changeGuestCartItemQuantity,
  deleteGuestCartItem,
  getGuestCart,
} from "../../api/cart-api";
import { getGuestCartToken } from "../editor/utils/guestCart";
import { useCartRuntime } from "./useCartRuntime";

function StorefrontCartPage() {
  const { storeId } = useParams();
  const { cart, setCart, loading, setLoading, refreshCart } = useCartRuntime();

  const navigate = useNavigate();

  const parsedStoreId = Number(storeId);
  const invalidParams = !Number.isInteger(parsedStoreId) || parsedStoreId <= 0;
  const guestToken = invalidParams ? null : getGuestCartToken(parsedStoreId);

  const [error, setError] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);

  useEffect(() => {
    if (invalidParams || !guestToken) {
      return;
    }

    let cancelled = false;

    getGuestCart(parsedStoreId, guestToken)
      .then((data) => {
        if (cancelled) {
          return;
        }

        setCart(data);
        setError(false);
      })
      .catch((error) => {
        console.error("장바구니 조회 실패", error);

        if (!cancelled) {
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [guestToken, invalidParams, parsedStoreId, setCart, setLoading]);

  const handleQuantityChange = async (itemId: number, quantity: number) => {
    if (quantity < 1) {
      return;
    }

    const currentGuestToken = getGuestCartToken(parsedStoreId);

    if (!currentGuestToken) {
      return;
    }

    setUpdatingItemId(itemId);

    try {
      await changeGuestCartItemQuantity(
        parsedStoreId,
        currentGuestToken,
        itemId,
        quantity,
      );

      await refreshCart();
    } catch (error) {
      console.error("장바구니 수량 변경 실패", error);
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleDelete = async (itemId: number) => {
    const currentGuestToken = getGuestCartToken(parsedStoreId);

    if (!currentGuestToken) {
      return;
    }

    setUpdatingItemId(itemId);

    try {
      await deleteGuestCartItem(parsedStoreId, currentGuestToken, itemId);

      await refreshCart();
    } catch (error) {
      console.error("장바구니 상품 삭제 실패", error);
    } finally {
      setUpdatingItemId(null);
    }
  };

  if (invalidParams) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  if (!guestToken) {
    return (
      <main
        style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: 24,
        }}
      >
        <h1>장바구니</h1>

        <p>장바구니가 비어 있습니다.</p>

        <button
          type="button"
          onClick={() => navigate(`/store/${parsedStoreId}/home`)}
        >
          쇼핑 계속하기
        </button>
      </main>
    );
  }

  if (loading) {
    return <div>장바구니를 불러오는 중입니다.</div>;
  }

  if (error) {
    return <div>장바구니를 불러올 수 없습니다.</div>;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <main
        style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: 24,
        }}
      >
        <h1>장바구니</h1>

        <p>장바구니가 비어 있습니다.</p>

        <button
          type="button"
          onClick={() => navigate(`/store/${parsedStoreId}/home`)}
        >
          쇼핑 계속하기
        </button>
      </main>
    );
  }

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1>장바구니</h1>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {cart.items.map((item) => {
          const updating = updatingItemId === item.itemId;

          return (
            <article
              key={item.itemId}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 16,
              }}
            >
              <h2
                style={{
                  marginTop: 0,
                  marginBottom: 8,
                  fontSize: 18,
                }}
              >
                {item.productName}
              </h2>

              <div
                style={{
                  marginBottom: 8,
                }}
              >
                옵션: {item.variantName}
              </div>

              <div
                style={{
                  marginBottom: 12,
                }}
              >
                단가: {item.unitPrice.toLocaleString()}원
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <button
                  type="button"
                  disabled={updating || item.quantity <= 1}
                  onClick={() =>
                    handleQuantityChange(item.itemId, item.quantity - 1)
                  }
                >
                  -
                </button>

                <span>{item.quantity}</span>

                <button
                  type="button"
                  disabled={updating || item.quantity >= item.availableQuantity}
                  onClick={() =>
                    handleQuantityChange(item.itemId, item.quantity + 1)
                  }
                >
                  +
                </button>
              </div>

              <div
                style={{
                  marginBottom: 12,
                  fontSize: 13,
                }}
              >
                {item.availableQuantity <= 0
                  ? "품절"
                  : item.quantity >= item.availableQuantity
                    ? "최대 구매 가능 수량입니다."
                    : `구매 가능 ${item.availableQuantity}개`}
              </div>

              <div
                style={{
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                {item.totalPrice.toLocaleString()}원
              </div>

              <button
                type="button"
                disabled={updating}
                onClick={() => handleDelete(item.itemId)}
              >
                {updating ? "처리 중..." : "삭제"}
              </button>
            </article>
          );
        })}
      </div>

      <section
        style={{
          marginTop: 32,
          borderTop: "1px solid #ddd",
          paddingTop: 24,
        }}
      >
        <div
          style={{
            marginBottom: 8,
          }}
        >
          총 수량: {cart.totalQuantity}개
        </div>

        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            marginBottom: 20,
          }}
        >
          총 결제금액: {cart.totalPrice.toLocaleString()}원
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={() => navigate(`/store/${parsedStoreId}/home`)}
          >
            쇼핑 계속하기
          </button>

          <button
            type="button"
            onClick={() => navigate(`/store/${parsedStoreId}/checkout`)}
          >
            주문하기
          </button>
        </div>
      </section>
    </main>
  );
}

export default StorefrontCartPage;
