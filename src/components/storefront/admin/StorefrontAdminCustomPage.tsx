import { useState, type CSSProperties } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  createStorefrontPage,
  createPageVersion,
  getStorefrontPages,
} from "../../../api/admin-storefrontpage-api";

const styles: Record<string, CSSProperties> = {
  page: {
    width: "100%",
    padding: "clamp(16px, 3vw, 28px)",
    boxSizing: "border-box",
    color: "#172033",
  },
  header: {
    marginBottom: 28,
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
  card: {
    padding: 28,
    border: "1px solid #e9edf3",
    borderRadius: 16,
    background: "#fff",
    marginBottom: 20,
  },
  sectionTitle: {
    margin: "0 0 8px",
    fontSize: 18,
    fontWeight: 800,
  },
  sectionDescription: {
    margin: "0 0 24px",
    fontSize: 12,
    color: "#94a3b8",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))",
    gap: 20,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
  },
  label: {
    fontSize: 13,
    fontWeight: 700,
    color: "#334155",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    outlineColor: "#64748b",
    background: "#fff",
    fontSize: 13,
    boxSizing: "border-box",
  },
  help: {
    color: "#94a3b8",
    fontSize: 12,
    overflowWrap: "anywhere",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 24,
  },
  submitButton: {
    padding: "12px 24px",
    border: "none",
    borderRadius: 10,
    background: "#111827",
    color: "#fff",
    fontSize: 13,
    fontWeight: 700,
  },
};

function StorefrontAdminCustomCreatePage() {
  const navigate = useNavigate();
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [creating, setCreating] = useState(false);

  const handleCreate = async () => {
    if (creating) return;

    const pageName = name.trim();
    const pageSlug = slug.trim().toLowerCase();

    if (!pageName || !pageSlug) {
      alert("페이지 이름과 Slug를 입력하세요.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pageSlug)) {
      alert("Slug는 영문 소문자, 숫자, 하이픈만 사용할 수 있습니다.");
      return;
    }

    const reservedSlugs = [
      "home",
      "login",
      "signup",
      "mypage",
      "products",
      "cart",
      "checkout",
      "orders",
      "reviews",
    ];

    if (reservedSlugs.includes(pageSlug)) {
      alert("기본 페이지에서 사용하는 주소입니다.");
      return;
    }

    setCreating(true);

    try {
      const pages = await getStorefrontPages(parsedStoreId);

      if (pages.some((page) => page.slug.toLowerCase() === pageSlug)) {
        alert("이미 존재하는 페이지 주소입니다.");
        return;
      }

      const page = await createStorefrontPage(parsedStoreId, {
        name: pageName,
        slug: pageSlug,
        pageType: "CUSTOM",
      });

      const version = await createPageVersion(parsedStoreId, page.id, []);

      navigate(
        `/builder/store/${parsedStoreId}/${page.id}/${version.id}/pageType/CUSTOM`,
      );
    } catch (error) {
      console.error("페이지 생성 실패", error);
      alert("페이지 생성에 실패했습니다.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>커스텀 페이지 만들기</h1>

        <p style={styles.subtitle}>
          스토어에서 사용할 사용자 정의 페이지를 생성합니다.
        </p>
      </header>

      <form
        style={styles.card}
        onSubmit={(event) => {
          event.preventDefault();
          void handleCreate();
        }}
      >
        <h2 style={styles.sectionTitle}>기본 정보</h2>

        <p style={styles.sectionDescription}>
          페이지 이름과 접속 주소를 입력하세요.
        </p>

        <div style={styles.grid}>
          {/* 페이지 이름 */}
          <div style={styles.field}>
            <label htmlFor="custom-page-name" style={styles.label}>
              페이지 이름
            </label>

            <input
              id="custom-page-name"
              type="text"
              style={styles.input}
              placeholder="회사소개"
              value={name}
              disabled={creating}
              onChange={(event) => setName(event.target.value)}
            />

            <span style={styles.help}>
              관리자에서 페이지를 구분할 이름입니다.
            </span>
          </div>

          {/* Slug */}
          <div style={styles.field}>
            <label htmlFor="custom-page-slug" style={styles.label}>
              Slug
            </label>

            <input
              id="custom-page-slug"
              type="text"
              style={styles.input}
              placeholder="about"
              value={slug}
              disabled={creating}
              onChange={(event) => setSlug(event.target.value.toLowerCase())}
            />

            <span style={styles.help}>
              /store/{parsedStoreId}/{slug || "about"}
            </span>
          </div>
        </div>

        <div style={styles.actions}>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={creating}
            onClick={() => {
              setName("");
              setSlug("");
            }}
          >
            초기화
          </button>

          <button
            type="submit"
            style={{
              ...styles.submitButton,
              opacity: creating || !name.trim() || !slug.trim() ? 0.5 : 1,
            }}
            disabled={creating || !name.trim() || !slug.trim()}
          >
            {creating ? "생성 중..." : "생성 및 디자인 편집"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default StorefrontAdminCustomCreatePage;
