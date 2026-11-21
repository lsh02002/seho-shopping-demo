import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import ProductDetailPageSetupButton from "../ProductDetailPageSetupButton";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import MainPageSetupButton from "../MainPageSetupButton";
import StorefrontAdminProductPage from "./StorefrontAdminProductPage";
import StorefrontAdminMembershipPage from "./StorefrontAdminMembershipPage";
import StorefrontAdminOrderPage from "./StorefrontAdminOrderPage";
import StorefrontAdminPaymentPage from "./StorefrontAdminPaymentPage";
import StorefrontAdminReviewPage from "./StorefrontAdminReviewPage";
import StorefrontAdminGlobalTemplateManager from "./StorefrontAdminGlobalTemplateManager";
import MypageSetupButton from "../MypageSetupButton";
import LoginPageSetupButton from "../LoginPageSetupButton";
import { clearAdminTokens } from "../../editor/utils/admin-token";
import SignupPageSetupButton from "../SignupPageSetupButton";
import type { ManagementTab } from "../../../types/types";

export default function StorefrontAdminPage({
  componentRegistry,
}: {
  componentRegistry: ComponentRegistry;
}) {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");

  const managementTab: ManagementTab =
    tabParam === "product-management" ||
    tabParam === "order-management" ||
    tabParam === "payment-management" ||
    tabParam === "review-management" ||
    tabParam === "member-management"
      ? tabParam
      : "product-management";

  const isTemplateTab = tabParam === "template-management";

  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const managementMenus = [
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

      <div className="mb-4">
        <div className="text-secondary small fw-bold mb-2 px-2">
          디자인 관리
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

          <button
            type="button"
            className={`btn text-start ${
              isTemplateTab ? "btn-primary" : "btn-outline-primary"
            }`}
            onClick={() => {
              setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set("tab", "template-management");
                return next;
              });

              setMobileMenuOpen(false);
            }}
          >
            공통 템플릿 관리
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
          {isTemplateTab && (
            <StorefrontAdminGlobalTemplateManager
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
