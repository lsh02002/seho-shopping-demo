import { useEffect, useState } from "react";
import { getProductReviews, getReviewSummary } from "../../api/review-api";

import type { ReviewResponse, ReviewSummaryResponse } from "../../types/types";

type Props = {
  contentStyle?: React.CSSProperties;
  storeId: number;
  productId: number;
  title?: string;
  showSummary?: boolean;
  showDate?: boolean;
};

export default function ProductReviewSection({
  contentStyle,
  storeId,
  productId,
  title = "상품 리뷰",
  showSummary = true,
  showDate = true,
}: Props) {
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);

  const [summary, setSummary] = useState<ReviewSummaryResponse>({
    totalReviews: 0,
    averageRating: 0,
  });

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadReviews = async () => {
      try {
        const [reviewPage, reviewSummary] = await Promise.all([
          getProductReviews(storeId, productId, page),
          ...(showSummary ? [getReviewSummary(storeId, productId)] : []),
        ]);

        if (cancelled) return;

        setReviews(reviewPage.content ?? []);
        setTotalPages(reviewPage.totalPages ?? 0);

        if (reviewSummary) {
          setSummary(reviewSummary);
        }

        setError("");
      } catch (err) {
        if (cancelled) return;

        console.error("리뷰 조회 실패:", err);
        setError("리뷰를 불러오지 못했습니다.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadReviews();

    return () => {
      cancelled = true;
    };
  }, [storeId, productId, page, showSummary, retryKey]);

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
  };

  const retry = () => {
    setLoading(true);
    setError("");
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
      <>
        {"★".repeat(safeRating)}
        <span style={{ color: "#d1d5db" }}>{"★".repeat(5 - safeRating)}</span>
      </>
    );
  };

  return (
    <section
      style={{
        minWidth: 0,
        marginTop: 14,
        padding: 14,
        borderTop: "1px solid #e5e7eb",
        boxSizing: "border-box",
        ...contentStyle,
      }}
    >
      {/* 제목 */}
      {title.trim() && (
        <h2
          style={{
            margin: "0 0 20px",
            fontSize: 24,
            fontWeight: 700,
            color: "#111827",
          }}
        >
          {title}
        </h2>
      )}

      {/* 리뷰 요약 */}
      {showSummary && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: 24,
            borderRadius: 14,
            background: "#f9fafb",
            marginBottom: 24,
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: 36,
              fontWeight: 800,
              color: "#111827",
            }}
          >
            {summary.averageRating.toFixed(1)}
          </span>

          <div>
            <div
              style={{
                color: "#f59e0b",
                fontSize: 23,
                letterSpacing: 2,
              }}
            >
              {renderStars(summary.averageRating)}
            </div>

            <div
              style={{
                marginTop: 4,
                fontSize: 13,
                color: "#6b7280",
              }}
            >
              총 {summary.totalReviews.toLocaleString()}개의 리뷰
            </div>
          </div>
        </div>
      )}

      {/* 로딩 */}
      {loading ? (
        <div
          style={{
            padding: 40,
            textAlign: "center",
            color: "#6b7280",
          }}
        >
          리뷰를 불러오는 중...
        </div>
      ) : error ? (
        /* 오류 */
        <div
          role="alert"
          style={{
            padding: 40,
            textAlign: "center",
            border: "1px solid #fecaca",
            borderRadius: 12,
          }}
        >
          <p
            style={{
              margin: "0 0 16px",
              color: "#dc2626",
            }}
          >
            {error}
          </p>

          <button
            type="button"
            onClick={retry}
            style={{
              padding: "9px 16px",
              border: "1px solid #d1d5db",
              borderRadius: 8,
              background: "#fff",
              cursor: "pointer",
            }}
          >
            다시 시도
          </button>
        </div>
      ) : reviews.length === 0 ? (
        /* 리뷰 없음 */
        <div
          style={{
            padding: 48,
            textAlign: "center",
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            color: "#6b7280",
          }}
        >
          아직 등록된 리뷰가 없습니다.
        </div>
      ) : (
        <>
          {/* 리뷰 카드 목록 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
              gap: 16,
            }}
          >
            {reviews.map((review) => (
              <article
                key={review.reviewId}
                style={{
                  minWidth: 0,
                  padding: 20,
                  border: "1px solid #e5e7eb",
                  borderRadius: 14,
                  background: "#fff",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  boxSizing: "border-box",
                }}
              >
                {/* 별점 및 날짜 */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      color: "#f59e0b",
                      fontSize: 18,
                      letterSpacing: 1,
                    }}
                    aria-label={`별점 ${review.rating}점`}
                  >
                    {renderStars(review.rating)}
                  </span>

                  {showDate && (
                    <span
                      style={{
                        fontSize: 12,
                        color: "#9ca3af",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatDate(review.createdAt)}
                    </span>
                  )}
                </div>

                {/* 구매 인증 */}
                <div
                  style={{
                    display: "inline-block",
                    padding: "4px 8px",
                    background: "#eff6ff",
                    color: "#2563eb",
                    borderRadius: 5,
                    fontSize: 11,
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  구매 인증
                </div>

                {/* 리뷰 내용 */}
                <p
                  style={{
                    margin: 0,
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: "#374151",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {review.content}
                </p>

                {/* 카드 하단 */}
                <div
                  style={{
                    marginTop: 18,
                    paddingTop: 12,
                    borderTop: "1px solid #f3f4f6",
                    color: "#9ca3af",
                    fontSize: 12,
                  }}
                >
                  구매 고객 · 리뷰 #{review.reviewId}
                </div>
              </article>
            ))}
          </div>

          {/* 페이지네이션 */}
          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
                marginTop: 28,
              }}
            >
              <button
                type="button"
                onClick={() => changePage(page - 1)}
                disabled={loading || page === 0}
                style={{
                  padding: "9px 14px",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  background: "#fff",
                  cursor: loading || page === 0 ? "not-allowed" : "pointer",
                  opacity: page === 0 ? 0.5 : 1,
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
                disabled={loading || page >= totalPages - 1}
                style={{
                  padding: "9px 14px",
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  background: "#fff",
                  cursor:
                    loading || page >= totalPages - 1
                      ? "not-allowed"
                      : "pointer",
                  opacity: page >= totalPages - 1 ? 0.5 : 1,
                }}
              >
                다음
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
