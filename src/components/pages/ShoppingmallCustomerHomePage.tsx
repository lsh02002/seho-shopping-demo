import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import type { StoreResponse } from "../../types/types";
import { getPublicStores } from "../../api/store-api";

const palettes = [
  { bg: "#f9dcd2", accent: "#b75242", soft: "#fff0e8" },
  { bg: "#e1e9d8", accent: "#526e49", soft: "#f3f7e9" },
  { bg: "#e5e0f3", accent: "#67518d", soft: "#f5f0ff" },
  { bg: "#f7e6bc", accent: "#956923", soft: "#fff7df" },
  { bg: "#d9e8ef", accent: "#436d80", soft: "#edf8fb" },
  { bg: "#f0dce5", accent: "#9c5577", soft: "#fff0f5" },
];

export default function ShoppingmallCustomerHomePage() {
  const [stores, setStores] = useState<StoreResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [onlyActive, setOnlyActive] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getPublicStores()
      .then((data) => {
        if (cancelled) return;
        setStores(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        console.error("쇼핑몰 목록 조회 실패:", err);
        setError("쇼핑몰 목록을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const activeCount = stores.filter(
    (store) => store.status === "ACTIVE",
  ).length;
  const filteredStores = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return stores
      .filter((store) => !onlyActive || store.status === "ACTIVE")
      .filter(
        (store) =>
          !keyword ||
          store.name.toLowerCase().includes(keyword) ||
          store.slug.toLowerCase().includes(keyword),
      )
      .sort((a, b) => {
        if (a.status === "ACTIVE" && b.status !== "ACTIVE") return -1;
        if (a.status !== "ACTIVE" && b.status === "ACTIVE") return 1;
        return a.name.localeCompare(b.name, "ko");
      });
  }, [stores, search, onlyActive]);

  return (
    <div
      className="min-vh-100"
      style={{ background: "#fffaf5", color: "#302c29" }}
    >
      <style>{`
        .seho-customer-card { transition: transform .2s ease, box-shadow .2s ease; }
        .seho-customer-card:hover { transform: translateY(-5px); box-shadow: 0 18px 38px rgba(83,56,38,.12) !important; }
        .seho-customer-link { color: #a94f3e; text-decoration: none; font-weight: 700; }
        .seho-customer-link:hover { color: #80382b; }
        .seho-search:focus { border-color: #db917f; box-shadow: 0 0 0 .2rem rgba(219,145,127,.15); }
        .seho-filter { border: 1px solid #e9dcd2; background: #fff; color: #75665e; }
        .seho-filter.active { background: #342c28; border-color: #342c28; color: #fff; }
        .seho-hero { background: linear-gradient(115deg,#f8e6d8 0%,#f7d8c8 55%,#efc2ad 100%); }
        @media (max-width: 767px) { .seho-hero-title { font-size: 2.5rem !important; } }
      `}</style>

      <header
        className="bg-white border-bottom"
        style={{ borderColor: "#f1e7df" }}
      >
        <div className="container py-3 d-flex align-items-center justify-content-between gap-3">
          <Link
            to="/stores"
            className="text-decoration-none fw-black text-dark"
            style={{ fontSize: 22, fontWeight: 900, letterSpacing: "-.06em" }}
          >
            SEHO<span style={{ color: "#c76c52" }}>SHOPPING</span>
            <span
              className="ms-2 small fw-normal"
              style={{ fontSize: 11, letterSpacing: ".12em", color: "#9b8475" }}
            >
              DISCOVER
            </span>
          </Link>
          <Link
            to="/"
            className="small text-decoration-none fw-semibold"
            style={{ color: "#76685f" }}
          >
            SEHO 홈 ↗
          </Link>
        </div>
      </header>

      <main>
        <section className="seho-hero overflow-hidden">
          <div
            className="container py-5 position-relative"
            style={{ minHeight: 370 }}
          >
            <div className="row align-items-center g-4 py-3">
              <div className="col-lg-8 position-relative" style={{ zIndex: 1 }}>
                <span
                  className="d-inline-block rounded-pill bg-white px-3 py-2 mb-3 fw-bold"
                  style={{
                    fontSize: 12,
                    color: "#ad634f",
                    letterSpacing: ".08em",
                  }}
                >
                  A LITTLE DISCOVERY, EVERY DAY
                </span>
                <h1
                  className="seho-hero-title fw-bold mb-3"
                  style={{
                    fontSize: "clamp(2.6rem,5vw,4.2rem)",
                    letterSpacing: "-.065em",
                    lineHeight: 1.16,
                  }}
                >
                  오늘은 어떤 <span style={{ color: "#ad5c48" }}>취향</span>을
                  <br />
                  발견할까요?
                </h1>
                <p className="mb-4" style={{ color: "#735d52", fontSize: 17 }}>
                  다양한 브랜드와 쇼핑몰을 한곳에서 만나보세요.
                  <br className="d-none d-sm-block" /> 마음에 드는 공간을 찾아
                  구경하는 즐거움.
                </p>
                <a
                  href="#discover-stores"
                  className="btn btn-dark rounded-pill px-4 py-3 fw-semibold"
                >
                  쇼핑몰 둘러보기 <span className="ms-2">↗</span>
                </a>
              </div>
              <div
                className="col-lg-4 d-none d-lg-flex justify-content-center align-items-center"
                aria-hidden="true"
              >
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{
                    width: 255,
                    height: 255,
                    background: "rgba(255,255,255,.32)",
                    fontSize: 120,
                    transform: "rotate(-12deg)",
                  }}
                >
                  ✿
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="discover-stores" className="container py-5">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <span
                className="small fw-bold"
                style={{ color: "#b46b54", letterSpacing: ".14em" }}
              >
                CURATED STORES
              </span>
              <h2
                className="fw-bold mt-2 mb-2"
                style={{
                  fontSize: "clamp(1.7rem,3vw,2.3rem)",
                  letterSpacing: "-.05em",
                }}
              >
                취향을 만나는 공간
              </h2>
              <p className="mb-0" style={{ color: "#867970" }}>
                지금 방문할 수 있는 {loading ? "다양한" : activeCount + "개의"}{" "}
                쇼핑몰을 살펴보세요.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm rounded-pill px-3 py-2"
              style={{ border: "1px solid #e4d8cf", background: "#fff" }}
              onClick={() => {
                setLoading(true);
                setError(null);
                setRefreshKey((prev) => prev + 1);
              }}
              disabled={loading}
            >
              ↻ 새로고침
            </button>
          </div>

          <div className="row g-3 align-items-center mb-4">
            <div className="col-12 col-md-8">
              <div className="position-relative">
                <span
                  className="position-absolute top-50 translate-middle-y"
                  style={{ left: 19, color: "#b9a69b", fontSize: 20 }}
                  aria-hidden="true"
                >
                  ⌕
                </span>
                <input
                  type="search"
                  className="form-control form-control-lg rounded-pill seho-search bg-white"
                  style={{
                    paddingLeft: 49,
                    borderColor: "#e9dcd2",
                    fontSize: 15,
                    minHeight: 54,
                  }}
                  placeholder="브랜드 이름이나 쇼핑몰 주소를 검색해 보세요"
                  aria-label="쇼핑몰 검색"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-12 col-md-4 d-flex justify-content-md-end gap-2">
              <button
                type="button"
                className={`seho-filter rounded-pill px-4 py-2 fw-semibold ${onlyActive ? "active" : ""}`}
                onClick={() => setOnlyActive(true)}
                aria-pressed={onlyActive}
              >
                운영 중
              </button>
              <button
                type="button"
                className={`seho-filter rounded-pill px-4 py-2 fw-semibold ${!onlyActive ? "active" : ""}`}
                onClick={() => setOnlyActive(false)}
                aria-pressed={!onlyActive}
              >
                전체 보기
              </button>
            </div>
          </div>

          {loading ? (
            <div className="row g-4" aria-label="쇼핑몰 목록 로딩 중">
              {Array.from({ length: 6 }).map((_, index) => (
                <div className="col-12 col-sm-6 col-lg-4" key={index}>
                  <div
                    className="card border-0 rounded-4 overflow-hidden placeholder-glow"
                    style={{ background: "white" }}
                  >
                    <div
                      className="placeholder w-100"
                      style={{ height: 220 }}
                    />
                    <div className="p-4">
                      <span className="placeholder col-8 mb-3" />
                      <span className="placeholder col-5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center bg-white rounded-4 p-5" role="alert">
              <div className="fs-1 mb-3">☁️</div>
              <h3 className="h5 fw-bold">잠시 연결이 원활하지 않아요</h3>
              <p className="text-secondary">{error}</p>
              <button
                className="btn btn-dark rounded-pill px-4"
                onClick={() => setRefreshKey((prev) => prev + 1)}
              >
                다시 불러오기
              </button>
            </div>
          ) : filteredStores.length === 0 ? (
            <div className="text-center bg-white rounded-4 p-5">
              <div className="fs-1 mb-3">🛍️</div>
              <h3 className="h5 fw-bold">
                {stores.length === 0
                  ? "아직 등록된 쇼핑몰이 없어요"
                  : "검색 결과가 없어요"}
              </h3>
              <p className="text-secondary mb-0">
                {stores.length === 0
                  ? "새로운 쇼핑몰이 등록되면 이곳에서 만날 수 있어요."
                  : "다른 검색어나 필터를 선택해 보세요."}
              </p>
            </div>
          ) : (
            <>
              <p className="small mb-3" style={{ color: "#8d7d73" }}>
                총{" "}
                <strong style={{ color: "#302c29" }}>
                  {filteredStores.length}
                </strong>
                개의 쇼핑몰
              </p>
              <div className="row g-4">
                {filteredStores.map((store, index) => {
                  const palette = palettes[index % palettes.length];
                  const isActive = store.status === "ACTIVE";
                  return (
                    <div className="col-12 col-sm-6 col-lg-4" key={store.id}>
                      <article
                        className="seho-customer-card card border-0 rounded-4 overflow-hidden h-100"
                        style={{ boxShadow: "0 7px 24px rgba(83,56,38,.055)" }}
                      >
                        <div
                          className="position-relative d-flex flex-column justify-content-center align-items-center overflow-hidden"
                          style={{ height: 220, background: palette.bg }}
                        >
                          <div
                            className="position-absolute rounded-circle"
                            style={{
                              width: 220,
                              height: 220,
                              background: "rgba(255,255,255,.23)",
                              right: -70,
                              top: -90,
                            }}
                          />
                          <div
                            className="position-absolute rounded-circle"
                            style={{
                              width: 150,
                              height: 150,
                              background: "rgba(255,255,255,.17)",
                              left: -50,
                              bottom: -85,
                            }}
                          />
                          <div
                            className="rounded-4 d-flex justify-content-center align-items-center fw-bold position-relative"
                            style={{
                              width: 104,
                              height: 104,
                              background: palette.soft,
                              color: palette.accent,
                              fontSize: 45,
                              boxShadow: "0 12px 30px rgba(0,0,0,.06)",
                            }}
                          >
                            {store.name.charAt(0).toUpperCase()}
                          </div>
                          <span
                            className="position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2 fw-semibold"
                            style={{
                              background: "rgba(255,255,255,.85)",
                              color: isActive ? "#426d51" : "#80746e",
                              fontSize: 12,
                            }}
                          >
                            {isActive
                              ? "● 운영 중"
                              : store.status === "INACTIVE"
                                ? "운영 중지"
                                : "폐쇄"}
                          </span>
                        </div>
                        <div className="card-body p-4 d-flex flex-column">
                          <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <h3
                              className="h5 fw-bold text-truncate mb-0"
                              title={store.name}
                            >
                              {store.name}
                            </h3>
                            <span
                              className="small flex-shrink-0"
                              style={{ color: "#aa9589" }}
                            >
                              {store.currency}
                            </span>
                          </div>
                          <p
                            className="small mb-4 text-truncate"
                            style={{ color: "#9a8a80" }}
                          >
                            /{store.slug}
                          </p>
                          <div
                            className="mt-auto pt-3 border-top"
                            style={{ borderColor: "#f3ebe5" }}
                          >
                            {isActive ? (
                              <Link
                                to={`/store/${store.id}`}
                                className="seho-customer-link d-flex justify-content-between align-items-center"
                              >
                                쇼핑몰 구경하기{" "}
                                <span aria-hidden="true">↗</span>
                              </Link>
                            ) : (
                              <span
                                className="small"
                                style={{ color: "#a59a92" }}
                              >
                                현재 방문할 수 없는 쇼핑몰이에요
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>

      <footer
        className="mt-5 py-4"
        style={{ background: "#342c28", color: "#e7d8ce" }}
      >
        <div className="container d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <span className="fw-bold text-white">
            SEHO SHOPPING{" "}
            <span className="fw-normal small" style={{ color: "#c7b2a6" }}>
              · DISCOVER
            </span>
          </span>
          <span className="small">
            © {new Date().getFullYear()} SEHO SHOPPING. Find your favorite.
          </span>
        </div>
      </footer>
    </div>
  );
}
