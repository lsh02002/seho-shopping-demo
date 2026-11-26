import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useLogin } from "../../context/usehooks";
import { useStorefrontRuntime } from "../storefront/context/useStorefrontRuntime";
import { getCustomerMe } from "../../api/customer-auth-api";
import { deleteCartItem, changeCartItemQuantity } from "../../api/cart-api";
import { useCartRuntime } from "./context/useCartRuntime.ts";

function StorefrontCartPage() {
  const navigate = useNavigate();
  const { mode } = useStorefrontRuntime();
  const { isCustomerLogin } = useLogin();

  const { storeId } = useParams();
  const { cart, loading, refreshCart } = useCartRuntime();

  const parsedStoreId = Number(storeId);

  const [updatingItemId, setUpdatingItemId] = useState<number | null>(null);

  useEffect(() => {
    if (mode === "builder") {
      return;
    }

    if (isCustomerLogin) {
      getCustomerMe(parsedStoreId).catch(() => {
        console.error("장바구니 불러오기 실패");
      });
    }
  }, [isCustomerLogin, mode, navigate, parsedStoreId]);

  const handleQuantityChange = async (itemId: number, quantity: number) => {
    if (quantity < 1) return;

    setUpdatingItemId(itemId);

    try {
      await changeCartItemQuantity(parsedStoreId, itemId, quantity);
      await refreshCart();
    } catch (error) {
      console.error("장바구니 수량 변경 실패", error);
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleDelete = async (itemId: number) => {
    setUpdatingItemId(itemId);

    try {
      await deleteCartItem(parsedStoreId, itemId);

      await refreshCart();
    } catch (error) {
      console.error("장바구니 상품 삭제 실패", error);
    } finally {
      setUpdatingItemId(null);
    }
  };

  if (!isCustomerLogin) {
    return (
      <main
        style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: 24,
        }}
      >
        <h1>장바구니</h1>

        <p>로그인이 필요합니다.</p>

        <button
          type="button"
          onClick={() => navigate(`/store/${parsedStoreId}/home`)}
        >
          쇼핑 계속하기
        </button>
      </main>
    );
  }

  if (!cart) {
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
    return (
      <div
        style={{
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div className="spinner-border text-secondary" role="status">
          <span className="visually-hidden">장바구니를 불러오는 중입니다.</span>
        </div>
      </div>
    );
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
                  className="btn btn-outline-secondary btn-sm"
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
                  className="btn btn-outline-secondary btn-sm"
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
                className="btn btn-outline-danger btn-sm"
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
            className="btn btn-outline-primary btn-sm"
            onClick={() => navigate(`/store/${parsedStoreId}/home`)}
          >
            쇼핑 계속하기
          </button>

          <button
            type="button"
            className="btn btn-outline-success btn-sm"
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
