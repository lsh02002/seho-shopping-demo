import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";

import { getAdminStoreReviews } from "../../../api/admin-review-api";

import type {
  ReviewResponse,
  AdminReviewPageResponse,
} from "../../../types/types";
import { useParams } from "react-router-dom";

const PAGE_SIZE = 20;

export default function StorefrontAdminReviewPage() {
  const { storeId: storeIdParam } = useParams<{
    storeId: string;
  }>();
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [keyword, setKeyword] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadReviews() {
      setLoading(true);
      setError("");

      try {
        const response: AdminReviewPageResponse = await getAdminStoreReviews(
          Number(storeIdParam),
          page,
          PAGE_SIZE,
        );

        if (cancelled) return;

        setReviews(response.content ?? []);
        setTotalPages(response.totalPages ?? 0);
        setTotalElements(response.totalElements ?? 0);
      } catch (err) {
        if (cancelled) return;

        console.error("관리자 리뷰 조회 실패:", err);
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
  }, [storeIdParam, page, retryKey]);

  const filteredReviews = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return reviews.filter((review) => {
      const matchesRating =
        ratingFilter === "all" || review.rating === Number(ratingFilter);

      const matchesKeyword =
        !search ||
        review.content.toLowerCase().includes(search) ||
        String(review.reviewId).includes(search);

      return matchesRating && matchesKeyword;
    });
  }, [reviews, keyword, ratingFilter]);

  const formatDate = (value: string) => {
    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("ko-KR");
  };

  const renderStars = (rating: number) => {
    const safeRating = Math.max(0, Math.min(5, Math.round(rating)));

    return (
      <span
        style={{
          color: "#f59e0b",
          fontSize: 17,
          letterSpacing: 1,
        }}
      >
        {"★".repeat(safeRating)}
        <span style={{ color: "#d1d5db" }}>{"★".repeat(5 - safeRating)}</span>
      </span>
    );
  };

  const changePage = (nextPage: number) => {
    if (
      loading ||
      nextPage < 0 ||
      nextPage >= totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);
  };

  const retry = () => {
    setRetryKey((prev) => prev + 1);
  };

  return (
    <main
      style={{
        width: "100%",
        minWidth: 0,
        padding: 28,
        boxSizing: "border-box",
      }}
    >
      {/* 페이지 헤더 */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 24,
        }}
      >
        <div>
          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 26,
              fontWeight: 800,
              color: "#111827",
            }}
          >
            리뷰 관리
          </h1>

          <p
            style={{
              margin: 0,
              color: "#6b7280",
              fontSize: 14,
            }}
          >
            스토어 #{storeIdParam}의 상품 리뷰 목록입니다.
          </p>
        </div>

        <div
          style={{
            padding: "12px 20px",
            borderRadius: 12,
            border: "1px solid #e5e7eb",
            background: "#f9fafb",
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
              fontSize: 24,
              color: "#111827",
            }}
          >
            {totalElements.toLocaleString()}
          </strong>
        </div>
      </div>

      {/* 검색 및 별점 필터 */}
      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          padding: 18,
          marginBottom: 20,
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 12,
        }}
      >
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="리뷰 내용 또는 리뷰 ID 검색"
          style={{
            flex: "1 1 240px",
            minWidth: 0,
            padding: "11px 12px",
            border: "1px solid #d1d5db",
            borderRadius: 8,
            fontSize: 14,
            boxSizing: "border-box",
          }}
        />

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          style={{
            padding: "11px 12px",
            border: "1px solid #d1d5db",
            borderRadius: 8,
            background: "#fff",
            fontSize: 14,
          }}
        >
          <option value="all">전체 별점</option>
          <option value="5">5점</option>
          <option value="4">4점</option>
          <option value="3">3점</option>
          <option value="2">2점</option>
          <option value="1">1점</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setKeyword("");
            setRatingFilter("all");
          }}
          style={buttonStyle}
        >
          초기화
        </button>
      </div>

      {/* 조회 결과 */}
      {loading ? (
        <div style={emptyStyle}>리뷰를 불러오는 중...</div>
      ) : error ? (
        <div
          role="alert"
          style={{
            ...emptyStyle,
            color: "#dc2626",
          }}
        >
          <p>{error}</p>

          <button type="button" onClick={retry} style={buttonStyle}>
            다시 시도
          </button>
        </div>
      ) : filteredReviews.length === 0 ? (
        <div style={emptyStyle}>
          {keyword || ratingFilter !== "all"
            ? "검색 조건에 맞는 리뷰가 없습니다."
            : "등록된 리뷰가 없습니다."}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {filteredReviews.map((review) => (
            <article
              key={review.reviewId}
              style={{
                padding: 22,
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                background: "#fff",
              }}
            >
              {/* 리뷰 번호 및 작성일 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  marginBottom: 14,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <strong
                    style={{
                      fontSize: 14,
                      color: "#111827",
                    }}
                  >
                    리뷰 #{review.reviewId}
                  </strong>

                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: 6,
                      background: "#eff6ff",
                      color: "#2563eb",
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    구매 인증
                  </span>
                </div>

                <span
                  style={{
                    color: "#9ca3af",
                    fontSize: 12,
                  }}
                >
                  {formatDate(review.createdAt)}
                </span>
              </div>

              {/* 별점 */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                {renderStars(review.rating)}

                <span
                  style={{
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  {review.rating} / 5
                </span>
              </div>

              {/* 리뷰 내용 */}
              <p
                style={{
                  margin: "0 0 18px",
                  fontSize: 14,
                  lineHeight: 1.8,
                  color: "#374151",
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {review.content}
              </p>

              {/* 상품 및 고객 정보 */}
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  flexWrap: "wrap",
                  paddingTop: 14,
                  borderTop: "1px solid #f3f4f6",
                  color: "#6b7280",
                  fontSize: 12,
                }}
              >
                <span>상품 ID: {review.productId}</span>

                <span>고객 ID: {review.customerId}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 페이지네이션 */}
      {!loading && !error && totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 12,
            marginTop: 28,
          }}
        >
          <button
            type="button"
            onClick={() => changePage(page - 1)}
            disabled={page === 0}
            style={buttonStyle}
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
            style={buttonStyle}
          >
            다음
          </button>
        </div>
      )}

      {(keyword || ratingFilter !== "all") && (
        <p
          style={{
            marginTop: 16,
            textAlign: "right",
            fontSize: 12,
            color: "#9ca3af",
          }}
        >
          검색과 별점 필터는 현재 페이지에만 적용됩니다.
        </p>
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
};
