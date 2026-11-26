import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { cancelGuestOrder, getGuestOrder } from "../../api/order-api";
import { getGuestOrderToken } from "../editor/utils/guestOrder";
import type { OrderResponse } from "../../types/types";

function StorefrontOrderCompletePage() {
  const { storeId, orderId } = useParams();
  const navigate = useNavigate();

  const parsedStoreId = Number(storeId);
  const parsedOrderId = Number(orderId);

  const invalidParams =
    !Number.isInteger(parsedStoreId) ||
    parsedStoreId <= 0 ||
    !Number.isInteger(parsedOrderId) ||
    parsedOrderId <= 0;

  const guestOrderToken = invalidParams
    ? null
    : getGuestOrderToken(parsedStoreId, parsedOrderId);

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [error, setError] = useState(false);

  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (invalidParams || !guestOrderToken) {
      return;
    }

    let cancelled = false;    

    getGuestOrder(parsedStoreId, parsedOrderId, guestOrderToken)
      .then((data) => {
        if (!cancelled) {
          setOrder(data);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error("주문 조회 실패", error);

        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [guestOrderToken, invalidParams, parsedOrderId, parsedStoreId]);

  const handleCancel = async () => {
    if (!guestOrderToken || !order) {
      return;
    }

    setCancelling(true);
    setCancelMessage("");

    try {
      const cancelledOrder = await cancelGuestOrder(
        parsedStoreId,
        order.orderId,
        guestOrderToken,
      );

      setOrder(cancelledOrder);
      setCancelMessage("주문이 취소되었습니다.");
    } catch (error) {
      console.error("주문 취소 실패", error);
      setCancelMessage("주문을 취소할 수 없습니다.");
    } finally {
      setCancelling(false);
    }
  };

  if (invalidParams) {
    return <div>잘못된 주문 주소입니다.</div>;
  }

  if (!guestOrderToken) {
    return <div>주문 조회 정보가 없습니다.</div>;
  }

  if (error) {
    return <div>주문 정보를 불러올 수 없습니다.</div>;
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
          <span className="visually-hidden">
            주문 정보를 불러오는 중입니다.
          </span>
        </div>
      </div>
    );
  }

  const cancellable =
    order?.status === "PENDING" ||
    order?.status === "PAID" ||
    order?.status === "PREPARING";

  return (
    <main
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1>주문이 완료되었습니다.</h1>

      <div>
        주문번호: <strong>{order?.orderNumber}</strong>
      </div>

      <div>구매자: {order?.buyerName}</div>

      <div>이메일: {order?.buyerEmail}</div>

      <div>주문 상태: {order?.status}</div>

      <div style={{ marginTop: 24 }}>
        <h2>주문 상품</h2>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          {order?.items.map((item) => (
            <div
              key={item.orderItemId}
              style={{
                padding: 16,
                border: "1px solid #ddd",
                borderRadius: 8,
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                }}
              >
                {item.productName}
              </div>

              {item.variantName && (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 14,
                  }}
                >
                  옵션: {item.variantName}
                </div>
              )}

              <div
                style={{
                  marginTop: 8,
                }}
              >
                {item.unitPrice.toLocaleString()}원 × {item.quantity}개
              </div>

              <div
                style={{
                  marginTop: 4,
                  fontWeight: 700,
                }}
              >
                {item.totalPrice.toLocaleString()}원
              </div>
            </div>
          ))}
        </div>
      </div>

      {cancellable && (
        <button
          type="button"
          disabled={cancelling}
          onClick={handleCancel}
          style={{
            marginTop: 24,
            marginLeft: 8,
          }}
        >
          {cancelling ? "취소 중..." : "주문 취소"}
        </button>
      )}

      {cancelMessage && (
        <div
          style={{
            marginTop: 12,
          }}
        >
          {cancelMessage}
        </div>
      )}

      <div
        style={{
          marginTop: 16,
          fontSize: 24,
          fontWeight: 700,
        }}
      >
        결제금액: {order?.totalAmount.toLocaleString()}원
      </div>

      <button
        type="button"
        style={{
          marginTop: 24,
        }}
        onClick={() => navigate(`/store/${parsedStoreId}/home`)}
      >
        쇼핑 계속하기
      </button>
    </main>
  );
}

export default StorefrontOrderCompletePage;
