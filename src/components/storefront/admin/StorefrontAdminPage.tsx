import { useParams, useNavigate } from "react-router-dom";
import ProductDetailPageSetupButton from "../ProductDetailPageSetupButton";
import type { ComponentRegistry } from "../../editor/registry/componentRegistry";
import MainPageSetupButton from "../MainPageSetupButton";
import StorefrontAdminProductPage from "./StorefrontAdminProductPage";
import StorefrontAdminMembershipPage from "./StorefrontAdminMembershipPage";
import StorefrontAdminOrderPage from "./StorefrontAdminOrderPage";
import { useLogin } from "../../../context/usehooks";
import StorefrontAdminPaymentPage from "./StorefrontAdminPaymentPage";
import StorefrontAdminReviewPage from "./StorefrontAdminReviewPage";
import MypageSetupButton from "../MypageSetupButton";
import LoginPageSetupButton from "../LoginPageSetupButton";
import { clearAdminTokens } from "../../editor/utils/admin-token";
import SignupPageSetupButton from "../SignupPageSetupButton";

export default function StorefrontAdminPage({
  componentRegistry,
}: {
  componentRegistry: ComponentRegistry;
}) {
  const { storeId } = useParams();
  const parsedStoreId = Number(storeId);

  const { managementTab, setManagementTab } = useLogin();
  const navigate = useNavigate();

  if (!Number.isInteger(parsedStoreId) || parsedStoreId <= 0) {
    return <div>잘못된 스토어입니다.</div>;
  }

  return (
    <div className="w-100 d-flex justify-content-between flex-wrap">
      <aside
        style={{
          width: "280px",
          height: "100vh",
          padding: "1rem",
          border: "1px solid #ccc",
        }}
      >
        <h4 className="mb-3">스토어프론트 관리</h4>
        <button
          className={`w-100 btn btn-secondary btn-sm mb-3`}
          type="button"
          onClick={() => navigate(`/store/${parsedStoreId}`)}
        >
          홈 페이지로 이동
        </button>
        <strong style={{ marginLeft: "0.25rem" }}>디자인</strong>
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
        <div className="my-3">
          <strong style={{ marginLeft: "0.25rem" }}>상품</strong>
          <button
            className={`w-100 btn ${managementTab === "product-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setManagementTab("product-management")}
          >
            상품 관리
          </button>
          <button
            className={`w-100 btn ${managementTab === "order-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setManagementTab("order-management")}
          >
            주문 관리
          </button>
          <button
            className={`mb-3 w-100 btn ${managementTab === "payment-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setManagementTab("payment-management")}
          >
            결제 관리
          </button>
          <strong style={{ marginLeft: "0.25rem" }}>회원</strong>
          <button
            className={`w-100 btn ${managementTab === "review-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setManagementTab("review-management")}
          >
            리뷰 관리
          </button>
          <button
            className={`w-100 btn ${managementTab === "member-management" ? "btn-primary" : "btn-secondary"} btn-sm my-1`}
            type="button"
            onClick={() => setManagementTab("member-management")}
          >
            회원 관리
          </button>
        </div>
        <div>
          <button
            className={`w-100 btn btn-out-secondary btn-sm my-1`}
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
        </div>
      </aside>
      <main style={{ flex: 1 }}>
        <div className="vh-100">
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
        </div>
      </main>
    </div>
  );
}
