import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useParams } from "react-router-dom";

import { getReviewsByStore } from "../../api/review-api";
import type { ReviewResponse } from "../../types/types";

export default function StorefrontReviewPage() {
  const { storeId } = useParams<{ storeId: string }>();
  const parsedStoreId = Number(storeId);
  const validStoreId =
    !!storeId && Number.isSafeInteger(parsedStoreId) && parsedStoreId > 0;

  if (!validStoreId) {
    return <div style={emptyStyle}>올바르지 않은 스토어 ID입니다.</div>;
  }

  return (
    <StorefrontReviewContent key={parsedStoreId} storeId={parsedStoreId} />
  );
}

function StorefrontReviewContent({ storeId }: { storeId: number }) {
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      try {
        const result = await getReviewsByStore(storeId, page);

        if (cancelled) return;

        setReviews(result.content ?? []);
        setTotalPages(result.totalPages ?? 0);
        setTotalElements(result.totalElements ?? 0);
        setError("");
      } catch (err) {
        if (cancelled) return;

        console.error("스토어 리뷰 조회 실패:", err);
        setError("리뷰 목록을 불러오지 못했습니다.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [storeId, page, retryKey]);

  const changePage = (nextPage: number) => {
    if (
      loading ||
      nextPage < 0 ||
      nextPage >= totalPages ||
      nextPage === page
    ) {
      return;
    }

    setLoading(true);
    setPage(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const refresh = () => {
    if (loading) return;

    setLoading(true);
    setRetryKey((prev) => prev + 1);
  };

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString("ko-KR");
  };

  const renderStars = (rating: number) => {
    const safeRating = Math.max(0, Math.min(5, Math.round(rating)));

    return (
      <span
        style={{
          color: "#f59e0b",
          fontSize: 18,
          letterSpacing: 1,
          whiteSpace: "nowrap",
        }}
        aria-label={`별점 ${safeRating}점`}
      >
        {"★".repeat(safeRating)}

        <span style={{ color: "#d1d5db" }}>{"★".repeat(5 - safeRating)}</span>
      </span>
    );
  };

  return (
    <main
      style={{
        width: "100%",
        maxWidth: 1100,
        margin: "0 auto",
        padding: "40px 20px 80px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 28,
              fontWeight: 800,
              color: "#111827",
            }}
          >
            고객 리뷰
          </h1>

          <p
            style={{
              margin: 0,
              fontSize: 14,
              color: "#6b7280",
            }}
          >
            고객들이 직접 작성한 상품 구매 후기입니다.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div
            style={{
              padding: "12px 18px",
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
              borderRadius: 12,
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: "#6b7280",
                marginBottom: 4,
              }}
            >
              전체 리뷰
            </div>

            <strong
              style={{
                fontSize: 22,
                color: "#111827",
              }}
            >
              {totalElements.toLocaleString()}
            </strong>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            style={{
              ...buttonStyle,
              opacity: loading ? 0.5 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            새로고침
          </button>
        </div>
      </div>

      {loading ? (
        <div
          style={{
            minHeight: "100dvh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="spinner-border text-secondary" role="status">
            <span className="visually-hidden">리뷰를 불러오는 중...</span>
          </div>
        </div>
      ) : error ? (
        <div
          role="alert"
          style={{
            ...emptyStyle,
            color: "#dc2626",
          }}
        >
          <p
            style={{
              margin: "0 0 16px",
            }}
          >
            {error}
          </p>

          <button type="button" onClick={refresh} style={buttonStyle}>
            다시 시도
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div style={emptyStyle}>아직 등록된 리뷰가 없습니다.</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 18,
          }}
        >
          {reviews.map((review) => (
            <article
              key={review.reviewId}
              style={{
                minWidth: 0,
                padding: 24,
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                background: "#fff",
                boxShadow: "0 2px 10px rgba(0, 0, 0, 0.03)",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 16,
                }}
              >
                {renderStars(review.rating)}

                <span
                  style={{
                    fontSize: 12,
                    color: "#9ca3af",
                  }}
                >
                  {formatDate(review.createdAt)}
                </span>
              </div>

              <span
                style={{
                  display: "inline-block",
                  padding: "5px 9px",
                  background: "#eff6ff",
                  color: "#2563eb",
                  borderRadius: 6,
                  fontSize: 11,
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                구매 인증
              </span>

              <span
                style={{
                  display: "inline-block",
                  padding: "5px 9px",
                  fontSize: 11,
                  fontWeight: 700,
                  marginBottom: 14,
                }}
              >
                {review.customerName}
              </span>

              <p
                style={{
                  margin: "0 0 20px",
                  fontSize: 14,
                  lineHeight: 1.8,
                  color: "#374151",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  minHeight: 20,
                }}
              >
                {review.content}
              </p>

              <div
                style={{
                  paddingTop: 14,
                  borderTop: "1px solid #f3f4f6",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  color: "#9ca3af",
                  fontSize: 12,
                }}
              >
                <div className="d-flex gap-3">
                  <span>상품 #{review.productId} :</span>
                  <span>{review.productName}</span>
                </div>

                <span>리뷰 #{review.reviewId}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
            marginTop: 32,
          }}
        >
          <button
            type="button"
            onClick={() => changePage(page - 1)}
            disabled={page === 0}
            style={{
              ...buttonStyle,
              opacity: page === 0 ? 0.5 : 1,
              cursor: page === 0 ? "not-allowed" : "pointer",
            }}
          >
            이전
          </button>

          <span
            style={{
              fontSize: 14,
              color: "#374151",
            }}
          >
            {page + 1} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => changePage(page + 1)}
            disabled={page >= totalPages - 1}
            style={{
              ...buttonStyle,
              opacity: page >= totalPages - 1 ? 0.5 : 1,
              cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
            }}
          >
            다음
          </button>
        </div>
      )}
    </main>
  );
}

const emptyStyle: CSSProperties = {
  padding: 60,
  textAlign: "center",
  border: "1px solid #e5e7eb",
  borderRadius: 14,
  background: "#fff",
  color: "#6b7280",
};

const buttonStyle: CSSProperties = {
  padding: "10px 16px",
  border: "1px solid #d1d5db",
  borderRadius: 8,
  background: "#fff",
  cursor: "pointer",
  fontSize: 13,
};
