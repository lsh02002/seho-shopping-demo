import { useState } from "react";
import { createReview } from "../../api/review-api";

type Props = {
  orderItemId: number;
  onSuccess?: () => void;
};

export function ProductReviewCreatePage({
  orderItemId,
  onSuccess,
}: Props) {
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!content.trim()) {
      setError("리뷰 내용을 입력해주세요.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await createReview({
        orderItemId,
        rating,
        content: content.trim(),
      });

      setContent("");
      setRating(5);
      onSuccess?.();
    } catch (err) {
      console.error(err);
      setError("리뷰 등록에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        padding: 20,
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        background: "#fff",
      }}
    >
      <h3 style={{ margin: 0, fontSize: 18 }}>
        상품 리뷰 작성
      </h3>

      <div style={{ display: "flex", gap: 5 }}>
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setRating(value)}
            aria-label={`${value}점`}
            style={{
              border: "none",
              background: "transparent",
              fontSize: 30,
              cursor: "pointer",
              color: value <= rating ? "#f59e0b" : "#d1d5db",
            }}
          >
            ★
          </button>
        ))}
      </div>

      <textarea
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="상품에 대한 솔직한 후기를 작성해주세요."
        maxLength={2000}
        rows={5}
        style={{
          padding: 12,
          border: "1px solid #d1d5db",
          borderRadius: 8,
          resize: "vertical",
          fontSize: 14,
        }}
      />

      {error && (
        <p style={{ margin: 0, color: "#dc2626", fontSize: 13 }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        style={{
          padding: "12px 16px",
          background: "#111827",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          cursor: submitting ? "not-allowed" : "pointer",
          opacity: submitting ? 0.6 : 1,
        }}
      >
        {submitting ? "등록 중..." : "리뷰 등록"}
      </button>
    </form>
  );
}