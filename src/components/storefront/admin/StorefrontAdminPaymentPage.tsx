import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { type AdminPaymentResponse } from "../../../types/types";
import { getAdminPayments } from "../../../api/admin-payment-api";

// 실제 프로젝트의 API 파일 위치에 맞게 import 경로 수정

type PaymentFilter = "ALL" | string;

const PAGE_SIZE = 20;

const pageStyle: React.CSSProperties = {
  minHeight: "100%",
  padding: "28px",
  backgroundColor: "#f8fafc",
  color: "#0f172a",
};

const cardStyle: React.CSSProperties = {
  backgroundColor: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "14px",
  boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
};

const buttonStyle: React.CSSProperties = {
  padding: "10px 15px",
  border: "1px solid #cbd5e1",
  borderRadius: "9px",
  backgroundColor: "#ffffff",
  color: "#334155",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
};

const inputStyle: React.CSSProperties = {
  padding: "11px 13px",
  border: "1px solid #cbd5e1",
  borderRadius: "9px",
  backgroundColor: "#ffffff",
  color: "#0f172a",
  fontSize: "13px",
  outline: "none",
};

const thStyle: React.CSSProperties = {
  padding: "14px 18px",
  textAlign: "left",
  fontSize: "12px",
  fontWeight: 700,
  color: "#64748b",
  borderBottom: "1px solid #e2e8f0",
  backgroundColor: "#f8fafc",
  whiteSpace: "nowrap",
};

const tdStyle: React.CSSProperties = {
  padding: "17px 18px",
  borderBottom: "1px solid #f1f5f9",
  fontSize: "13px",
  whiteSpace: "nowrap",
};

function formatAmount(amount: number): string {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string): string {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDING: "결제 대기",
    READY: "결제 준비",
    PAID: "결제 완료",
    SUCCESS: "결제 성공",
    COMPLETED: "결제 완료",
    FAILED: "결제 실패",
    PAYMENT_FAILED: "결제 실패",
    CANCELLED: "결제 취소",
    CANCELED: "결제 취소",
    PARTIAL_CANCELLED: "부분 취소",
    REFUNDED: "환불 완료",
  };

  return labels[status] ?? status;
}

function getStatusStyle(status: string): React.CSSProperties {
  switch (status) {
    case "PAID":
    case "SUCCESS":
    case "COMPLETED":
      return {
        color: "#047857",
        backgroundColor: "#ecfdf5",
        borderColor: "#a7f3d0",
      };

    case "PENDING":
    case "READY":
      return {
        color: "#a16207",
        backgroundColor: "#fefce8",
        borderColor: "#fde68a",
      };

    case "FAILED":
    case "PAYMENT_FAILED":
      return {
        color: "#b91c1c",
        backgroundColor: "#fef2f2",
        borderColor: "#fecaca",
      };

    case "CANCELLED":
    case "CANCELED":
    case "PARTIAL_CANCELLED":
    case "REFUNDED":
      return {
        color: "#64748b",
        backgroundColor: "#f1f5f9",
        borderColor: "#e2e8f0",
      };

    default:
      return {
        color: "#475569",
        backgroundColor: "#f8fafc",
        borderColor: "#e2e8f0",
      };
  }
}

function PaymentStatusBadge({ status }: { status: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 10px",
        border: "1px solid",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 700,
        ...getStatusStyle(status),
      }}
    >
      {getStatusLabel(status)}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div
      style={{
        ...cardStyle,
        padding: "22px",
        flex: "1 1 200px",
        minWidth: 0,
      }}
    >
      <div
        style={{
          fontSize: "13px",
          fontWeight: 600,
          color: "#64748b",
          marginBottom: "12px",
        }}
      >
        {label}
      </div>

      <div
        style={{
          fontSize: "26px",
          fontWeight: 800,
          letterSpacing: "-0.8px",
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </div>

      {description && (
        <div
          style={{
            marginTop: "10px",
            fontSize: "12px",
            color: "#94a3b8",
          }}
        >
          {description}
        </div>
      )}
    </div>
  );
}

export default function StorefrontAdminPaymentPage() {
  const { storeId: storeIdParam } = useParams<{
    storeId: string;
  }>();

  const storeId = Number(storeIdParam);
  const validStoreId = Number.isInteger(storeId) && storeId > 0;

  const [payments, setPayments] = useState<AdminPaymentResponse[]>([]);
  const [page, setPage] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentFilter>("ALL");

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // useEffect 내부에서 동기적으로 setState를 호출하지 않도록
  // API 요청 완료 시점에만 상태를 업데이트함.
  useEffect(() => {
    if (!validStoreId) return;

    let cancelled = false;

    getAdminPayments(storeId, {
      page,
      size: PAGE_SIZE,
    })
      .then((response) => {
        if (cancelled) return;

        setPayments(response.content);
        setTotalElements(response.totalElements);
        setTotalPages(response.totalPages);
        setError(null);
        setLastUpdated(new Date());
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        console.error("결제 목록 조회 실패:", err);
        setError("결제 내역을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [storeId, validStoreId, page]);

  const refreshPayments = useCallback(async () => {
    if (!validStoreId || refreshing) return;

    setRefreshing(true);
    setError(null);

    try {
      const response = await getAdminPayments(storeId, {
        page,
        size: PAGE_SIZE,
      });

      setPayments(response.content);
      setTotalElements(response.totalElements);
      setTotalPages(response.totalPages);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("결제 목록 새로고침 실패:", err);
      setError("결제 내역을 새로고침하지 못했습니다.");
    } finally {
      setRefreshing(false);
    }
  }, [storeId, validStoreId, refreshing, page]);

  const changePage = (nextPage: number) => {
    if (
      loading ||
      refreshing ||
      nextPage < 0 ||
      nextPage >= totalPages ||
      nextPage === page
    ) {
      return;
    }

    setLoading(true);
    setPage(nextPage);
    setSearchKeyword("");
    setStatusFilter("ALL");
  };

  const statuses = useMemo(() => {
    return [...new Set(payments.map((payment) => payment.status))]
      .filter(Boolean)
      .sort();
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesStatus =
        statusFilter === "ALL" || payment.status === statusFilter;

      const matchesKeyword =
        keyword === "" ||
        String(payment.paymentId).includes(keyword) ||
        String(payment.orderId).includes(keyword) ||
        payment.orderNumber?.toLowerCase().includes(keyword);

      return matchesStatus && matchesKeyword;
    });
  }, [payments, searchKeyword, statusFilter]);

  const summary = useMemo(() => {
    const successfulStatuses = new Set(["PAID", "SUCCESS", "COMPLETED"]);

    const failedStatuses = new Set(["FAILED", "PAYMENT_FAILED"]);

    const cancelledStatuses = new Set([
      "CANCELLED",
      "CANCELED",
      "PARTIAL_CANCELLED",
      "REFUNDED",
    ]);

    const successfulPayments = payments.filter((payment) =>
      successfulStatuses.has(payment.status),
    );

    const failedCount = payments.filter((payment) =>
      failedStatuses.has(payment.status),
    ).length;

    const cancelledCount = payments.filter((payment) =>
      cancelledStatuses.has(payment.status),
    ).length;

    const paidAmount = successfulPayments.reduce(
      (total, payment) => total + Number(payment.amount ?? 0),
      0,
    );

    return {
      totalCount: payments.length,
      successfulCount: successfulPayments.length,
      failedCount,
      cancelledCount,
      paidAmount,
    };
  }, [payments]);

  if (!validStoreId) {
    return (
      <div style={pageStyle}>
        <div style={{ ...cardStyle, padding: "30px" }}>
          올바르지 않은 사업장 ID입니다.
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      {/* 헤더 */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "26px",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 700,
              color: "#64748b",
              marginBottom: "7px",
            }}
          >
            STOREFRONT ADMIN
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: "27px",
              fontWeight: 800,
              letterSpacing: "-0.8px",
            }}
          >
            결제 관리
          </h1>

          <p
            style={{
              margin: "9px 0 0",
              fontSize: "13px",
              color: "#64748b",
            }}
          >
            스토어의 결제 내역과 결제 상태를 확인할 수 있습니다.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: "9px",
          }}
        >
          <button
            type="button"
            onClick={() => void refreshPayments()}
            disabled={loading || refreshing}
            style={{
              ...buttonStyle,
              opacity: loading || refreshing ? 0.6 : 1,
            }}
          >
            {refreshing ? "새로고침 중..." : "↻ 새로고침"}
          </button>

          {lastUpdated && (
            <span
              style={{
                fontSize: "11px",
                color: "#94a3b8",
              }}
            >
              마지막 조회: {formatDate(lastUpdated.toISOString())}
            </span>
          )}
        </div>
      </div>

      {/* 통계 */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <SummaryCard
          label="전체 결제 건수"
          value={`${summary.totalCount.toLocaleString()}건`}
          description="현재 조회된 결제 내역 기준"
        />

        <SummaryCard
          label="결제 성공"
          value={`${summary.successfulCount.toLocaleString()}건`}
          description="PAID / SUCCESS / COMPLETED"
        />

        <SummaryCard
          label="결제 완료 금액"
          value={formatAmount(summary.paidAmount)}
          description="성공 상태 결제 금액 합계"
        />

        <SummaryCard
          label="실패 / 취소"
          value={`${(
            summary.failedCount + summary.cancelledCount
          ).toLocaleString()}건`}
          description={`실패 ${summary.failedCount}건 · 취소 ${summary.cancelledCount}건`}
        />
      </div>

      {/* 결제 목록 */}
      <div style={{ ...cardStyle, overflow: "hidden" }}>
        <div
          style={{
            padding: "22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: "17px",
                fontWeight: 800,
              }}
            >
              결제 내역
            </h2>

            <p
              style={{
                margin: "6px 0 0",
                fontSize: "12px",
                color: "#64748b",
              }}
            >
              검색 결과 {filteredPayments.length.toLocaleString()}건
            </p>
          </div>

          <div
            style={{
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <input
              type="text"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="주문번호 또는 결제 ID 검색"
              style={{
                ...inputStyle,
                width: "240px",
                maxWidth: "100%",
              }}
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              style={{
                ...inputStyle,
                minWidth: "140px",
                cursor: "pointer",
              }}
            >
              <option value="ALL">전체 상태</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {getStatusLabel(status)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              margin: "18px 22px 0",
              padding: "13px 15px",
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              borderRadius: "9px",
              color: "#b91c1c",
              fontSize: "13px",
            }}
          >
            {error}
          </div>
        )}

        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "800px",
            }}
          >
            <thead>
              <tr>
                <th style={thStyle}>결제 ID</th>
                <th style={thStyle}>주문번호</th>
                <th style={thStyle}>주문 ID</th>
                <th style={thStyle}>결제 금액</th>
                <th style={thStyle}>결제 상태</th>
                <th style={thStyle}>결제 일시</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "65px 20px",
                      textAlign: "center",
                      color: "#64748b",
                      fontSize: "13px",
                    }}
                  >
                    결제 내역을 불러오는 중입니다...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      padding: "65px 20px",
                      textAlign: "center",
                      color: "#94a3b8",
                      fontSize: "13px",
                    }}
                  >
                    {error
                      ? "결제 내역을 표시할 수 없습니다."
                      : searchKeyword || statusFilter !== "ALL"
                        ? "검색 조건에 맞는 결제 내역이 없습니다."
                        : "아직 등록된 결제 내역이 없습니다."}
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td
                      style={{
                        ...tdStyle,
                        fontWeight: 700,
                        color: "#475569",
                      }}
                    >
                      #{payment.paymentId}
                    </td>

                    <td
                      style={{
                        ...tdStyle,
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      {payment.orderNumber || "-"}
                    </td>

                    <td
                      style={{
                        ...tdStyle,
                        color: "#64748b",
                      }}
                    >
                      #{payment.orderId}
                    </td>

                    <td
                      style={{
                        ...tdStyle,
                        fontWeight: 800,
                        fontSize: "14px",
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {formatAmount(Number(payment.amount ?? 0))}
                    </td>

                    <td style={tdStyle}>
                      <PaymentStatusBadge status={payment.status} />
                    </td>

                    <td
                      style={{
                        ...tdStyle,
                        color: "#64748b",
                      }}
                    >
                      {formatDate(payment.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            padding: "16px 22px",
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            fontSize: "12px",
            color: "#64748b",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              flexWrap: "wrap",
              width: "100%",
            }}
          >
            <span>
              전체 {totalElements.toLocaleString()}건 · 현재 표시{" "}
              {filteredPayments.length.toLocaleString()}건
            </span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <button
                type="button"
                onClick={() => changePage(page - 1)}
                disabled={loading || refreshing || page === 0}
                style={{
                  ...buttonStyle,
                  opacity: loading || refreshing || page === 0 ? 0.5 : 1,
                }}
              >
                이전
              </button>

              <span
                style={{
                  minWidth: "100px",
                  textAlign: "center",
                  fontWeight: 700,
                  color: "#334155",
                }}
              >
                {totalPages === 0 ? 0 : page + 1} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => changePage(page + 1)}
                disabled={
                  loading ||
                  refreshing ||
                  totalPages === 0 ||
                  page >= totalPages - 1
                }
                style={{
                  ...buttonStyle,
                  opacity:
                    loading ||
                    refreshing ||
                    totalPages === 0 ||
                    page >= totalPages - 1
                      ? 0.5
                      : 1,
                }}
              >
                다음
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
