import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import type { StoreResponse } from "../../types/types";
import { getAdminStores } from "../../api/admin-store-api";
import { useLogin } from "../../context/usehooks";
import { clearAdminTokens } from "../editor/utils/admin-token";

type StatusFilter = "ALL" | "ACTIVE";

const STATUS_LABEL: Record<StoreResponse["status"], string> = {
  ACTIVE: "운영 중",
  INACTIVE: "운영 중지",
  CLOSED: "폐쇄",
};

const STATUS_BADGE: Record<StoreResponse["status"], string> = {
  ACTIVE: "bg-success-subtle text-success-emphasis",
  INACTIVE: "bg-warning-subtle text-warning-emphasis",
  CLOSED: "bg-secondary-subtle text-secondary-emphasis",
};

export default function ShoppingmallHomePage() {
  const { isAdminLogin } = useLogin();
  const [stores, setStores] = useState<StoreResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!isAdminLogin) return;

    let cancelled = false;

    getAdminStores()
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
  }, [refreshKey, isAdminLogin]);

  const filteredStores = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return stores
      .filter((store) =>
        statusFilter === "ACTIVE" ? store.status === "ACTIVE" : true,
      )
      .filter(
        (store) =>
          !keyword ||
          store.name.toLowerCase().includes(keyword) ||
          store.slug.toLowerCase().includes(keyword),
      )
      .sort((a, b) => {
        if (a.status === "ACTIVE" && b.status !== "ACTIVE") {
          return -1;
        }

        if (a.status !== "ACTIVE" && b.status === "ACTIVE") {
          return 1;
        }

        return a.name.localeCompare(b.name, "ko");
      });
  }, [stores, search, statusFilter]);

  const activeCount = stores.filter(
    (store) => store.status === "ACTIVE",
  ).length;

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((prev) => prev + 1);
  };

  if (!isAdminLogin) {
    return (
      <div className="min-vh-100 bg-body-tertiary d-flex flex-column">
        {/* 상단 로고 */}
        <header className="bg-white border-bottom">
          <div className="container py-3">
            <Link
              to="/"
              className="text-decoration-none fw-bold fs-4 text-dark"
            >
              SEHO<span className="text-primary">SHOPPING</span>
            </Link>
          </div>
          <div className="container text-left text-danger">
            DEMO용
            <span style={{ fontSize: 13 }}>(데모용이고 웹 쇼핑몰 체험용)</span>
          </div>
        </header>

        {/* 로그인 안내 */}
        <main className="container flex-grow-1 d-flex align-items-center justify-content-center py-5">
          <div
            className="card border-0 shadow-sm rounded-4 w-100 overflow-hidden"
            style={{ maxWidth: 480 }}
          >
            <div className="card-body text-center p-4 p-md-5">
              {/* 잠금 아이콘 */}
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary-subtle text-primary mb-4"
                style={{
                  width: 80,
                  height: 80,
                  fontSize: 36,
                }}
                aria-hidden="true"
              >
                🔒
              </div>

              <span
                className="badge bg-primary-subtle text-primary-emphasis rounded-pill px-3 py-2 mb-3 d-block mx-auto"
                style={{ width: "fit-content" }}
              >
                ADMIN ACCESS
              </span>

              <h1 className="h3 fw-bold mb-3">로그인이 필요한 서비스입니다</h1>

              <p className="text-secondary lh-lg mb-4">
                이 페이지는 쇼핑몰 관리자 전용 공간입니다.
                <br />
                쇼핑몰 관리 기능을 이용하려면
                <br />
                관리자 계정으로 로그인해 주세요.
              </p>

              <div className="alert alert-light border text-start small mb-4">
                <strong className="d-block mb-2">
                  로그인 후 이용 가능한 기능
                </strong>
                <div className="text-secondary">
                  쇼핑몰 관리 · 상품 관리 · 주문 관리
                  <br />
                  스토어 디자인 편집 · 운영 설정
                </div>
              </div>
              <div className="alert alert-light border text-start text-danger small mb-4">
                예시 계정: test1@test.com
                <br />
                예시 비밀번호: 11111111
                <br />
                아이디 비밀번호 아무거나 입력하셔도 그냥 됩니다.
                <br />
                이메일은 형식만 맞쳐주세요!
                <br />
                참고: 기능은 전부 제한이 없습니다. DB에 저장만 안됩니다.
              </div>

              <div className="d-grid gap-2">
                <Link
                  to="/admin/login"
                  className="mb-3 btn btn-primary btn-lg rounded-3 fw-semibold"
                >
                  관리자 로그인 →
                </Link>
                <Link
                  to={`/stores`}
                  className="btn btn-primary btn-lg rounded-3 fw-semibold"
                >
                  고객 쇼핑몰 메인으로 가기 →
                </Link>
              </div>

              <p className="text-secondary small mt-4 mb-0">
                관리자 계정이 없다면 서비스 운영자에게 문의해 주세요.
              </p>
              <p className="text-danger small mt-4 mb-0">
                * '데이터를 찾을 수 없습니다.' 라는 메시지가 나오면 운영페이지
                디자인 항목 들어가셔서 편집 하신후 꼭 게시를 눌러주셔야 쇼핑몰에
                적용됩니다. 초기에는 아무것도 저장되어 있지 않습니다. 사용하신
                데이터 저장은 웹브라우저 로컬스토리지에 저장됩니다. 물론 기본
                템플릿은 제공됩니다.
              </p>
            </div>
          </div>
        </main>

        {/* 푸터 */}
        <footer className="text-center py-4 small text-secondary">
          © {new Date().getFullYear()} SEHO SHOPPING.
        </footer>
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-center align-items-center">
      <div
        className="w-100 min-vh-100 bg-body-tertiary"
        style={{ maxWidth: "1200px" }}
      >
        {/* 상단 네비게이션 */}
        <header className="bg-white border-bottom sticky-top">
          <div className="py-3 d-flex align-items-center justify-content-between">
            <Link
              to="/"
              className="text-decoration-none fw-bold fs-4 text-dark"
            >
              SEHO<span className="text-primary">SHOPPING 관리자</span>
            </Link>

            <div
              className="d-flex justify-content-end align-items-center flex-wrap gap-2"
              style={{ width: "350px" }}
            >
              <span className="small text-secondary">
                쇼핑몰을 잘 운영해보세요.
              </span>
              {isAdminLogin && (
                <button
                  className={`btn btn-out-secondary btn-sm my-1`}
                  type="button"
                  onClick={() => {
                    if (window.confirm("관리자 로그아웃 하시겠습니까?")) {
                      clearAdminTokens();
                      window.location.replace("/");
                      return;
                    }
                  }}
                >
                  관리자 로그아웃
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="container pb-5">
          {/* 통계 카드 */}
          <section className="row g-3 mt-2">
            <div className="col-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <p className="text-secondary small mb-2">전체 쇼핑몰</p>
                  <div className="d-flex align-items-baseline gap-1">
                    <strong className="fs-2">
                      {loading ? "-" : stores.length}
                    </strong>
                    <span className="text-secondary small">개</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4">
                  <p className="text-secondary small mb-2">운영 중인 쇼핑몰</p>
                  <div className="d-flex align-items-baseline gap-1">
                    <strong className="fs-2 text-primary">
                      {loading ? "-" : activeCount}
                    </strong>
                    <span className="text-secondary small">개</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 쇼핑몰 목록 */}
          <section id="store-list" className="mt-5">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
              <div>
                <span className="text-primary small fw-bold">
                  MANAGE STORES
                </span>
                <h2 className="fw-bold mt-2 mb-2">쇼핑몰 운영하기</h2>
                <p className="text-secondary mb-0">
                  다양한 쇼핑몰을 운영해봐요.
                </p>
              </div>

              <button
                type="button"
                className="btn btn-outline-secondary rounded-3"
                onClick={handleRefresh}
                disabled={loading}
              >
                ↻ 새로고침
              </button>
            </div>

            {/* 검색 및 필터 */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md">
                <input
                  type="search"
                  className="form-control form-control-lg rounded-3"
                  placeholder="쇼핑몰 이름 또는 주소 검색"
                  aria-label="쇼핑몰 검색"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="col-12 col-md-auto">
                <div
                  className="btn-group w-100"
                  role="group"
                  aria-label="쇼핑몰 상태 필터"
                >
                  <button
                    type="button"
                    className={`btn ${
                      statusFilter === "ALL"
                        ? "btn-dark"
                        : "btn-outline-secondary"
                    }`}
                    aria-pressed={statusFilter === "ALL"}
                    onClick={() => setStatusFilter("ALL")}
                  >
                    전체
                  </button>

                  <button
                    type="button"
                    className={`btn ${
                      statusFilter === "ACTIVE"
                        ? "btn-dark"
                        : "btn-outline-secondary"
                    }`}
                    aria-pressed={statusFilter === "ACTIVE"}
                    onClick={() => setStatusFilter("ACTIVE")}
                  >
                    운영 중
                  </button>
                </div>
              </div>
            </div>

            {/* 로딩 */}
            {loading ? (
              <div className="row g-4">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div className="col-12 col-md-6 col-lg-4" key={index}>
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                      <div
                        className="placeholder-glow bg-body-secondary"
                        style={{ height: 160 }}
                      >
                        <span className="placeholder col-12 h-100" />
                      </div>

                      <div className="card-body p-4 placeholder-glow">
                        <span className="placeholder col-8 mb-3" />
                        <span className="placeholder col-5" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div
                className="alert alert-danger text-center py-5 rounded-4"
                role="alert"
              >
                <p className="fw-semibold mb-3">{error}</p>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleRefresh}
                >
                  다시 시도
                </button>
              </div>
            ) : filteredStores.length === 0 ? (
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body text-center py-5">
                  <div className="display-5 mb-3">🏬</div>
                  <h5 className="fw-bold">
                    {stores.length === 0
                      ? "등록된 쇼핑몰이 없습니다."
                      : "검색 결과가 없습니다."}
                  </h5>
                  <p className="text-secondary mb-0">
                    {stores.length === 0
                      ? "새로운 쇼핑몰이 등록되면 이곳에서 만나볼 수 있습니다."
                      : "다른 검색어나 필터를 사용해 보세요."}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <p className="small text-secondary mb-3">
                  총{" "}
                  <strong className="text-dark">{filteredStores.length}</strong>
                  개의 쇼핑몰
                </p>

                <div className="row g-4">
                  {filteredStores.map((store) => {
                    const isActive = store.status === "ACTIVE";

                    return (
                      <div className="col-12 col-md-6 col-lg-4" key={store.id}>
                        <article className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden">
                          {/* 쇼핑몰 이미지 영역 */}
                          <div
                            className="position-relative d-flex align-items-center justify-content-center"
                            style={{
                              height: 170,
                              background:
                                "linear-gradient(135deg, #eef2ff, #e0e7ff)",
                            }}
                          >
                            <div
                              className="d-flex align-items-center justify-content-center bg-white rounded-4 shadow-sm text-primary fw-bold"
                              style={{
                                width: 80,
                                height: 80,
                                fontSize: 32,
                              }}
                            >
                              {store.name.charAt(0).toUpperCase()}
                            </div>

                            <span
                              className={`badge position-absolute top-0 end-0 m-3 rounded-pill px-3 py-2 ${
                                STATUS_BADGE[store.status]
                              }`}
                            >
                              {STATUS_LABEL[store.status]}
                            </span>
                          </div>

                          {/* 카드 내용 */}
                          <div className="card-body p-4 d-flex flex-column">
                            <h5
                              className="card-title fw-bold text-truncate mb-1"
                              title={store.name}
                            >
                              {store.name}
                            </h5>

                            <p className="text-secondary small text-truncate mb-4">
                              /{store.slug}
                            </p>

                            <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between gap-2">
                              <span className="small text-secondary">
                                {store.currency}
                              </span>

                              {isActive ? (
                                <Link
                                  to={`/admin/store/${store.id}/storefront`}
                                  className="btn btn-primary rounded-3 fw-semibold"
                                >
                                  운영페이지로 가기 →
                                </Link>
                              ) : (
                                <span className="btn btn-light disabled rounded-3">
                                  이용 불가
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

        {/* 푸터 */}
        <footer className="bg-white border-top mt-5">
          <div className="container py-4 d-flex flex-column flex-sm-row justify-content-between gap-2">
            <span className="fw-bold">SEHO SHOPPING</span>
            <span className="small text-secondary">
              © {new Date().getFullYear()} SEHO SHOPPING.
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
