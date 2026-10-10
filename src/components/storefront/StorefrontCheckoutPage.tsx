import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCartRuntime } from "./context/useCartRuntime.ts";

import { createGuestOrder } from "../../api/order-api";
import {
  completeGuestPayment,
  createGuestPayment,
} from "../../api/payment-api";
import {
  getGuestCartToken,
  removeGuestCartToken,
} from "../editor/utils/guestCart";
import { saveGuestOrderToken } from "../editor/utils/guestOrder";

function StorefrontCheckoutPage() {
  const { storeId } = useParams();
  const { cart, clearCart } = useCartRuntime();
  const navigate = useNavigate();

  const parsedStoreId = Number(storeId);

  const invalidParams = !Number.isInteger(parsedStoreId) || parsedStoreId <= 0;

  const [couponCode, setCouponCode] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [deliveryMemo, setDeliveryMemo] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async () => {
    if (!buyerName.trim()) {
      setErrorMessage("구매자 이름을 입력해주세요.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail.trim())) {
      setErrorMessage("올바른 이메일 주소를 입력해주세요.");
      return;
    }

    if (!recipientName.trim()) {
      setErrorMessage("받는 사람 이름을 입력해주세요.");
      return;
    }

    if (!recipientPhone.trim()) {
      setErrorMessage("받는 사람 전화번호를 입력해주세요.");
      return;
    }

    if (!postalCode.trim()) {
      setErrorMessage("우편번호를 입력해주세요.");
      return;
    }

    if (!address1.trim()) {
      setErrorMessage("주소를 입력해주세요.");
      return;
    }

    if (!cart || cart.items.length === 0) {
      setErrorMessage("장바구니가 비어 있습니다.");
      return;
    }

    const guestToken = getGuestCartToken(parsedStoreId);

    if (!guestToken) {
      setErrorMessage("장바구니가 없습니다.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const order = await createGuestOrder(parsedStoreId, guestToken, {
        couponCode: couponCode.trim() || null,
        buyerName: buyerName.trim(),
        buyerEmail: buyerEmail.trim(),
        recipientName: recipientName.trim(),
        recipientPhone: recipientPhone.trim(),
        postalCode: postalCode.trim(),
        address1: address1.trim(),
        address2: address2.trim(),
        deliveryMemo: deliveryMemo.trim(),
      });

      saveGuestOrderToken(parsedStoreId, order.orderId, order.guestOrderToken);

      const payment = await createGuestPayment(
        parsedStoreId,
        order.orderId,
        order.guestOrderToken,
      );

      await completeGuestPayment(
        parsedStoreId,
        payment.paymentId,
        order.guestOrderToken,
      );

      removeGuestCartToken(parsedStoreId);
      clearCart();

      navigate(`/store/${parsedStoreId}/orders/${order.orderId}/complete`, {
        replace: true,
      });
    } catch (error) {
      console.error("주문 처리 실패", error);
      setErrorMessage("주문 처리 중 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  if (invalidParams) {
    return <div>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <main
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: 24,
      }}
    >
      <h1>주문하기</h1>

      <section
        style={{
          marginBottom: 32,
          padding: 20,
          border: "1px solid #e5e7eb",
          borderRadius: 8,
        }}
      >
        <h2>주문 상품</h2>

        {cart?.items.map((item) => (
          <div
            key={item.itemId}
            style={{
              padding: "12px 0",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <div style={{ fontWeight: 600 }}>{item.productName}</div>
            <div>옵션: {item.variantName}</div>
            <div>수량: {item.quantity}개</div>
            <div>금액: {item.totalPrice.toLocaleString()}원</div>
          </div>
        ))}

        <div
          style={{
            marginTop: 20,
            fontWeight: 700,
            fontSize: 20,
          }}
        >
          총 상품금액: {(cart?.totalPrice ?? 0).toLocaleString()}원
        </div>
      </section>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <label>
          <div>구매자 이름</div>
          <input
            type="text"
            value={buyerName}
            onChange={(event) => setBuyerName(event.target.value)}
          />
        </label>

        <label>
          <div>구매자 이메일</div>
          <input
            type="email"
            value={buyerEmail}
            onChange={(event) => setBuyerEmail(event.target.value)}
          />
        </label>

        <label>
          <div>받는 사람</div>
          <input
            type="text"
            value={recipientName}
            onChange={(event) => setRecipientName(event.target.value)}
          />
        </label>

        <label>
          <div>전화번호</div>
          <input
            type="tel"
            value={recipientPhone}
            onChange={(event) => setRecipientPhone(event.target.value)}
          />
        </label>

        <label>
          <div>우편번호</div>
          <input
            type="text"
            value={postalCode}
            onChange={(event) => setPostalCode(event.target.value)}
          />
        </label>

        <label>
          <div>주소</div>
          <input
            type="text"
            value={address1}
            onChange={(event) => setAddress1(event.target.value)}
          />
        </label>

        <label>
          <div>상세주소</div>
          <input
            type="text"
            value={address2}
            onChange={(event) => setAddress2(event.target.value)}
          />
        </label>

        <label>
          <div>배송 메모</div>
          <input
            type="text"
            value={deliveryMemo}
            onChange={(event) => setDeliveryMemo(event.target.value)}
          />
        </label>

        <label>
          <div>쿠폰 코드</div>
          <input
            type="text"
            value={couponCode}
            onChange={(event) => setCouponCode(event.target.value)}
          />
        </label>

        {errorMessage && <div>{errorMessage}</div>}

        <button
          type="button"
          disabled={submitting || !cart || cart.items.length === 0}
          onClick={handleSubmit}
        >
          {submitting ? "결제 처리 중..." : "결제하기"}
        </button>
      </div>
    </main>
  );
}

export default StorefrontCheckoutPage;
