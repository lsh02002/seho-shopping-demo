import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import ProductDetailPageSetupButton from "./ProductDetailPageSetupButton";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import MainPageSetupButton from "./MainPageSetupButton";
import StorefrontAdminProductPage from "./StorefrontAdminProductPage";
import StorefrontAdminMembershipPage from "./StorefrontAdminMembershipPage";
import StorefrontAdminOrderPage from "./StorefrontAdminOrderPage";
import StorefrontAdminPaymentPage from "./StorefrontAdminPaymentPage";
import StorefrontAdminReviewPage from "./StorefrontAdminReviewPage";
import StorefrontAdminGlobalTemplatePage from "./StorefrontAdminGlobalTemplatePage";
import MypageSetupButton from "./MypageSetupButton";
import LoginPageSetupButton from "./LoginPageSetupButton";
import { clearAdminTokens } from "../../editor/utils/admin-token";
import SignupPageSetupButton from "./SignupPageSetupButton";
import type { ManagementTab, StorefrontPage } from "../../../types/types";
import {
  getStorefrontPages,
  deleteStorefrontPage,
} from "../../../api/admin-storefrontpage-api";
import CustomPageSetupButton from "./CustomPageSetupButton";
import StorefrontAdminCustomCreatePage from "./StorefrontAdminCustomPage";
import { Trash2 } from "lucide-react";

export default function StorefrontAdminPage({
  componentRegistry,
}: {
  componentRegistry: ComponentRegistry;
}) {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [customPages, setCustomPages] = useState<StorefrontPage[]>([]);

  const managementTab: ManagementTab =
    tabParam === "template-management" ||
    tabParam === "product-management" ||
    tabParam === "order-management" ||
    tabParam === "payment-management" ||
    tabParam === "review-management" ||
    tabParam === "member-management" ||
    tabParam === "custom-page-management"
      ? tabParam
      : "template-management";

  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!parsedStoreId) return;

    const loadCustomPages = async () => {
      try {
        const pages = await getStorefrontPages(parsedStoreId);

        setCustomPages(pages.filter((page) => page.pageType === "CUSTOM"));
      } catch (error) {
        console.error("페이지 목록 조회 실패", error);
      }
    };

    void loadCustomPages();
  }, [parsedStoreId]);

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어입니다.</div>;
  }

  const handleTabChange = (tab: ManagementTab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("tab", tab);
      return next;
    });

    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    if (!window.confirm("관리자 로그아웃 하시겠습니까?")) {
      return;
    }

    clearAdminTokens();
    window.location.replace("/");
  };

  const handleDeleteCustomPage = async (page: StorefrontPage) => {
    if (page.pageType !== "CUSTOM") return;

    if (!window.confirm(`"${page.name}" 페이지를 삭제하시겠습니까?`)) {
      return;
    }

    try {
      await deleteStorefrontPage(parsedStoreId, page.id);

      setCustomPages((prev) => prev.filter((item) => item.id !== page.id));
    } catch (error) {
      console.error("커스텀 페이지 삭제 실패", error);
      alert("페이지 삭제에 실패했습니다.");
    }
  };

  const managementMenus = [
    {
      label: "공통 템플릿 관리",
      tab: "template-management",
    },
    {
      label: "상품 관리",
      tab: "product-management",
    },
    {
      label: "주문 관리",
      tab: "order-management",
    },
    {
      label: "결제 관리",
      tab: "payment-management",
    },
    {
      label: "리뷰 관리",
      tab: "review-management",
    },
    {
      label: "회원 관리",
      tab: "member-management",
    },
  ] as const;

  const renderSidebarContent = () => (
    <div className="d-flex flex-column h-100">
      <div className="mb-4">
        <h5 className="fw-bold mb-1">스토어프론트 관리</h5>
        <span className="text-secondary small">Store #{parsedStoreId}</span>
      </div>

      <button
        className="btn btn-outline-primary w-100 mb-4"
        type="button"
        onClick={() => {
          setMobileMenuOpen(false);
          navigate(`/store/${parsedStoreId}`);
        }}
      >
        ↗ 쇼핑몰 방문하기
      </button>

      {/*이 메시지는 삭제 하셔도 됩니다.*/}
      <div style={{ margin: 12, color: "red", fontSize: 13 }}>
        데모에서는 적용되기 위해 편집하신 다음 꼭 에디터 위의 게시 버튼을
        눌러주세요.
        <br />
        게시버튼을 누르지 않으면 홈페이지에 적용되지 않습니다(공통 헤더와 공통
        푸터, 공통 섹션도).
        <br />
        '데이터를 찾을 수 없습니다.' 나오면 게시 버튼을 눌러주세요.
        <br />
        참고로 사용하신 데이터는 로컬 스토리지에 저장됩니다.
        <br />
        오리지널처럼 사용하시려면 소스 상 이 메시지는 삭제하시면 됩니다.
      </div>

      <div className="mb-4">
        <div>
          <div className="text-secondary small fw-bold px-2 mb-2">
            기본 디자인
          </div>
          <div className="d-grid gap-2">
            <MainPageSetupButton
              storeId={parsedStoreId}
              componentRegistry={componentRegistry}
            />

            <ProductDetailPageSetupButton
              storeId={parsedStoreId}
              componentRegistry={componentRegistry}
            />

            <MypageSetupButton
              storeId={parsedStoreId}
              componentRegistry={componentRegistry}
            />

            <LoginPageSetupButton
              storeId={parsedStoreId}
              componentRegistry={componentRegistry}
            />

            <SignupPageSetupButton
              storeId={parsedStoreId}
              componentRegistry={componentRegistry}
            />
          </div>
        </div>
        <div className="text-secondary small fw-bold px-2 my-2">
          커스텀 디자인
        </div>
        <div className="d-grid gap-2">
          {customPages.length === 0 && (
            <div className="text-muted small px-2">
              커스텀 페이지가 없습니다.
            </div>
          )}
          {customPages.map((page) => (
            <div key={page.id} className="d-flex align-items-center gap-2">
              <div className="flex-grow-1">
                <CustomPageSetupButton
                  storeId={parsedStoreId}
                  name={page.name}
                  slug={page.slug}
                />
              </div>

              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => handleDeleteCustomPage(page)}
              >
                <Trash2 size={16} strokeWidth={1.8} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className={`btn btn-sm ${
              managementTab === "custom-page-management"
                ? "btn-primary"
                : "btn-outline-primary"
            }`}
            onClick={() => handleTabChange("custom-page-management")}
          >
            새 커스텀 페이지 만들기
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="text-secondary small fw-bold mb-2 px-2">
          쇼핑몰 운영
        </div>

        <div className="d-grid gap-2">
          {managementMenus.map((menu) => (
            <button
              key={menu.tab}
              type="button"
              className={`btn text-start ${
                managementTab === menu.tab ? "btn-primary" : "btn-light"
              }`}
              onClick={() => handleTabChange(menu.tab)}
            >
              {menu.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-auto pt-3 border-top">
        <button
          className="btn btn-outline-danger w-100"
          type="button"
          onClick={handleLogout}
        >
          관리자 로그아웃
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-vh-100 bg-body-tertiary">
      {/* 모바일 상단 Navbar */}
      <nav className="navbar navbar-light bg-white border-bottom sticky-top d-lg-none">
        <div className="container-fluid px-3">
          <span className="navbar-brand fw-bold mb-0">
            SEHO <span className="text-primary">ADMIN</span>
          </span>

          <button
            type="button"
            className="navbar-toggler"
            aria-label="관리 메뉴 열기"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-admin-menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <span className="navbar-toggler-icon" />
          </button>
        </div>
      </nav>

      <div className="d-flex">
        {/* PC 사이드바 */}
        <aside
          className="d-none d-lg-block bg-white border-end p-4 flex-shrink-0"
          style={{
            width: 280,
            height: "100vh",
            position: "sticky",
            top: 0,
            overflowY: "auto",
          }}
        >
          {renderSidebarContent()}
        </aside>

        {/* 메인 콘텐츠 */}
        <main
          className="flex-grow-1 min-w-0"
          style={{
            minWidth: 0,
          }}
        >
          {managementTab === "template-management" && (
            <StorefrontAdminGlobalTemplatePage
              key={storeId}
              storeId={Number(storeId)}
              componentRegistry={componentRegistry}
            />
          )}

          {managementTab === "member-management" && (
            <StorefrontAdminMembershipPage />
          )}

          {managementTab === "product-management" && (
            <StorefrontAdminProductPage />
          )}

          {managementTab === "order-management" && <StorefrontAdminOrderPage />}

          {managementTab === "payment-management" && (
            <StorefrontAdminPaymentPage />
          )}

          {managementTab === "review-management" && (
            <StorefrontAdminReviewPage />
          )}

          {managementTab === "custom-page-management" && (
            <StorefrontAdminCustomCreatePage key={parsedStoreId} />
          )}
        </main>
      </div>

      {/* 모바일 메뉴 */}
      {mobileMenuOpen && (
        <>
          {/* 배경 */}
          <div
            className="offcanvas-backdrop fade show d-lg-none"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Offcanvas */}
          <div
            id="mobile-admin-menu"
            className="offcanvas offcanvas-start show d-lg-none"
            style={{
              visibility: "visible",
              width: "min(320px, 85vw)",
            }}
            role="dialog"
            aria-modal="true"
            aria-label="스토어프론트 관리 메뉴"
          >
            <div className="offcanvas-header border-bottom">
              <h5 className="offcanvas-title fw-bold">관리 메뉴</h5>

              <button
                type="button"
                className="btn-close"
                aria-label="닫기"
                onClick={() => setMobileMenuOpen(false)}
              />
            </div>

            <div className="offcanvas-body">{renderSidebarContent()}</div>
          </div>
        </>
      )}
    </div>
  );
}
