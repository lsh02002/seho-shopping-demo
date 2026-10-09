import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { useParams } from "react-router-dom";
import {
  getCustomersByStore,
  getTenantsByStore,
} from "../../../api/admin-membership-api";
import type {
  AdminCustomerResponse,
  AdminTenantResponse,
} from "../../../types/types";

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
    fontSize: 11,
    fontWeight: 800,
    letterSpacing: 1.5,
    color: "#64748b",
  },
  title: {
    margin: 0,
    fontSize: 28,
    fontWeight: 800,
  },
  subtitle: {
    margin: "9px 0 0",
    fontSize: 13,
    color: "#64748b",
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  summaryCard: {
    padding: 22,
    border: "1px solid #e9edf3",
    borderRadius: 14,
    background: "#fff",
  },
  summaryLabel: {
    display: "block",
    marginBottom: 12,
    color: "#64748b",
    fontSize: 12,
    fontWeight: 600,
  },
  summaryValue: {
    fontSize: 26,
    fontWeight: 800,
    color: "#0f172a",
  },
  summaryDescription: {
    display: "block",
    marginTop: 8,
    color: "#94a3b8",
    fontSize: 11,
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: 16,
    marginBottom: 24,
  },
  card: {
    padding: 24,
    border: "1px solid #e9edf3",
    borderRadius: 16,
    background: "#fff",
    minWidth: 0,
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 24,
  },
  cardTitle: {
    margin: 0,
    fontSize: 17,
    fontWeight: 800,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: 999,
    background: "#f1f5f9",
    color: "#475569",
    fontSize: 11,
    fontWeight: 700,
  },
  infoRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 14,
    padding: "12px 0",
    borderBottom: "1px solid #f1f5f9",
  },
  infoLabel: {
    flexShrink: 0,
    color: "#64748b",
    fontSize: 12,
  },
  infoValue: {
    color: "#0f172a",
    fontSize: 13,
    fontWeight: 700,
    textAlign: "right",
    overflowWrap: "anywhere",
  },
  emptyInfo: {
    padding: "24px 0",
    color: "#94a3b8",
    fontSize: 13,
    textAlign: "center",
  },
  customerPanel: {
    overflow: "hidden",
    border: "1px solid #e9edf3",
    borderRadius: 16,
    background: "#fff",
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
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
  search: {
    width: 320,
    maxWidth: "100%",
    padding: "11px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outlineColor: "#64748b",
    fontSize: 13,
    boxSizing: "border-box",
  },
  tableScroll: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    minWidth: 760,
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
    padding: "16px 20px",
    borderBottom: "1px solid #f1f5f9",
    color: "#475569",
    fontSize: 13,
  },
  customerName: {
    color: "#0f172a",
    fontWeight: 700,
  },
  customerId: {
    color: "#94a3b8",
    fontSize: 12,
  },
  message: {
    padding: "60px 20px",
    color: "#94a3b8",
    fontSize: 13,
    textAlign: "center",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    padding: "16px 22px",
    borderTop: "1px solid #f1f5f9",
    color: "#94a3b8",
    fontSize: 11,
  },
};

const StorefrontAdminMembershipPage = () => {
  const { storeId } = useParams();
  const [tenantMembership, setTenantMembership] = useState<
    AdminTenantResponse[]
  >([]);
  const [customerMembership, setCustomerMembership] = useState<
    AdminCustomerResponse[]
  >([]);
  const parsedStoreId = Number(storeId);

  const validStoreId = Number.isInteger(parsedStoreId) && parsedStoreId > 0;

  useEffect(() => {
    if (!validStoreId) return;

    getTenantsByStore(parsedStoreId)
      .then((data) => {
        setTenantMembership(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, [parsedStoreId, validStoreId]);

  useEffect(() => {
    if (!validStoreId) return;

    getCustomersByStore(parsedStoreId)
      .then((data) => {
        setCustomerMembership(data);
      })
      .catch((error) => {
        console.error(error);
      });
  }, [parsedStoreId, validStoreId]);

  const [search, setSearch] = useState("");

  const filteredCustomers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return customerMembership;

    return customerMembership.filter((customer) =>
      [customer.name, customer.email, String(customer.customerId)].some(
        (value) => value.toLowerCase().includes(keyword),
      ),
    );
  }, [customerMembership, search]);

  if (!validStoreId) {
    return <div style={styles.message}>잘못된 스토어 주소입니다.</div>;
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.eyebrow}>MEMBERSHIP MANAGEMENT</div>

        <h1 style={styles.title}>회원 관리</h1>

        <p style={styles.subtitle}>
          스토어 #{parsedStoreId}의 고객 정보를 확인할 수 있습니다.
        </p>
      </header>

      <section style={styles.tenantPanel}>
        <div style={styles.toolbar}>
          <div>
            <h2 style={styles.toolbarTitle}>Tenant 목록</h2>

            <p style={styles.toolbarDescription}>
              전체 {tenantMembership.length}명
            </p>
          </div>
        </div>

        {tenantMembership.length === 0 ? (
          <div style={styles.message}>Tenant 데이터가 연결되지 않았습니다.</div>
        ) : (
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Tenant ID</th>
                  <th style={styles.th}>이름</th>
                  <th style={styles.th}>이메일</th>
                  <th style={styles.th}>전화번호</th>
                  <th style={styles.th}>가입일</th>
                  <th style={styles.th}>역할</th>
                </tr>
              </thead>

              <tbody>
                {tenantMembership.map((tenant) => (
                  <tr key={tenant.tenantId}>
                    <td style={styles.td}>
                      <span style={styles.customerId}>#{tenant.tenantId}</span>
                    </td>

                    <td style={styles.td}>
                      <strong style={styles.customerName}>{tenant.name}</strong>
                    </td>

                    <td style={styles.td}>{tenant.email}</td>

                    <td style={styles.td}>-</td>

                    <td style={styles.td}>
                      {tenant.createdAt?.toLocaleLowerCase() ?? "-"}
                    </td>
                    <td style={styles.td}>{tenant.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section style={styles.customerPanel}>
        <div style={styles.toolbar}>
          <div>
            <h2 style={styles.toolbarTitle}>Customer 목록</h2>

            <p style={styles.toolbarDescription}>
              전체 {customerMembership.length}명 · 검색 결과{" "}
              {filteredCustomers.length}명
            </p>
          </div>

          <input
            type="search"
            style={styles.search}
            placeholder="고객명, 이메일, 전화번호, ID 검색"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {filteredCustomers.length === 0 ? (
          <div style={styles.message}>
            {search
              ? "검색 조건에 맞는 고객이 없습니다."
              : "고객 데이터가 연결되지 않았습니다."}
          </div>
        ) : (
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>고객 ID</th>
                  <th style={styles.th}>이름</th>
                  <th style={styles.th}>이메일</th>
                  <th style={styles.th}>전화번호</th>
                  <th style={styles.th}>가입일</th>
                  <th style={styles.th}>상태</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.customerId}>
                    <td style={styles.td}>
                      <span style={styles.customerId}>
                        #{customer.customerId}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <strong style={styles.customerName}>
                        {customer.name}
                      </strong>
                    </td>

                    <td style={styles.td}>{customer.email}</td>

                    <td style={styles.td}>{customer.phone ?? "-"}</td>

                    <td style={styles.td}>
                      {customer.createdAt?.toLocaleLowerCase() ?? "-"}
                    </td>
                    <td style={styles.td}>{customer.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer style={styles.footer}>
          <span>SEHO SHOPPING · MEMBERSHIP ADMIN</span>
          <span>
            {filteredCustomers.length} / {customerMembership.length}명
          </span>
        </footer>
      </section>
    </main>
  );
};

export default StorefrontAdminMembershipPage;
