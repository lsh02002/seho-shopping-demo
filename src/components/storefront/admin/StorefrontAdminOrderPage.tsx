import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties, FormEvent } from "react";
import { useParams } from "react-router-dom";

import {
  getAdminOrders,
  getAdminOrder,
  getAdminOrderShipment,
  startPreparingOrder,
  shipAdminOrder,
  deliverAdminOrder,
} from "../../../api/admin-order-api";

import type {
  AdminOrderSummary,
  AdminOrderDetail,
  OrderStatus,
  ShipmentResponse,
} from "../../../api/admin-order-api";

const PAGE_SIZE = 20;

const STATUS_OPTIONS: {
  value: OrderStatus;
  label: string;
}[] = [
  { value: "PENDING", label: "결제 대기" },
  { value: "PAID", label: "결제 완료" },
  { value: "PAYMENT_FAILED", label: "결제 실패" },
  { value: "CANCELLED", label: "주문 취소" },
  { value: "PREPARING", label: "상품 준비 중" },
  { value: "SHIPPED", label: "배송 중" },
  { value: "DELIVERED", label: "배송 완료" },
];

const getStatusLabel = (status: OrderStatus) =>
  STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status;

const getStatusColor = (status: OrderStatus): CSSProperties => {
  switch (status) {
    case "PAID":
      return { background: "#eff6ff", color: "#2563eb" };
    case "PREPARING":
      return { background: "#fff7ed", color: "#c2410c" };
    case "SHIPPED":
      return { background: "#f0fdf4", color: "#15803d" };
    case "DELIVERED":
      return { background: "#ecfdf5", color: "#047857" };
    case "PAYMENT_FAILED":
    case "CANCELLED":
      return { background: "#fef2f2", color: "#dc2626" };
    default:
      return { background: "#f1f5f9", color: "#64748b" };
  }
};

const formatPrice = (amount?: number | null) =>
  new Intl.NumberFormat("ko-KR").format(amount ?? 0) + "원";

const formatDate = (value?: string | null) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const styles: Record<string, CSSProperties> = {
  page: {
    width: "100%",
    maxWidth: 1400,
    margin: "0 auto",
    padding: 28,
    boxSizing: "border-box",
    color: "#172033",
  },
  header: {
    marginBottom: 26,
  },
  eyebrow: {
    marginBottom: 8,
    color: "#64748b",
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.5,
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
  },
  subtitle: {
    margin: "9px 0 0",
    color: "#64748b",
    fontSize: 13,
  },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    padding: 22,
    border: "1px solid #e9edf3",
    borderRadius: 14,
    background: "#fff",
  },
  statLabel: {
    display: "block",
    marginBottom: 12,
    color: "#64748b",
    fontSize: 12,
    fontWeight: 600,
  },
  statValue: {
    fontSize: 26,
    fontWeight: 800,
    color: "#0f172a",
  },
  statDescription: {
    display: "block",
    marginTop: 8,
    color: "#94a3b8",
    fontSize: 11,
  },
  panel: {
    overflow: "hidden",
    border: "1px solid #e9edf3",
    borderRadius: 16,
    background: "#fff",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    padding: 22,
  },
  toolbarTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
  },
  toolbarDescription: {
    margin: "6px 0 0",
    color: "#94a3b8",
    fontSize: 12,
  },
  filters: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  search: {
    width: 270,
    maxWidth: "100%",
    padding: "11px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    fontSize: 13,
    outlineColor: "#64748b",
    boxSizing: "border-box",
  },
  select: {
    padding: "11px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    background: "#fff",
    color: "#334155",
    fontSize: 13,
    cursor: "pointer",
  },
  tableScroll: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    minWidth: 900,
    borderCollapse: "collapse",
    textAlign: "left",
  },
  th: {
    padding: "15px 20px",
    background: "#f8fafc",
    borderBottom: "1px solid #e9edf3",
    color: "#64748b",
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: "nowrap",
  },
  td: {
    padding: "17px 20px",
    borderBottom: "1px solid #f1f5f9",
    color: "#475569",
    fontSize: 13,
    whiteSpace: "nowrap",
  },
  primary: {
    color: "#0f172a",
    fontWeight: 800,
  },
  secondary: {
    display: "block",
    marginTop: 5,
    color: "#94a3b8",
    fontSize: 11,
  },
  badge: {
    display: "inline-flex",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
  },
  button: {
    padding: "9px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 9,
    background: "#fff",
    color: "#334155",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },
  primaryButton: {
    padding: "11px 18px",
    border: "none",
    borderRadius: 9,
    background: "#111827",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },
  empty: {
    padding: "70px 20px",
    color: "#94a3b8",
    fontSize: 13,
    textAlign: "center",
  },
  error: {
    marginBottom: 20,
    padding: "14px 16px",
    border: "1px solid #fecaca",
    borderRadius: 10,
    background: "#fef2f2",
    color: "#b91c1c",
    fontSize: 13,
  },
  pagination: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 20,
    borderTop: "1px solid #f1f5f9",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    background: "rgba(15,23,42,0.55)",
  },
  modal: {
    width: "100%",
    maxWidth: 650,
    maxHeight: "90vh",
    overflowY: "auto",
    padding: 28,
    borderRadius: 18,
    background: "#fff",
    boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
    boxSizing: "border-box",
  },
  modalHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 24,
  },
  modalTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 800,
  },
  closeButton: {
    border: "none",
    background: "transparent",
    color: "#64748b",
    fontSize: 24,
    cursor: "pointer",
  },
  sectionTitle: {
    margin: "24px 0 12px",
    fontSize: 14,
    fontWeight: 800,
  },
  infoRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 16,
    padding: "11px 0",
    borderBottom: "1px solid #f1f5f9",
    fontSize: 13,
  },
  infoLabel: {
    color: "#64748b",
  },
  infoValue: {
    color: "#0f172a",
    fontWeight: 700,
    textAlign: "right",
    overflowWrap: "anywhere",
  },
  itemRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    padding: "13px 0",
    borderBottom: "1px solid #f1f5f9",
    fontSize: 13,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 26,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginTop: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: 700,
    color: "#475569",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outlineColor: "#64748b",
    boxSizing: "border-box",
    fontSize: 13,
  },
};

const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) => (
  <div style={styles.infoRow}>
    <span style={styles.infoLabel}>{label}</span>
    <span style={styles.infoValue}>
      {value === null || value === undefined || value === "" ? "-" : value}
    </span>
  </div>
);

const StorefrontAdminOrderPage = () => {
  const { storeId } = useParams();

  const parsedStoreId = Number(storeId);
  const validStoreId = Number.isInteger(parsedStoreId) && parsedStoreId > 0;

  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL");

  const [selectedOrder, setSelectedOrder] = useState<AdminOrderDetail | null>(
    null,
  );

  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const [shipment, setShipment] = useState<ShipmentResponse | null>(null);

  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  const loadOrders = useCallback(async () => {
    if (!validStoreId) return;

    try {
      const data = await getAdminOrders(parsedStoreId, {
        page,
        size: PAGE_SIZE,
        status: statusFilter === "ALL" ? undefined : statusFilter,
      });

      setOrders(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setError("");
    } catch (err) {
      console.error("주문 조회 실패", err);
      setError("주문 목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  }, [parsedStoreId, validStoreId, page, statusFilter]);

  useEffect(() => {
    if (!validStoreId) return;

    let cancelled = false;

    getAdminOrders(parsedStoreId, {
      page,
      size: PAGE_SIZE,
      status: statusFilter === "ALL" ? undefined : statusFilter,
    })
      .then((data) => {
        if (cancelled) return;

        setOrders(data.content);
        setTotalPages(data.totalPages);
        setTotalElements(data.totalElements);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;

        console.error("주문 조회 실패", err);
        setError("주문 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [parsedStoreId, validStoreId, page, statusFilter]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return orders;

    return orders.filter((order) =>
      [
        order.orderNumber,
        String(order.orderId),
        order.buyerName ?? "",
        order.buyerEmail ?? "",
      ].some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [orders, search]);

  const stats = useMemo(() => {
    return {
      total: totalElements,
      paid: orders.filter((order) => order.status === "PAID").length,
      preparing: orders.filter((order) => order.status === "PREPARING").length,
      shipped: orders.filter((order) => order.status === "SHIPPED").length,
      delivered: orders.filter((order) => order.status === "DELIVERED").length,
    };
  }, [orders, totalElements]);

  const openDetail = async (orderId: number) => {
    setDetailLoading(true);
    setModalError("");
    setShipment(null);
    setCarrier("");
    setTrackingNumber("");

    try {
      const detail = await getAdminOrder(parsedStoreId, orderId);

      setSelectedOrder(detail);

      if (detail.status === "SHIPPED" || detail.status === "DELIVERED") {
        try {
          const shipmentData = await getAdminOrderShipment(
            parsedStoreId,
            orderId,
          );

          setShipment(shipmentData);
        } catch (err) {
          console.error("배송 정보 조회 실패", err);
          setModalError("배송 정보를 불러오지 못했습니다.");
        }
      }
    } catch (err) {
      console.error("주문 상세 조회 실패", err);
      setError("주문 상세 정보를 불러오지 못했습니다.");
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    if (actionLoading) return;
    setSelectedOrder(null);
    setModalError("");
    setShipment(null);
  };

  const refreshAfterAction = async (orderId: number) => {
    const detail = await getAdminOrder(parsedStoreId, orderId);

    setSelectedOrder(detail);

    await loadOrders();

    if (detail.status === "SHIPPED" || detail.status === "DELIVERED") {
      try {
        const shipmentData = await getAdminOrderShipment(
          parsedStoreId,
          orderId,
        );

        setShipment(shipmentData);
      } catch (err) {
        console.error("배송 정보 조회 실패", err);
        setShipment(null);
      }
    }
  };

  const handlePreparing = async () => {
    if (!selectedOrder || actionLoading) return;

    setActionLoading(true);
    setModalError("");

    try {
      await startPreparingOrder(parsedStoreId, selectedOrder.orderId);

      await refreshAfterAction(selectedOrder.orderId);
    } catch (err) {
      console.error("상품 준비 처리 실패", err);
      setModalError("상품 준비 처리에 실패했습니다.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleShip = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedOrder || actionLoading) return;

    if (!carrier.trim() || !trackingNumber.trim()) {
      setModalError("배송사와 송장번호를 입력해주세요.");
      return;
    }

    setActionLoading(true);
    setModalError("");

    try {
      await shipAdminOrder(parsedStoreId, selectedOrder.orderId, {
        carrier: carrier.trim(),
        trackingNumber: trackingNumber.trim(),
      });

      await refreshAfterAction(selectedOrder.orderId);
    } catch (err) {
      console.error("배송 시작 처리 실패", err);
      setModalError("배송 시작 처리에 실패했습니다.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeliver = async () => {
    if (!selectedOrder || actionLoading) return;

    setActionLoading(true);
    setModalError("");

    try {
      await deliverAdminOrder(parsedStoreId, selectedOrder.orderId);

      await refreshAfterAction(selectedOrder.orderId);
    } catch (err) {
      console.error("배송 완료 처리 실패", err);
      setModalError("배송 완료 처리에 실패했습니다.");
    } finally {
      setActionLoading(false);
    }
  };

  if (!validStoreId) {
    return <div style={styles.empty}>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.eyebrow}>ORDER MANAGEMENT</div>
        <h1 style={styles.title}>주문 관리</h1>
        <p style={styles.subtitle}>
          스토어 #{parsedStoreId}의 주문과 배송 현황을 관리합니다.
        </p>
      </header>

      <section style={styles.stats}>
        {[
          {
            label: "전체 주문",
            value: stats.total,
            description: "현재 필터 기준 전체 건수",
          },
          {
            label: "결제 완료",
            value: stats.paid,
            description: "현재 페이지 기준",
          },
          {
            label: "상품 준비 중",
            value: stats.preparing,
            description: "현재 페이지 기준",
          },
          {
            label: "배송 중",
            value: stats.shipped,
            description: "현재 페이지 기준",
          },
          {
            label: "배송 완료",
            value: stats.delivered,
            description: "현재 페이지 기준",
          },
        ].map((stat) => (
          <div key={stat.label} style={styles.statCard}>
            <span style={styles.statLabel}>{stat.label}</span>

            <strong style={styles.statValue}>
              {stat.value.toLocaleString("ko-KR")}
            </strong>

            <span style={styles.statDescription}>{stat.description}</span>
          </div>
        ))}
      </section>

      {error && (
        <div style={styles.error} role="alert">
          {error}
        </div>
      )}

      <section style={styles.panel}>
        <div style={styles.toolbar}>
          <div>
            <h2 style={styles.toolbarTitle}>주문 목록</h2>

            <p style={styles.toolbarDescription}>
              서버 조회 {totalElements}건 · 현재 페이지 {filteredOrders.length}
              건 표시
            </p>
          </div>

          <div style={styles.filters}>
            <input
              type="search"
              style={styles.search}
              placeholder="현재 페이지 주문번호, 고객 검색"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              style={styles.select}
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as OrderStatus | "ALL");
                setPage(0);
              }}
            >
              <option value="ALL">전체 상태</option>

              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              style={styles.button}
              onClick={() => void loadOrders()}
              disabled={loading}
            >
              새로고침
            </button>
          </div>
        </div>

        {loading ? (
          <div style={styles.empty}>주문 목록을 불러오는 중...</div>
        ) : filteredOrders.length === 0 ? (
          <div style={styles.empty}>
            {search
              ? "현재 페이지에서 검색 결과가 없습니다."
              : "조회된 주문이 없습니다."}
          </div>
        ) : (
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>주문번호</th>
                  <th style={styles.th}>구매자</th>
                  <th style={styles.th}>주문일시</th>
                  <th style={styles.th}>결제금액</th>
                  <th style={styles.th}>주문상태</th>
                  <th style={styles.th}>관리</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.orderId}>
                    <td style={styles.td}>
                      <strong style={styles.primary}>
                        {order.orderNumber}
                      </strong>

                      <span style={styles.secondary}>ID #{order.orderId}</span>
                    </td>

                    <td style={styles.td}>
                      <strong style={styles.primary}>
                        {order.buyerName || "-"}
                      </strong>

                      <span style={styles.secondary}>
                        {order.buyerEmail || "-"}
                      </span>
                    </td>

                    <td style={styles.td}>{formatDate(order.createdAt)}</td>

                    <td style={styles.td}>
                      <strong style={styles.primary}>
                        {formatPrice(order.totalAmount)}
                      </strong>
                    </td>

                    <td style={styles.td}>
                      <span
                        style={{
                          ...styles.badge,
                          ...getStatusColor(order.status),
                        }}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <button
                        type="button"
                        style={styles.button}
                        onClick={() => void openDetail(order.orderId)}
                        disabled={detailLoading}
                      >
                        상세보기
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={styles.pagination}>
          <button
            type="button"
            style={styles.button}
            onClick={() => setPage((current) => current - 1)}
            disabled={loading || page === 0}
          >
            이전
          </button>

          <span style={{ fontSize: 13, color: "#64748b" }}>
            {totalPages === 0 ? 0 : page + 1} / {totalPages}
          </span>

          <button
            type="button"
            style={styles.button}
            onClick={() => setPage((current) => current + 1)}
            disabled={loading || page + 1 >= totalPages}
          >
            다음
          </button>
        </div>
      </section>

      {selectedOrder && (
        <div style={styles.modalOverlay} onClick={closeDetail}>
          <div
            style={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-label="주문 상세"
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div>
                <h2 style={styles.modalTitle}>주문 상세</h2>

                <span style={styles.secondary}>
                  {selectedOrder.orderNumber}
                </span>
              </div>

              <button
                type="button"
                style={styles.closeButton}
                onClick={closeDetail}
                disabled={actionLoading}
                aria-label="닫기"
              >
                ×
              </button>
            </div>

            {modalError && (
              <div style={styles.error} role="alert">
                {modalError}
              </div>
            )}

            <h3 style={styles.sectionTitle}>주문 정보</h3>

            <InfoRow label="주문번호" value={selectedOrder.orderNumber} />
            <InfoRow
              label="주문일시"
              value={formatDate(selectedOrder.createdAt)}
            />
            <InfoRow label="구매자" value={selectedOrder.buyerName} />
            <InfoRow label="이메일" value={selectedOrder.buyerEmail} />
            <InfoRow
              label="결제금액"
              value={formatPrice(selectedOrder.totalAmount)}
            />
            <InfoRow
              label="상태"
              value={getStatusLabel(selectedOrder.status)}
            />

            <h3 style={styles.sectionTitle}>주문 상품</h3>

            {!selectedOrder.items?.length ? (
              <p style={styles.secondary}>주문 상품 정보가 없습니다.</p>
            ) : (
              selectedOrder.items.map((item) => (
                <div key={item.orderItemId} style={styles.itemRow}>
                  <div>
                    <strong>{item.productName || "상품"}</strong>

                    <span style={styles.secondary}>
                      수량 {item.quantity ?? 0}개
                    </span>
                  </div>

                  <strong>
                    {formatPrice((item.unitPrice ?? 0) * (item.quantity ?? 0))}
                  </strong>
                </div>
              ))
            )}

            {(selectedOrder.status === "SHIPPED" ||
              selectedOrder.status === "DELIVERED") && (
              <>
                <h3 style={styles.sectionTitle}>배송 정보</h3>

                {shipment ? (
                  <>
                    <InfoRow label="배송사" value={shipment.carrier} />
                    <InfoRow label="송장번호" value={shipment.trackingNumber} />
                    <InfoRow label="배송 상태" value={shipment.status} />
                    <InfoRow
                      label="배송 시작일"
                      value="정보 없음"
                      //   value={formatDate(shipment.shippedAt)}
                    />
                    <InfoRow
                      label="배송 완료일"
                      value="정보 없음"
                      //   value={formatDate(shipment.deliveredAt)}
                    />
                  </>
                ) : (
                  <p style={styles.secondary}>
                    배송 정보를 확인할 수 없습니다.
                  </p>
                )}
              </>
            )}

            {selectedOrder.status === "PREPARING" && (
              <>
                <h3 style={styles.sectionTitle}>배송 시작</h3>

                <form onSubmit={handleShip}>
                  <label style={styles.field}>
                    <span style={styles.label}>배송사</span>
                    <input
                      style={styles.input}
                      value={carrier}
                      onChange={(event) => setCarrier(event.target.value)}
                      placeholder="예: CJ대한통운"
                      disabled={actionLoading}
                      required
                    />
                  </label>

                  <label style={styles.field}>
                    <span style={styles.label}>송장번호</span>
                    <input
                      style={styles.input}
                      value={trackingNumber}
                      onChange={(event) =>
                        setTrackingNumber(event.target.value)
                      }
                      placeholder="송장번호 입력"
                      disabled={actionLoading}
                      required
                    />
                  </label>

                  <div style={styles.actions}>
                    <button
                      type="submit"
                      style={styles.primaryButton}
                      disabled={actionLoading}
                    >
                      {actionLoading ? "처리 중..." : "배송 시작"}
                    </button>
                  </div>
                </form>
              </>
            )}

            <div style={styles.actions}>
              <button
                type="button"
                style={styles.button}
                onClick={closeDetail}
                disabled={actionLoading}
              >
                닫기
              </button>

              {selectedOrder.status === "PAID" && (
                <button
                  type="button"
                  style={styles.primaryButton}
                  onClick={() => void handlePreparing()}
                  disabled={actionLoading}
                >
                  {actionLoading ? "처리 중..." : "상품 준비 시작"}
                </button>
              )}

              {selectedOrder.status === "SHIPPED" && (
                <button
                  type="button"
                  style={styles.primaryButton}
                  onClick={() => void handleDeliver()}
                  disabled={actionLoading}
                >
                  {actionLoading ? "처리 중..." : "배송 완료 처리"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default StorefrontAdminOrderPage;
