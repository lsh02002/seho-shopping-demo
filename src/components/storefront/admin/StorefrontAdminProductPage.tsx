import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  deleteAdminProduct,
  getAdminProducts,
} from "../../../api/admin-product-api";

import type {
  StorefrontCategory,
  StorefrontProduct,
} from "../../../types/types";
import { getStorefrontCategories } from "../../../api/category-api";

const styles: Record<string, CSSProperties> = {
  page: {
    width: "100%",
    maxWidth: 1440,
    padding: 24,
    boxSizing: "border-box",
    color: "#172033",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 24,
  },

  eyebrow: {
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.5,
    color: "#64748b",
    marginBottom: 8,
  },

  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
    letterSpacing: -0.8,
  },

  subtitle: {
    margin: "8px 0 0",
    fontSize: 13,
    color: "#64748b",
  },

  createButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "12px 18px",
    border: "none",
    borderRadius: 10,
    background: "#111827",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
    cursor: "pointer",
  },

  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12,
    marginBottom: 24,
  },

  statCard: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    minWidth: 0,
    padding: 20,
    border: "1px solid #e9edf3",
    borderRadius: 14,
    background: "#fff",
  },

  statLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: 600,
  },

  statValue: {
    fontSize: 28,
    fontWeight: 800,
    color: "#0f172a",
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
    padding: 20,
  },

  sectionTitle: {
    margin: 0,
    fontSize: 18,
    fontWeight: 800,
  },

  sectionSubtitle: {
    margin: "6px 0 0",
    fontSize: 12,
    color: "#94a3b8",
  },

  search: {
    width: 320,
    maxWidth: "100%",
    padding: "11px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outline: "none",
    fontSize: 13,
    background: "#fff",
    boxSizing: "border-box",
  },

  tableScroll: {
    width: "100%",
    overflowX: "auto",
  },

  table: {
    width: "100%",
    minWidth: 920,
    borderCollapse: "collapse",
    textAlign: "left",
  },

  th: {
    padding: "15px 18px",
    background: "#f8fafc",
    color: "#64748b",
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: "nowrap",
    borderBottom: "1px solid #e9edf3",
  },

  td: {
    padding: "15px 18px",
    borderBottom: "1px solid #f1f5f9",
    fontSize: 13,
    verticalAlign: "middle",
  },

  productCell: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minWidth: 230,
  },

  imageBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 56,
    height: 56,
    overflow: "hidden",
    border: "1px solid #e9edf3",
    borderRadius: 10,
    background: "#f8fafc",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },

  noImage: {
    fontSize: 9,
    color: "#94a3b8",
  },

  productInfo: {
    display: "flex",
    flexDirection: "column",
    gap: 5,
    minWidth: 0,
  },

  productName: {
    maxWidth: 230,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: 14,
    fontWeight: 700,
    color: "#0f172a",
  },

  productSlug: {
    maxWidth: 230,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: 12,
    color: "#64748b",
  },

  muted: {
    color: "#64748b",
  },

  price: {
    fontWeight: 800,
    color: "#0f172a",
    whiteSpace: "nowrap",
  },

  status: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    padding: "7px 10px",
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    whiteSpace: "nowrap",
  },

  statusRegistered: {
    background: "#ecfdf5",
    color: "#047857",
  },

  statusMissing: {
    background: "#fffbeb",
    color: "#b45309",
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "currentColor",
  },

  actions: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 8,
    whiteSpace: "nowrap",
  },

  editButton: {
    padding: "8px 13px",
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    background: "#fff",
    color: "#334155",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },

  deleteButton: {
    padding: "8px 13px",
    border: "1px solid #fecaca",
    borderRadius: 8,
    background: "#fff",
    color: "#dc2626",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  },

  disabledButton: {
    opacity: 0.5,
    cursor: "not-allowed",
  },

  error: {
    margin: "0 20px 16px",
    padding: "12px 14px",
    border: "1px solid #fecaca",
    borderRadius: 10,
    background: "#fef2f2",
    color: "#b91c1c",
    fontSize: 13,
  },

  message: {
    padding: "64px 20px",
    textAlign: "center",
    fontSize: 13,
    color: "#64748b",
  },

  footer: {
    display: "flex",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    padding: "16px 20px",
    borderTop: "1px solid #f1f5f9",
    fontSize: 11,
    color: "#94a3b8",
  },
};

const formatPrice = (price: number, currency: string) => {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: currency || "KRW",
    maximumFractionDigits: 0,
  }).format(price);
};

const StorefrontAdminProductPage = () => {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const parsedStoreId = Number(storeId);

  const validStoreId = Number.isInteger(parsedStoreId) && parsedStoreId > 0;

  const [products, setProducts] = useState<StorefrontProduct[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<StorefrontCategory[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!validStoreId) return;

    let cancelled = false;

    getAdminProducts<StorefrontProduct>(parsedStoreId)
      .then((data) => {
        if (cancelled) return;

        console.log(data);

        setProducts(data);
        setError("");
      })
      .catch((err) => {
        console.error("상품 조회 실패", err);

        if (!cancelled) {
          setError("상품 목록을 불러오지 못했습니다.");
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
  }, [parsedStoreId, validStoreId]);

  useEffect(() => {
    if (!validStoreId) return;

    let cancelled = false;

    getStorefrontCategories(parsedStoreId)
      .then((data) => {
        if (cancelled) return;

        setCategoryOptions(data);
      })
      .catch((err) => {
        console.error("카테고리 조회 실패", err);
      });

    return () => {
      cancelled = true;
    };
  }, [parsedStoreId, validStoreId]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return products;

    return products.filter((product) =>
      [
        product.name,
        product.brand ?? "",
        product.slug,
        String(product.productId),
      ].some((value) => value.toLowerCase().includes(keyword)),
    );
  }, [products, search]);

  const selectedCategory = (product: StorefrontProduct) =>
    categoryOptions.find(
      (category) => category.categoryId === product.categoryId,
    );

  const registeredCount = products.filter(
    (product) => (product.variants?.length ?? 0) > 0,
  ).length;

  const handleCreate = () => {
    navigate(`/admin/store/${parsedStoreId}/products/new`);
  };

  const handleEdit = (productId: number) => {
    navigate(`/admin/store/${parsedStoreId}/products/${productId}/edit`);
  };

  const handleDelete = async (product: StorefrontProduct) => {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `"${product.name}" 상품을 삭제하시겠습니까?\n삭제 후에는 복구할 수 없습니다.`,
    );

    if (!confirmed) return;

    setDeletingId(product.productId);
    setError("");

    try {
      await deleteAdminProduct(parsedStoreId, product.productId);

      setProducts((current) =>
        current.filter((item) => item.productId !== product.productId),
      );
    } catch (err) {
      console.error("상품 삭제 실패", err);

      setError(`"${product.name}" 상품을 삭제하지 못했습니다.`);
    } finally {
      setDeletingId(null);
    }
  };

  if (!validStoreId) {
    return <div style={styles.message}>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>PRODUCT MANAGEMENT</div>

          <h1 style={styles.title}>상품 관리</h1>

          <p style={styles.subtitle}>
            스토어 상품을 등록하고 수정하거나 삭제할 수 있습니다.
          </p>
        </div>

        <button
          type="button"
          style={styles.createButton}
          onClick={handleCreate}
        >
          <span style={{ fontSize: 18 }}>＋</span>
          상품 등록
        </button>
      </header>

      <section style={styles.stats}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>전체 상품</span>
          <strong style={styles.statValue}>{products.length}</strong>
        </div>

        <div style={styles.statCard}>
          <span style={styles.statLabel}>옵션 등록 상품</span>
          <strong style={styles.statValue}>{registeredCount}</strong>
        </div>

        <div style={styles.statCard}>
          <span style={styles.statLabel}>옵션 미등록 상품</span>
          <strong style={styles.statValue}>
            {products.length - registeredCount}
          </strong>
        </div>
      </section>

      <section style={styles.panel}>
        <div style={styles.toolbar}>
          <div>
            <h2 style={styles.sectionTitle}>상품 목록</h2>
            <p style={styles.sectionSubtitle}>
              전체 {products.length}개 · 표시 {filteredProducts.length}개
            </p>
          </div>

          <input
            type="search"
            style={styles.search}
            placeholder="상품명, 브랜드, 슬러그, ID 검색"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {error && (
          <div style={styles.error} role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div style={styles.message}>상품을 불러오는 중입니다...</div>
        ) : error && products.length === 0 ? (
          <div style={styles.message}>상품 목록을 확인할 수 없습니다.</div>
        ) : filteredProducts.length === 0 ? (
          <div style={styles.message}>
            {search ? "검색 결과가 없습니다." : "등록된 상품이 없습니다."}
          </div>
        ) : (
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>상품 정보</th>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>카테고리</th>
                  <th style={styles.th}>브랜드</th>
                  <th style={styles.th}>기본 가격</th>
                  <th style={styles.th}>옵션</th>
                  <th
                    style={{
                      ...styles.th,
                      textAlign: "right",
                    }}
                  >
                    관리
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const variantCount = product.variants?.length ?? 0;

                  const isDeleting = deletingId === product.productId;

                  return (
                    <tr key={product.productId}>
                      <td style={styles.td}>
                        <div style={styles.productCell}>
                          <div style={styles.imageBox}>
                            {product.imageUrls ? (
                              <img
                                src={product.imageUrls[0]}
                                alt={product.name}
                                loading="lazy"
                                style={styles.image}
                              />
                            ) : (
                              <span style={styles.noImage}>NO IMAGE</span>
                            )}
                          </div>

                          <div style={styles.productInfo}>
                            <strong
                              style={styles.productName}
                              title={product.name}
                            >
                              {product.name}
                            </strong>

                            <span
                              style={styles.productSlug}
                              title={product.slug}
                            >
                              {product.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td
                        style={{
                          ...styles.td,
                          ...styles.muted,
                        }}
                      >
                        #{product.productId}
                      </td>

                      <td style={styles.td}>
                        {selectedCategory(product)?.name ?? "-"}
                      </td>
                      <td style={styles.td}>{product.brand || "-"}</td>

                      <td
                        style={{
                          ...styles.td,
                          ...styles.price,
                        }}
                      >
                        {formatPrice(product.basePrice, product.currency)}
                      </td>

                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.status,
                            ...(variantCount > 0
                              ? styles.statusRegistered
                              : styles.statusMissing),
                          }}
                        >
                          <span style={styles.statusDot} />

                          {variantCount > 0
                            ? `${variantCount}개 등록`
                            : "미등록"}
                        </span>
                      </td>

                      <td style={styles.td}>
                        <div style={styles.actions}>
                          <button
                            type="button"
                            style={{
                              ...styles.editButton,
                              ...(deletingId !== null
                                ? styles.disabledButton
                                : {}),
                            }}
                            disabled={deletingId !== null}
                            onClick={() => handleEdit(product.productId)}
                          >
                            수정
                          </button>

                          <button
                            type="button"
                            style={{
                              ...styles.deleteButton,
                              ...(deletingId !== null
                                ? styles.disabledButton
                                : {}),
                            }}
                            disabled={deletingId !== null}
                            onClick={() => handleDelete(product)}
                          >
                            {isDeleting ? "삭제 중..." : "삭제"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <footer style={styles.footer}>
          <span>SEHO SHOPPING · PRODUCT ADMIN</span>

          <span>
            {filteredProducts.length} / {products.length}개
          </span>
        </footer>
      </section>
    </main>
  );
};

export default StorefrontAdminProductPage;
